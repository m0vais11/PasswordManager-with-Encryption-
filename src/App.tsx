import { useMemo, useState, useCallback } from 'react';
import { Lock } from 'lucide-react';

import { useSession } from './hooks/useSession';
import type { UseSessionReturn } from './hooks/useSession';
import { useVault } from './hooks/useVault';
import { useTheme } from './hooks/useTheme';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useAutoLock } from './hooks/useAutoLock';

import { ToastProvider, useToastContext } from './context/ToastContext';
import { ToastContainer } from './components/common/Toast';
import { AppShell } from './components/layout/AppShell';
import { CredentialList } from './components/credentials/CredentialList';
import { CredentialModal } from './components/credentials/CredentialModal';
import { CredentialForm } from './components/credentials/CredentialForm';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { TagFilter } from './components/search/TagFilter';
import { LoadingSpinner } from './components/common/LoadingSpinner';

import type { CredentialData } from './types';
import './index.css';

// ---------------------------------------------------------------------------
// Auth page — receives the single shared session instance
// ---------------------------------------------------------------------------

function AuthPage({ session }: { session: UseSessionReturn }) {
  const { isSetUp, login, isLoading, error } = session;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const pw = (e.currentTarget.elements.namedItem('password') as HTMLInputElement).value;
    await login(pw);
    (e.currentTarget as HTMLFormElement).reset();
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="rounded-2xl bg-emerald-600/20 p-4 ring-1 ring-emerald-500/30">
            <Lock size={32} className="text-emerald-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100">Vault</h1>
          <p className="text-sm text-slate-400 text-center">
            {isSetUp
              ? 'Enter your master password to unlock.'
              : 'Set a master password to protect your vault.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="password" className="sr-only">Master password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoFocus
              placeholder={isSetUp ? 'Master password' : 'Choose a strong master password'}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm
                text-slate-100 placeholder:text-slate-500 outline-none
                focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 transition-colors"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400 text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600
              hover:bg-emerald-700 disabled:opacity-50 py-3 text-sm font-semibold text-white transition-colors"
          >
            {isLoading && <LoadingSpinner size={16} />}
            {isLoading ? 'Deriving key…' : isSetUp ? 'Unlock Vault' : 'Create Vault'}
          </button>
        </form>

        {!isSetUp && (
          <p className="mt-6 text-xs text-slate-500 text-center">
            Your master password is never stored. All data is encrypted locally.
          </p>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Inline Add-credential modal
// ---------------------------------------------------------------------------

function AddCredentialModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CredentialData, tags: string[]) => Promise<void>;
  isSubmitting: boolean;
}) {
  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[9970] bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 z-[9971] flex items-center justify-center p-4">
        <div className="relative w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <h2 className="font-semibold text-slate-100">Add Credential</h2>
            <button
              onClick={onClose}
              aria-label="Close"
              className="text-slate-400 hover:text-white transition-colors text-xl leading-none"
            >
              ×
            </button>
          </div>
          <div className="px-6 py-5 max-h-[80vh] overflow-y-auto">
            <CredentialForm
              mode="add"
              onSubmit={onSubmit}
              onCancel={onClose}
              isSubmitting={isSubmitting}
            />
          </div>
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Vault (authenticated) view — also receives the single shared session
// ---------------------------------------------------------------------------

function VaultPage({ session }: { session: UseSessionReturn }) {
  const { isDark, toggle: toggleTheme } = useTheme();
  const { addToast } = useToastContext();
  const vault = useVault(session.derivedKey!, session.argon2Salt!);

  // UI state
  const [searchQuery,  setSearchQuery]  = useState('');
  const [filter,       setFilter]       = useState('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedId,   setSelectedId]   = useState<string | null>(null);
  const [modalMode,    setModalMode]    = useState<'view' | 'edit'>('view');
  const [showAdd,      setShowAdd]      = useState(false);
  const [deletingId,   setDeletingId]   = useState<string | null>(null);
  const [submitting,   setSubmitting]   = useState(false);

  const handleLock = useCallback(() => {
    session.logout();
    addToast('Vault locked', 'info');
  }, [session, addToast]);

  const handleAutoLockWarn = useCallback((secs: number) => {
    addToast(`Vault will auto-lock in ${Math.ceil(secs / 60)} minute(s)`, 'info');
  }, [addToast]);

  useAutoLock(session.isAuthenticated, handleLock, handleAutoLockWarn);

  useKeyboardShortcuts({
    onSearch: () =>
      (document.querySelector('input[type="search"]') as HTMLInputElement | null)?.focus(),
    onNew:    () => setShowAdd(true),
    onLock:   handleLock,
    onEscape: () => {
      if (showAdd)    { setShowAdd(false);    return; }
      if (selectedId) { setSelectedId(null);  return; }
      if (deletingId) { setDeletingId(null);  return; }
    },
  });

  // Derived sidebar data
  const allTags = useMemo(() => {
    const set = new Set<string>();
    vault.credentials.forEach(c => c.tags.forEach(t => set.add(t)));
    return Array.from(set).sort();
  }, [vault.credentials]);

  const tagCountByTag = useMemo(() => {
    const map: Record<string, number> = {};
    vault.credentials.forEach(c =>
      c.tags.forEach(t => { map[t] = (map[t] ?? 0) + 1; }),
    );
    return map;
  }, [vault.credentials]);

  const counts = useMemo(() => ({
    all:       vault.credentials.length,
    favorites: vault.credentials.filter(c => c.isFavorite).length,
    byTag:     tagCountByTag,
  }), [vault.credentials, tagCountByTag]);

  // CRUD handlers
  const handleAdd = async (data: CredentialData, tags: string[]) => {
    setSubmitting(true);
    try {
      await vault.addCredential(data, tags);
      setShowAdd(false);
      addToast('Credential saved', 'success');
    } catch {
      addToast('Failed to save credential', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (id: string, data: CredentialData, tags: string[]) => {
    setSubmitting(true);
    try {
      await vault.updateCredential(id, data, tags);
      addToast('Credential updated', 'success');
    } catch {
      addToast('Failed to update credential', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await vault.deleteCredential(id);
      setSelectedId(null);
      addToast('Credential deleted', 'success');
    } catch {
      addToast('Failed to delete credential', 'error');
    }
  };

  const handleToggleFavorite = async (id: string) => {
    try {
      await vault.toggleFavorite(id);
    } catch {
      addToast('Failed to update favorite', 'error');
    }
  };

  const selectedCredential = vault.credentials.find(c => c.id === selectedId) ?? null;

  return (
    <AppShell
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      isDark={isDark}
      onToggleTheme={toggleTheme}
      onLock={handleLock}
      resultCount={null}
      activeFilter={filter}
      onFilterChange={setFilter}
      tags={allTags}
      counts={counts}
      onSettings={() => addToast('Settings coming soon', 'info')}
    >
      {/* Tag filter row */}
      {allTags.length > 0 && (
        <div className="flex items-center justify-end mb-4">
          <TagFilter
            tags={allTags}
            selectedTags={selectedTags}
            onToggleTag={tag =>
              setSelectedTags(prev =>
                prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag],
              )
            }
            credentialCountByTag={tagCountByTag}
          />
        </div>
      )}

      <CredentialList
        credentials={vault.credentials}
        loading={vault.loading}
        filter={filter}
        searchQuery={searchQuery}
        selectedTags={selectedTags}
        onView={id => { setSelectedId(id); setModalMode('view'); }}
        onEdit={id => { setSelectedId(id); setModalMode('edit'); }}
        onDelete={id => setDeletingId(id)}
        onToggleFavorite={handleToggleFavorite}
        onAddNew={() => setShowAdd(true)}
      />

      {/* Floating action button */}
      <button
        onClick={() => setShowAdd(true)}
        aria-label="Add new credential (Cmd+N)"
        title="Add new credential (⌘N)"
        className="fixed bottom-6 right-6 z-20 flex items-center justify-center size-14 rounded-full
          bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-900/40
          text-white transition-all hover:scale-105 active:scale-95"
      >
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>

      {/* View / Edit modal */}
      <CredentialModal
        credential={selectedCredential}
        isOpen={!!selectedId}
        mode={modalMode}
        onClose={() => setSelectedId(null)}
        onSave={handleUpdate}
        onDelete={handleDelete}
        onToggleFavorite={handleToggleFavorite}
        onSwitchMode={setModalMode}
        isSubmitting={submitting}
      />

      {/* Add modal */}
      <AddCredentialModal
        isOpen={showAdd}
        onClose={() => setShowAdd(false)}
        onSubmit={handleAdd}
        isSubmitting={submitting}
      />

      {/* Delete confirmation from card hover action */}
      <ConfirmDialog
        isOpen={!!deletingId}
        title="Delete credential?"
        message="This credential will be permanently removed from your vault."
        confirmLabel="Delete"
        isDangerous
        onConfirm={() => { if (deletingId) handleDelete(deletingId); setDeletingId(null); }}
        onCancel={() => setDeletingId(null)}
      />
    </AppShell>
  );
}

// ---------------------------------------------------------------------------
// Root — one useSession(), one source of truth
// ---------------------------------------------------------------------------

function Root() {
  const session = useSession(); // single instance, shared via props

  return session.isAuthenticated
    ? <VaultPage session={session} />
    : <AuthPage  session={session} />;
}

export default function App() {
  useTheme(); // apply dark class before first paint

  return (
    <ToastProvider>
      <Root />
      <ToastContainer />
    </ToastProvider>
  );
}
