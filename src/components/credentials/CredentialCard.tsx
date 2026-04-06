import { useState } from 'react';
import { Copy, Pencil, Trash2, Star, ExternalLink } from 'lucide-react';
import { useToastContext } from '../../context/ToastContext';
import type { DecryptedCredential } from '../../types';

// Deterministic avatar color from title string
const AVATAR_COLORS = [
  'bg-violet-600', 'bg-indigo-600', 'bg-blue-600', 'bg-cyan-600',
  'bg-teal-600',   'bg-emerald-600','bg-rose-600', 'bg-orange-600',
];

function avatarColor(str: string): string {
  let h = 0;
  for (const c of str) h = (h * 31 + c.charCodeAt(0)) | 0;
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

function getInitials(title: string): string {
  return title
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0] ?? '')
    .join('')
    .toUpperCase();
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60_000);
  if (mins < 1)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7)  return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

interface CredentialCardProps {
  credential: DecryptedCredential;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
}

export function CredentialCard({ credential, onView, onEdit, onDelete, onToggleFavorite }: CredentialCardProps) {
  const [hovered, setHovered] = useState(false);
  const { addToast } = useToastContext();

  const copyPassword = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(credential.password);
      addToast('Password copied!', 'success');
    } catch {
      addToast('Failed to copy', 'error');
    }
  };

  return (
    <article
      onClick={onView}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onKeyDown={e => { if (e.key === 'Enter') onView(); if (e.key === 'Delete') onDelete(); }}
      tabIndex={0}
      role="button"
      aria-label={`View ${credential.title}`}
      className="group relative rounded-xl border border-slate-700/60 bg-slate-800/80
        hover:border-slate-600 hover:shadow-lg hover:shadow-black/20
        cursor-pointer transition-all duration-150 hover:scale-[1.015]
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500
        dark:bg-slate-800/80 p-4 flex flex-col gap-3"
    >
      {/* Top row: avatar + title + favorite */}
      <div className="flex items-start gap-3">
        <div className={`size-10 shrink-0 rounded-lg ${avatarColor(credential.title)} flex items-center justify-center text-white text-sm font-bold select-none`}>
          {getInitials(credential.title) || '?'}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="truncate font-semibold text-slate-100 text-sm leading-snug">
            {credential.title}
          </h3>
          <p className="truncate text-xs text-slate-400 mt-0.5">{credential.username}</p>
        </div>

        <button
          onClick={e => { e.stopPropagation(); onToggleFavorite(); }}
          aria-label={credential.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          className={`shrink-0 transition-colors ${credential.isFavorite ? 'text-amber-400' : 'text-slate-600 hover:text-amber-400'}`}
        >
          <Star size={15} fill={credential.isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* URL */}
      {credential.url && (
        <p className="truncate text-xs text-slate-500">
          {credential.url.replace(/^https?:\/\//, '')}
        </p>
      )}

      {/* Tags */}
      {credential.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {credential.tags.slice(0, 3).map(tag => (
            <span key={tag} className="rounded-full bg-slate-700/60 px-2 py-0.5 text-[10px] font-medium text-slate-400">
              {tag}
            </span>
          ))}
          {credential.tags.length > 3 && (
            <span className="rounded-full bg-slate-700/60 px-2 py-0.5 text-[10px] font-medium text-slate-500">
              +{credential.tags.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Bottom: time OR hover actions */}
      <div className="flex items-center justify-between min-h-[24px]">
        <span className="text-[10px] text-slate-600">{timeAgo(credential.updated_at)}</span>

        {hovered && (
          <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
            <button
              onClick={copyPassword}
              aria-label="Copy password"
              title="Copy password"
              className="rounded p-1.5 text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors"
            >
              <Copy size={13} />
            </button>
            {credential.url && (
              <a
                href={credential.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open URL"
                title="Open in browser"
                onClick={e => e.stopPropagation()}
                className="rounded p-1.5 text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors"
              >
                <ExternalLink size={13} />
              </a>
            )}
            <button
              onClick={e => { e.stopPropagation(); onEdit(); }}
              aria-label="Edit credential"
              title="Edit"
              className="rounded p-1.5 text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors"
            >
              <Pencil size={13} />
            </button>
            <button
              onClick={e => { e.stopPropagation(); onDelete(); }}
              aria-label="Delete credential"
              title="Delete"
              className="rounded p-1.5 text-slate-400 hover:bg-red-500/20 hover:text-red-400 transition-colors"
            >
              <Trash2 size={13} />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
