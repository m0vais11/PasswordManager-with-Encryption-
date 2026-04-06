import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (query: string) => void;
  placeholder?: string;
  resultCount?: number | null;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search credentials…',
  resultCount = null,
}: SearchBarProps) {
  const inputRef  = useRef<HTMLInputElement>(null);
  const [local, setLocal] = useState(value);

  // Sync external value (e.g. cleared from outside)
  useEffect(() => { setLocal(value); }, [value]);

  // Debounce
  useEffect(() => {
    const t = setTimeout(() => onChange(local), 300);
    return () => clearTimeout(t);
  }, [local, onChange]);

  // Cmd/Ctrl+K focus
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="relative flex items-center w-full max-w-md">
      <Search size={16} className="absolute left-3 text-slate-400 pointer-events-none" />
      <input
        ref={inputRef}
        type="search"
        value={local}
        onChange={e => setLocal(e.target.value)}
        placeholder={placeholder}
        aria-label="Search credentials"
        className="w-full rounded-lg border border-slate-700 bg-slate-800/80 pl-9 pr-9 py-2 text-sm text-slate-100
          placeholder:text-slate-500 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30
          dark:border-slate-700 transition-colors"
      />
      {local && (
        <button
          onClick={() => { setLocal(''); onChange(''); inputRef.current?.focus(); }}
          aria-label="Clear search"
          className="absolute right-3 text-slate-400 hover:text-slate-200 transition-colors"
        >
          <X size={14} />
        </button>
      )}
      {!local && (
        <kbd className="absolute right-3 hidden sm:flex items-center gap-0.5 rounded border border-slate-600 bg-slate-700/60 px-1 text-[10px] text-slate-400 pointer-events-none">
          ⌘K
        </kbd>
      )}
      {resultCount !== null && local && (
        <span className="sr-only">{resultCount} result{resultCount !== 1 ? 's' : ''}</span>
      )}
    </div>
  );
}
