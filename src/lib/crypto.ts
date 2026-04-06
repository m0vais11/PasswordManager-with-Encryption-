/**
 * crypto.ts — Cryptographic foundation
 *
 * Key derivation : Argon2id via hash-wasm
 * Encryption     : XSalsa20-Poly1305 (secretbox) via TweetNaCl
 *                  Authenticated encryption — equivalent to AES-256-GCM
 *                  with a 192-bit nonce.
 */

import { argon2id } from 'hash-wasm';
import nacl from 'tweetnacl';
import { encodeBase64, decodeBase64, decodeUTF8, encodeUTF8 } from 'tweetnacl-util';
import type { CredentialData, EncryptedCredential } from '../types';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const ARGON2_MEMORY_KB   = 65536; // 64 MiB
const ARGON2_TIME_COST   = 3;
const ARGON2_PARALLELISM = 1;
const KEY_BYTES  = 32; // 256-bit key
const SALT_BYTES = 16; // 128-bit Argon2 salt

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** SHA-256 of raw bytes, returned as lower-case hex string */
async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes.buffer as ArrayBuffer);
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Derive a 32-byte encryption key from a master password using Argon2id.
 * If no salt is provided, a fresh random salt is generated.
 */
export async function deriveKey(
  masterPassword: string,
  salt?: Uint8Array,
): Promise<{ key: Uint8Array; salt: Uint8Array }> {
  const usedSalt = salt ?? crypto.getRandomValues(new Uint8Array(SALT_BYTES));

  const hashHex = await argon2id({
    password: masterPassword,
    salt: usedSalt,
    iterations: ARGON2_TIME_COST,
    memorySize: ARGON2_MEMORY_KB,
    parallelism: ARGON2_PARALLELISM,
    hashLength: KEY_BYTES,
    outputType: 'hex',
  });

  // Convert hex string → Uint8Array
  const key = new Uint8Array(KEY_BYTES);
  for (let i = 0; i < KEY_BYTES; i++) {
    key[i] = parseInt(hashHex.slice(i * 2, i * 2 + 2), 16);
  }

  return { key, salt: usedSalt };
}

/**
 * Encrypt a CredentialData object.
 * Returns base64-encoded ciphertext and nonce together with the Argon2 salt
 * so the record is self-contained.
 */
export async function encryptCredential(
  credential: CredentialData,
  key: Uint8Array,
  argon2Salt: Uint8Array,
): Promise<Pick<EncryptedCredential, 'ciphertext' | 'nonce' | 'salt'>> {
  const plaintext = decodeUTF8(JSON.stringify(credential)); // string → Uint8Array
  const nonce = nacl.randomBytes(nacl.secretbox.nonceLength); // 24 bytes
  const box = nacl.secretbox(plaintext, nonce, key);

  if (!box) throw new Error('Encryption failed');

  return {
    ciphertext: encodeBase64(box),
    nonce: encodeBase64(nonce),
    salt: encodeBase64(argon2Salt),
  };
}

/**
 * Decrypt an EncryptedCredential back to CredentialData.
 * Throws if the key is wrong or data is tampered with.
 */
export async function decryptCredential(
  encrypted: Pick<EncryptedCredential, 'ciphertext' | 'nonce'>,
  key: Uint8Array,
): Promise<CredentialData> {
  const ciphertext = decodeBase64(encrypted.ciphertext) as Uint8Array;
  const nonce      = decodeBase64(encrypted.nonce)      as Uint8Array;

  const plaintext = nacl.secretbox.open(ciphertext, nonce, key);
  if (!plaintext) throw new Error('Decryption failed — wrong key or data corrupted');

  return JSON.parse(encodeUTF8(plaintext)) as CredentialData; // Uint8Array → string
}

/**
 * Re-derive a key from the supplied password+salt and compare its SHA-256 hash
 * against the stored hash. Returns true only when they match.
 */
export async function verifyMasterPassword(
  inputPassword: string,
  salt: Uint8Array,
  storedKeyHash: string,
): Promise<boolean> {
  const { key } = await deriveKey(inputPassword, salt);
  const inputHash = await sha256Hex(key);
  return inputHash === storedKeyHash;
}

/** Compute the SHA-256 fingerprint of a derived key for storage. */
export async function keyFingerprint(key: Uint8Array): Promise<string> {
  return sha256Hex(key);
}
