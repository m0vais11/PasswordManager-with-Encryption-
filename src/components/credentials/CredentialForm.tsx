import { useEffect, useRef, useState } from 'react';
import { Wand2 } from 'lucide-react';
import { PasswordStrengthMeter } from '../password/PasswordStrengthMeter';
import { PasswordVisibilityToggle } from '../password/PasswordVisibilityToggle';
import { PasswordGenerator } from '../password/PasswordGenerator';
import type { CredentialData } from '../../types';

interface FormState {
  title: string;
  username: string;
  password: string;
  url: string;
  notes: string;
  tags: string;
}

interface FieldError {
  title?: string;
  username?: string;
  password?: string;
  url?: string;
}

function validate(f: FormState): FieldError {
  const err: FieldError = {};
  if (!f.title.trim())    err.title    = 'Title is required';
  if (!f.username.trim()) err.username = 'Username is required';
  if (!f.password)        err.password = 'Password is required';
  if (f.url && !/^https?:\/\/.+/.test(f.url.trim())) {
    err.url = 'URL must start with http:// or https://';
  }
  return err;
}

interface CredentialFormProps {
  initial?: Partial<CredentialData>;
  onSubmit: (data: CredentialData, tags: string[]) => void;
  onCancel: () => void;
  mode: 'add' | 'edit';
  isSubmitting?: boolean;
}

export function CredentialForm({ initial, onSubmit, onCancel, mode, isSubmitting }: CredentialFormProps) {
  const [form, setForm] = useState<FormState>({
    title:    initial?.title    ?? '',
    username: initial?.username ?? '',
    password: initial?.password ?? '',
    url:      initial?.url      ?? '',
    notes:    initial?.notes    ?? '',
    tags:     '',              // filled below
  });
  const [showPassword, setShowPassword]   = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [errors, setErrors]               = useState<FieldError>({});
  const [touched, setTouched]             = useState<Set<string>>(new Set());
  const titleRef = useRef<HTMLInputElement>(null);

  // Initialise tags from prop (array → comma string)
  const [tagsInit] = useState<string>('');
  useEffect(() => {
    setForm(f => ({ ...f, tags: tagsInit }));
  }, [tagsInit]);

  useEffect(() => { titleRef.current?.focus(); }, []);

  // Ctrl/Cmd+Enter to submit
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleSubmit(e as unknown as React.FormEvent);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [key]: e.target.value }));
    setTouched(t => new Set(t).add(key));
    setErrors(err => { const next = { ...err }; delete next[key as keyof FieldError]; return next; });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const all = validate(form);
    if (Object.keys(all).length) {
      setErrors(all);
      setTouched(new Set(Object.keys(all)));
      return;
    }
    const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
    onSubmit(
      { title: form.title.trim(), username: form.username.trim(), password: form.password, url: form.url.trim(), notes: form.notes.trim() },
      tags,
    );
  };

  const inputCls = (err?: string) =>
    `w-full rounded-lg border bg-slate-900/60 px-3 py-2.5 text-sm text-slate-100 outline-none transition-colors placeholder:text-slate-600
     ${err ? 'border-red-500 focus:border-red-500' : 'border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/25'}`;

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Title */}
        <div>
          <label htmlFor="f-title" className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
            Title <span className="text-red-400">*</span>
          </label>
          <input
            ref={titleRef}
            id="f-title"
            type="text"
            value={form.title}
            onChange={set('title')}
            placeholder="Gmail, GitHub, Netflix…"
            autoComplete="off"
            className={inputCls(touched.has('title') ? errors.title : undefined)}
          />
          {touched.has('title') && errors.title && (
            <p className="mt-1 text-xs text-red-400">{errors.title}</p>
          )}
        </div>

        {/* Username */}
        <div>
          <label htmlFor="f-user" className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
            Username / Email <span className="text-red-400">*</span>
          </label>
          <input
            id="f-user"
            type="text"
            value={form.username}
            onChange={set('username')}
            placeholder="you@example.com"
            autoComplete="username"
            className={inputCls(touched.has('username') ? errors.username : undefined)}
          />
          {touched.has('username') && errors.username && (
            <p className="mt-1 text-xs text-red-400">{errors.username}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="f-pass" className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
            Password <span className="text-red-400">*</span>
          </label>
          <div className="relative flex items-center">
            <input
              id="f-pass"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={set('password')}
              placeholder="Enter or generate password"
              autoComplete={mode === 'add' ? 'new-password' : 'current-password'}
              className={`${inputCls(touched.has('password') ? errors.password : undefined)} pr-20`}
            />
            <div className="absolute right-2 flex items-center gap-1">
              <PasswordVisibilityToggle isVisible={showPassword} onToggle={() => setShowPassword(v => !v)} />
              <button
                type="button"
                onClick={() => setShowGenerator(true)}
                aria-label="Generate password"
                title="Generate password"
                className="p-1.5 rounded text-slate-400 hover:text-emerald-400 transition-colors"
              >
                <Wand2 size={15} />
              </button>
            </div>
          </div>
          {touched.has('password') && errors.password && (
            <p className="mt-1 text-xs text-red-400">{errors.password}</p>
          )}
          {form.password && (
            <div className="mt-2">
              <PasswordStrengthMeter password={form.password} />
            </div>
          )}
        </div>

        {/* URL */}
        <div>
          <label htmlFor="f-url" className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
            URL
          </label>
          <input
            id="f-url"
            type="url"
            value={form.url}
            onChange={set('url')}
            placeholder="https://example.com"
            autoComplete="url"
            className={inputCls(touched.has('url') ? errors.url : undefined)}
          />
          {touched.has('url') && errors.url && (
            <p className="mt-1 text-xs text-red-400">{errors.url}</p>
          )}
        </div>

        {/* Notes */}
        <div>
          <label htmlFor="f-notes" className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
            Notes
          </label>
          <textarea
            id="f-notes"
            value={form.notes}
            onChange={set('notes')}
            placeholder="Any extra information…"
            rows={3}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-slate-100
              outline-none transition-colors placeholder:text-slate-600 resize-none
              focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/25"
          />
        </div>

        {/* Tags */}
        <div>
          <label htmlFor="f-tags" className="block text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1.5">
            Tags <span className="text-slate-600 font-normal normal-case">(comma-separated)</span>
          </label>
          <input
            id="f-tags"
            type="text"
            value={form.tags}
            onChange={set('tags')}
            placeholder="work, personal, banking"
            className={inputCls()}
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-600 bg-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-600 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-5 py-2 text-sm font-medium text-white transition-colors"
          >
            {isSubmitting ? 'Saving…' : mode === 'add' ? 'Add Credential' : 'Save Changes'}
          </button>
        </div>
      </form>

      <PasswordGenerator
        isOpen={showGenerator}
        onSelect={pw => setForm(f => ({ ...f, password: pw }))}
        onClose={() => setShowGenerator(false)}
      />
    </>
  );
}
