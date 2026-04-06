/**
 * storage.ts — IndexedDB persistence layer
 *
 * Database : "PasswordManagerDB"  version 1
 * Stores   : "credentials"        — encrypted credential records
 *            "master_password"    — single-row salt + key_hash
 */

import type { EncryptedCredential, MasterPasswordRecord } from '../types';

const DB_NAME    = 'PasswordManagerDB';
const DB_VERSION = 1;

const STORE_CREDENTIALS     = 'credentials';
const STORE_MASTER_PASSWORD = 'master_password';

// ---------------------------------------------------------------------------
// DB bootstrap
// ---------------------------------------------------------------------------

let _db: IDBDatabase | null = null;

export function initDB(): Promise<IDBDatabase> {
  if (_db) return Promise.resolve(_db);

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains(STORE_CREDENTIALS)) {
        const credStore = db.createObjectStore(STORE_CREDENTIALS, { keyPath: 'id' });
        credStore.createIndex('created_at', 'created_at');
      }

      if (!db.objectStoreNames.contains(STORE_MASTER_PASSWORD)) {
        db.createObjectStore(STORE_MASTER_PASSWORD, { keyPath: 'id' });
      }
    };

    request.onsuccess = (event) => {
      _db = (event.target as IDBOpenDBRequest).result;
      resolve(_db);
    };

    request.onerror = () => reject(request.error);
  });
}

// ---------------------------------------------------------------------------
// Generic helpers
// ---------------------------------------------------------------------------

function txStore(
  db: IDBDatabase,
  storeName: string,
  mode: IDBTransactionMode,
): IDBObjectStore {
  return db.transaction(storeName, mode).objectStore(storeName);
}

function wrap<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror  = () => reject(req.error);
  });
}

// ---------------------------------------------------------------------------
// Master password store
// ---------------------------------------------------------------------------

export async function saveMasterPassword(salt: string, keyHash: string): Promise<void> {
  const db = await initDB();
  const record: MasterPasswordRecord & { id: number } = {
    id: 1,
    salt,
    key_hash: keyHash,
    last_verified: Date.now(),
  };
  await wrap(txStore(db, STORE_MASTER_PASSWORD, 'readwrite').put(record));
}

export async function getMasterPasswordRecord(): Promise<(MasterPasswordRecord & { id: number }) | null> {
  const db = await initDB();
  const result = await wrap<(MasterPasswordRecord & { id: number }) | undefined>(
    txStore(db, STORE_MASTER_PASSWORD, 'readonly').get(1),
  );
  return result ?? null;
}

export async function getMasterPasswordSalt(): Promise<string | null> {
  const record = await getMasterPasswordRecord();
  return record?.salt ?? null;
}

export async function updateLastVerified(): Promise<void> {
  const db  = await initDB();
  const rec = await getMasterPasswordRecord();
  if (!rec) return;
  rec.last_verified = Date.now();
  await wrap(txStore(db, STORE_MASTER_PASSWORD, 'readwrite').put(rec));
}

// ---------------------------------------------------------------------------
// Credentials store
// ---------------------------------------------------------------------------

export async function saveCredential(
  id: string,
  encrypted: Pick<EncryptedCredential, 'ciphertext' | 'nonce' | 'salt'>,
  tags: string[],
  isFavorite = false,
): Promise<void> {
  const db  = await initDB();
  const now = Date.now();
  const record: EncryptedCredential = {
    id,
    ...encrypted,
    tags,
    isFavorite,
    created_at: now,
    updated_at: now,
  };
  await wrap(txStore(db, STORE_CREDENTIALS, 'readwrite').add(record));
}

export async function getCredential(id: string): Promise<EncryptedCredential | null> {
  const db = await initDB();
  const result = await wrap<EncryptedCredential | undefined>(
    txStore(db, STORE_CREDENTIALS, 'readonly').get(id),
  );
  return result ?? null;
}

export async function getAllCredentials(): Promise<EncryptedCredential[]> {
  const db = await initDB();
  return wrap<EncryptedCredential[]>(
    txStore(db, STORE_CREDENTIALS, 'readonly').getAll(),
  );
}

export async function updateCredential(
  id: string,
  encrypted: Pick<EncryptedCredential, 'ciphertext' | 'nonce' | 'salt'>,
  tags: string[],
  isFavorite: boolean,
): Promise<void> {
  const db       = await initDB();
  const existing = await getCredential(id);
  if (!existing) throw new Error(`Credential ${id} not found`);

  const updated: EncryptedCredential = {
    ...existing,
    ...encrypted,
    tags,
    isFavorite,
    updated_at: Date.now(),
  };
  await wrap(txStore(db, STORE_CREDENTIALS, 'readwrite').put(updated));
}

export async function toggleFavorite(id: string, isFavorite: boolean): Promise<void> {
  const db       = await initDB();
  const existing = await getCredential(id);
  if (!existing) throw new Error(`Credential ${id} not found`);

  await wrap(
    txStore(db, STORE_CREDENTIALS, 'readwrite').put({ ...existing, isFavorite }),
  );
}

export async function deleteCredential(id: string): Promise<void> {
  const db = await initDB();
  await wrap(txStore(db, STORE_CREDENTIALS, 'readwrite').delete(id));
}

export async function clearAllData(): Promise<void> {
  const db = await initDB();
  await Promise.all([
    wrap(txStore(db, STORE_CREDENTIALS,     'readwrite').clear()),
    wrap(txStore(db, STORE_MASTER_PASSWORD, 'readwrite').clear()),
  ]);
}
