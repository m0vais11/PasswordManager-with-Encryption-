/**
 * useSession.ts — Authentication state management
 *
 * The derived key is kept ONLY in React state (memory).
 * It is NEVER written to localStorage, sessionStorage, or IndexedDB.
 * Refreshing the page requires re-authentication.
 */

import { useState, useCallback, useRef } from 'react';
import { decodeBase64, encodeBase64 } from 'tweetnacl-util';
import {
  deriveKey,
  keyFingerprint,
  verifyMasterPassword,
} from '../lib/crypto';
import {
  saveMasterPassword,
  getMasterPasswordRecord,
  updateLastVerified,
} from '../lib/storage';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SessionState {
  isAuthenticated: boolean;
  derivedKey: Uint8Array | null;
  /** Argon2 salt — needed when encrypting new credentials */
  argon2Salt: Uint8Array | null;
  error: string | null;
  isLoading: boolean;
}

export interface UseSessionReturn extends SessionState {
  /** Login: first call sets up master password; subsequent calls verify it. */
  login(password: string): Promise<void>;
  logout(): void;
  /** True once a master password has been stored (i.e. account is set up). */
  isSetUp: boolean;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useSession(): UseSessionReturn {
  const [state, setState] = useState<SessionState>({
    isAuthenticated: false,
    derivedKey: null,
    argon2Salt: null,
    error: null,
    isLoading: false,
  });

  // Cache whether the vault has been initialised so we can detect first-time setup
  const [isSetUp, setIsSetUp] = useState<boolean | null>(null); // null = not yet checked

  // Lazy-initialise isSetUp on first render
  const initChecked = useRef(false);
  if (!initChecked.current) {
    initChecked.current = true;
    getMasterPasswordRecord().then(record => {
      setIsSetUp(record !== null);
    });
  }

  const login = useCallback(async (password: string) => {
    setState(s => ({ ...s, isLoading: true, error: null }));

    try {
      const record = await getMasterPasswordRecord();

      if (record === null) {
        // ── First-time setup ────────────────────────────────────────────────
        const { key, salt } = await deriveKey(password);
        const hash = await keyFingerprint(key);
        await saveMasterPassword(encodeBase64(salt), hash);

        setState({
          isAuthenticated: true,
          derivedKey: key,
          argon2Salt: salt,
          error: null,
          isLoading: false,
        });
        setIsSetUp(true);
      } else {
        // ── Subsequent login: verify ─────────────────────────────────────────
        const salt = decodeBase64(record.salt);
        const valid = await verifyMasterPassword(password, salt, record.key_hash);

        if (!valid) {
          setState(s => ({
            ...s,
            error: 'Incorrect master password.',
            isLoading: false,
          }));
          return;
        }

        // Re-derive to get the raw key in memory
        const { key } = await deriveKey(password, salt);
        await updateLastVerified();

        setState({
          isAuthenticated: true,
          derivedKey: key,
          argon2Salt: salt,
          error: null,
          isLoading: false,
        });
      }
    } catch (err) {
      setState(s => ({
        ...s,
        error: err instanceof Error ? err.message : 'Authentication error.',
        isLoading: false,
      }));
    }
  }, []);

  const logout = useCallback(() => {
    setState({
      isAuthenticated: false,
      derivedKey: null,
      argon2Salt: null,
      error: null,
      isLoading: false,
    });
  }, []);

  return {
    ...state,
    login,
    logout,
    isSetUp: isSetUp ?? false,
  };
}
