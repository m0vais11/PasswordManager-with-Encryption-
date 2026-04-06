/** Plaintext credential — stored encrypted inside EncryptedCredential.ciphertext */
export interface CredentialData {
  title: string;
  username: string;
  password: string;
  url: string;
  notes: string;
}

/** Row stored verbatim in IndexedDB — ciphertext is encrypted, metadata is not */
export interface EncryptedCredential {
  id: string;
  ciphertext: string;   // base64  XSalsa20-Poly1305 box
  nonce: string;        // base64  24-byte nonce
  salt: string;         // base64  Argon2 salt used when key was derived
  tags: string[];
  isFavorite: boolean;
  created_at: number;
  updated_at: number;
}

/** Fully decrypted credential — lives only in memory / React state */
export interface DecryptedCredential {
  id: string;
  title: string;
  username: string;
  password: string;
  url: string;
  notes: string;
  tags: string[];
  isFavorite: boolean;
  created_at: number;
  updated_at: number;
}

export interface MasterPasswordRecord {
  salt: string;       // base64 Argon2 salt
  key_hash: string;   // SHA-256 of derived key, hex-encoded
  last_verified: number;
}
