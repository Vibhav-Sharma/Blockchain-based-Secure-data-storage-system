// storage.js — IndexedDB wrapper for encrypted vault entries
// Supports: passwords, notes, and images (base64)

const DB_NAME = 'CryptoVaultDB';
const DB_VERSION = 1;
const STORE_NAME = 'vault';

let db = null;

/**
 * Initialize IndexedDB with the vault object store.
 * @returns {Promise<IDBDatabase>}
 */
export async function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = event.target.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true
        });
        store.createIndex('type', 'type', { unique: false });
        store.createIndex('label', 'label', { unique: false });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
  });
}

/**
 * Ensure the database is initialized.
 */
async function ensureDB() {
  if (!db) await initDB();
}

/**
 * Store an encrypted entry in the vault.
 * @param {'password'|'note'|'image'} type - Entry type
 * @param {string} label - Human-readable label
 * @param {string} encrypted - Hex-encoded encrypted data
 * @param {string} hash - Custom hash of the plaintext
 * @param {object} [meta={}] - Optional metadata (username for passwords, filename for images)
 * @returns {Promise<number>} The auto-generated entry ID
 */
export async function storeEntry(type, label, encrypted, hash, meta = {}) {
  await ensureDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    const entry = {
      type,
      label,
      encrypted,
      hash,
      meta,
      timestamp: Date.now()
    };

    const request = store.add(entry);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Get all entries from the vault.
 * @returns {Promise<Array>} All vault entries
 */
export async function getAllEntries() {
  await ensureDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Get a single entry by ID.
 * @param {number} id - Entry ID
 * @returns {Promise<object>} The vault entry
 */
export async function getEntry(id) {
  await ensureDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Delete an entry by ID.
 * @param {number} id - Entry ID
 * @returns {Promise<void>}
 */
export async function deleteEntry(id) {
  await ensureDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
