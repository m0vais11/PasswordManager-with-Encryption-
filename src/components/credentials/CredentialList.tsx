import { useMemo, useState } from 'react';
import { Plus, ShieldOff } from 'lucide-react';
import { CredentialCard } from './CredentialCard';
import { CredentialCardSkeleton } from '../common/Skeleton';
import type { DecryptedCredential } from '../../types';

type SortKey = 'updated' | 'alpha' | 'oldest';

interface CredentialListProps {
  credentials: DecryptedCredential[];
  loading: boolean;
  filter: string;
  searchQuery: string;
  selectedTags: string[];
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onAddNew: () => void;
}

export function CredentialList({
  credentials,
  loading,
  filter,
  searchQuery,
  selectedTags,
  onView,
  onEdit,
  onDelete,
  onToggleFavorite,
  onAddNew,
}: CredentialListProps) {
  const [sort, setSort] = useState<SortKey>('updated');

  const filtered = useMemo(() => {
    let list = credentials;

    // Sidebar filter
    if (filter === 'favorites') {
      list = list.filter(c => c.isFavorite);
    } else if (filter.startsWith('tag:')) {
      const tag = filter.slice(4);
      list = list.filter(c => c.tags.includes(tag));
    }

    // Tag multi-select
    if (selectedTags.length > 0) {
      list = list.filter(c => selectedTags.every(t => c.tags.includes(t)));
    }

    // Text search (title, username, url, notes)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c =>
        c.title.toLowerCase().includes(q) ||
        c.username.toLowerCase().includes(q) ||
        c.url.toLowerCase().includes(q) ||
        c.notes.toLowerCase().includes(q) ||
        c.tags.some(t => t.toLowerCase().includes(q)),
      );
    }

    // Sort
    return [...list].sort((a, b) => {
      if (sort === 'alpha')   return a.title.localeCompare(b.title);
      if (sort === 'oldest')  return a.created_at - b.created_at;
      return b.updated_at - a.updated_at; // 'updated' (default)
    });
  }, [credentials, filter, searchQuery, selectedTags, sort]);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => <CredentialCardSkeleton key={i} />)}
      </div>
    );
  }

  if (credentials.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="mb-4 rounded-full bg-slate-800 p-5">
          <ShieldOff size={32} className="text-slate-500" />
        </div>
        <h3 className="text-lg font-semibold text-slate-200 mb-2">Your vault is empty</h3>
        <p className="text-sm text-slate-500 mb-6 max-w-xs">
          Add your first credential to start using your encrypted vault.
        </p>
        <button
          onClick={onAddNew}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white transition-colors"
        >
          <Plus size={16} /> Add your first password
        </button>
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="mb-4 rounded-full bg-slate-800 p-5">
          <ShieldOff size={32} className="text-slate-500" />
        </div>
        <h3 className="text-lg font-semibold text-slate-200 mb-2">No results</h3>
        <p className="text-sm text-slate-500">Try a different search term or filter.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Sort dropdown */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{filtered.length} item{filtered.length !== 1 ? 's' : ''}</p>
        <select
          value={sort}
          onChange={e => setSort(e.target.value as SortKey)}
          aria-label="Sort credentials"
          className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300 outline-none focus:border-emerald-500"
        >
          <option value="updated">Last updated</option>
          <option value="alpha">A – Z</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map(cred => (
          <CredentialCard
            key={cred.id}
            credential={cred}
            onView={() => onView(cred.id)}
            onEdit={() => onEdit(cred.id)}
            onDelete={() => onDelete(cred.id)}
            onToggleFavorite={() => onToggleFavorite(cred.id)}
          />
        ))}
      </div>
    </div>
  );
}
