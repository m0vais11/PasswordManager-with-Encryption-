import { useCallback, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { encryptCredential, decryptCredential } from '../lib/crypto';
import {
  getAllCredentials,
  saveCredential,
  updateCredential as dbUpdateCredential,
  deleteCredential as dbDeleteCredential,
  toggleFavorite as dbToggleFavorite,
} from '../lib/storage';
import type { CredentialData, DecryptedCredential } from '../types';

export function useVault(key: Uint8Array, argon2Salt: Uint8Array) {
  const [credentials, setCredentials] = useState<DecryptedCredential[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await getAllCredentials();
      const decrypted = await Promise.all(
        rows.map(async row => {
          const data = await decryptCredential(row, key);
          return {
            id:         row.id,
            title:      data.title,
            username:   data.username,
            password:   data.password,
            url:        data.url,
            notes:      data.notes,
            tags:       row.tags,
            isFavorite: row.isFavorite ?? false,
            created_at: row.created_at,
            updated_at: row.updated_at,
          } satisfies DecryptedCredential;
        }),
      );
      // Newest first
      decrypted.sort((a, b) => b.updated_at - a.updated_at);
      setCredentials(decrypted);
    } finally {
      setLoading(false);
    }
  }, [key]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const addCredential = useCallback(
    async (data: CredentialData, tags: string[]): Promise<DecryptedCredential> => {
      const id  = uuidv4();
      const enc = await encryptCredential(data, key, argon2Salt);
      await saveCredential(id, enc, tags);
      const now  = Date.now();
      const cred: DecryptedCredential = { id, ...data, tags, isFavorite: false, created_at: now, updated_at: now };
      setCredentials(prev => [cred, ...prev]);
      return cred;
    },
    [key, argon2Salt],
  );

  const updateCredential = useCallback(
    async (id: string, data: CredentialData, tags: string[]): Promise<void> => {
      const existing = credentials.find(c => c.id === id);
      if (!existing) throw new Error('Credential not found');
      const enc = await encryptCredential(data, key, argon2Salt);
      await dbUpdateCredential(id, enc, tags, existing.isFavorite);
      setCredentials(prev =>
        prev.map(c => c.id === id
          ? { ...c, ...data, tags, updated_at: Date.now() }
          : c,
        ),
      );
    },
    [key, argon2Salt, credentials],
  );

  const deleteCredential = useCallback(async (id: string): Promise<void> => {
    await dbDeleteCredential(id);
    setCredentials(prev => prev.filter(c => c.id !== id));
  }, []);

  const toggleFavorite = useCallback(async (id: string): Promise<void> => {
    const cred = credentials.find(c => c.id === id);
    if (!cred) return;
    const next = !cred.isFavorite;
    await dbToggleFavorite(id, next);
    setCredentials(prev =>
      prev.map(c => c.id === id ? { ...c, isFavorite: next } : c),
    );
  }, [credentials]);

  return { credentials, loading, addCredential, updateCredential, deleteCredential, toggleFavorite };
}
