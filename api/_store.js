// Mail takip kayıtları: veritabanı yerine tek bir JSON dosyası.
// - Yerelde: data/mail-takip.json
// - Vercel'de: fonksiyon diski kalıcı olmadığı için aynı JSON, "private" Vercel Blob deposunda tutulur.
// Biçim: { recipients: [{ email, createdAt, events: [{ at, type, page, detail, device }] }] }
const fs = require('fs');
const path = require('path');

const BLOB_PATH = 'mail-takip.json';
const LOCAL_FILE = path.join(__dirname, '..', 'data', 'mail-takip.json');
const MAX_TRIES = 6;

const useBlob = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const isReady = () => useBlob() || !process.env.VERCEL;
const empty = () => ({ recipients: [] });

async function readBlob() {
  const { get } = require('@vercel/blob');
  const r = await get(BLOB_PATH, { access: 'private', useCache: false });
  if (!r) return { data: empty(), etag: null };
  // CDN sıkıştırması ETag'i zayıf (W/) yapabilir; koşullu yazma güçlü biçimi bekler.
  return { data: await new Response(r.stream).json(), etag: r.blob.etag.replace(/^W\//, '') };
}

async function writeBlob(data, etag) {
  const { put } = require('@vercel/blob');
  await put(BLOB_PATH, JSON.stringify(data, null, 2), Object.assign(
    { access: 'private', contentType: 'application/json', addRandomSuffix: false },
    etag ? { ifMatch: etag } : { allowOverwrite: false }
  ));
}

function readLocal() {
  return fs.existsSync(LOCAL_FILE) ? JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf8')) : empty();
}

async function read() {
  return useBlob() ? (await readBlob()).data : readLocal();
}

// change(data) veriyi yerinde değiştirir; false dönerse yazma yapılmaz.
// Aynı anda gelen iki ziyaret birbirini ezmesin diye çakışmada güncel veriyle yeniden denenir.
async function update(change) {
  if (!useBlob()) {
    const data = readLocal();
    if (change(data) === false) return data;
    fs.mkdirSync(path.dirname(LOCAL_FILE), { recursive: true });
    fs.writeFileSync(LOCAL_FILE, JSON.stringify(data, null, 2));
    return data;
  }
  const { BlobPreconditionFailedError } = require('@vercel/blob');
  for (let i = 1; ; i++) {
    const { data, etag } = await readBlob();
    if (change(data) === false) return data;
    try { await writeBlob(data, etag); return data; } catch (e) {
      const conflict = e instanceof BlobPreconditionFailedError || (!etag && /already exists/i.test(e.message));
      if (!conflict || i === MAX_TRIES) throw e;
      await new Promise(r => setTimeout(r, 50 * i + Math.random() * 150));
    }
  }
}

module.exports = { read, update, isReady };
