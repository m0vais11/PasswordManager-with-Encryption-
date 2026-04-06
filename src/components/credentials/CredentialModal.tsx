import { useEffect, useRef, useState } from 'react';
import { X, Star, Pencil, Trash2, ExternalLink, Calendar } from 'lucide-react';
import { CopyButton } from '../common/CopyButton';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { PasswordVisibilityToggle } from '../password/PasswordVisibilityToggle';
import { PasswordStrengthMeter } from '../password/PasswordStrengthMeter';
import { CredentialForm } from './CredentialForm';
import type { DecryptedCredential, CredentialData } from '../../types';

function fmt(ts: number) {
  return new Date(ts).toLocaleDateString(undefined, { dateStyle: 'medium' });
}

interface CredentialModalProps {
  credential: DecryptedCredential | null;
  isOpen: boolean;
  mode: 'view' | 'edit';
  onClose: () => void;
  onSave: (id: string, data: CredentialData, tags: string[]) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onToggleFavorite: (id: string) => void;
  onSwitchMode: (mode: 'view' | 'edit') => void;
  isSubmitting?: boolean;
}

export function CredentialModal({
  credential,
  isOpen,
  mode,
  onClose,
  onSave,
  onDelete,
  onToggleFavorite,
  onSwitchMode,
  isSubmitting,
}: CredentialModalProps) {
  const [showPassword,    setShowPassword]    = useState(false);
  const [confirmDelete,   setConfirmDelete]   = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Reset password visibility when modal opens/changes credential
  useEffect(() => { setShowPassword(false); }, [credential?.id]);

  // Focus trap + Escape handler
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    dialogRef.current?.focus();
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen || !credential) return null;

  const handleSave = async (data: CredentialData, tags: string[]) => {
    await onSave(credential.id, data, tags);
    onSwitchMode('view');
  };

  const handleDelete = async () => {
    await onDelete(credential.id);
    setConfirmDelete(false);
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[9970] bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${mode === 'view' ? 'View' : 'Edit'} ${credential.title}`}
        tabIndex={-1}
        className="fixed inset-0 z-[9971] flex items-center justify-center p-4 outline-none"
      >
        <div className="relative w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <h2 className="font-semibold text-slate-100">{credential.title}</h2>
              <button
                onClick={() => onToggleFavorite(credential.id)}
                aria-label={credential.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                className={`transition-colors ${credential.isFavorite ? 'text-amber-400' : 'text-slate-600 hover:text-amber-400'}`}
              >
                <Star size={16} fill={credential.isFavorite ? 'currentColor' : 'none'} />
              </button>
            </div>
            <div className="flex items-center gap-1">
              {mode === 'view' && (
                <>
                  <button
                    onClick={() => onSwitchMode('edit')}
                    aria-label="Edit credential"
                    title="Edit"
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => setConfirmDelete(true)}
                    aria-label="Delete credential"
                    title="Delete"
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </>
              )}
              <button
                onClick={onClose}
                aria-label="Close"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors ml-1"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="px-6 py-5 max-h-[75vh] overflow-y-auto">
            {mode === 'edit' ? (
              <CredentialForm
                initial={credential}
                onSubmit={handleSave}
                onCancel={() => onSwitchMode('view')}
                mode="edit"
                isSubmitting={isSubmitting}
              />
            ) : (
              <div className="space-y-4">
                {/* Username */}
                <Field label="Username">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm text-slate-100 break-all">{credential.username}</span>
                    <CopyButton text={credential.username} label="Copy" successMessage="Username copied!" />
                  </div>
                </Field>

                {/* Password */}
                <Field label="Password">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm text-slate-100 tracking-widest">
                      {showPassword ? credential.password : '•'.repeat(Math.min(credential.password.length, 20))}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <PasswordVisibilityToggle isVisible={showPassword} onToggle={() => setShowPassword(v => !v)} />
                      <CopyButton text={credential.password} label="Copy" successMessage="Password copied!" />
                    </div>
                  </div>
                  {showPassword && (
                    <div className="mt-2">
                      <PasswordStrengthMeter password={credential.password} showFeedback={false} />
                    </div>
                  )}
                </Field>

                {/* URL */}
                {credential.url && (
                  <Field label="URL">
                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={credential.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-emerald-400 hover:text-emerald-300 truncate flex items-center gap-1"
                      >
                        {credential.url}
                        <ExternalLink size={12} className="shrink-0" />
                      </a>
                      <CopyButton text={credential.url} label="Copy" successMessage="URL copied!" />
                    </div>
                  </Field>
                )}

                {/* Notes */}
                {credential.notes && (
                  <Field label="Notes">
                    <p className="text-sm text-slate-300 whitespace-pre-wrap">{credential.notes}</p>
                  </Field>
                )}

                {/* Tags */}
                {credential.tags.length > 0 && (
                  <Field label="Tags">
                    <div className="flex flex-wrap gap-1.5">
                      {credential.tags.map(tag => (
                        <span key={tag} className="rounded-full bg-slate-700 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </Field>
                )}

                {/* Timestamps */}
                <div className="flex gap-6 pt-2 border-t border-slate-800">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar size={12} />
                    <span>Created {fmt(credential.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar size={12} />
                    <span>Updated {fmt(credential.updated_at)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={confirmDelete}
        title="Delete credential?"
        message={`"${credential.title}" will be permanently deleted from your vault. This cannot be undone.`}
        confirmLabel="Delete"
        isDangerous
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-800/40 px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 mb-1.5">{label}</p>
      {children}
    </div>
  );
}
