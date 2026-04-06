import { useEffect, useRef, useState } from 'react';
import { Tag, ChevronDown, X } from 'lucide-react';

interface TagFilterProps {
  tags: string[];
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  credentialCountByTag: Record<string, number>;
}

export function TagFilter({ tags, selectedTags, onToggleTag, credentialCountByTag }: TagFilterProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (tags.length === 0) return null;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm transition-colors
          ${selectedTags.length > 0
            ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-300'
            : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-500'
          }`}
      >
        <Tag size={14} />
        <span>Tags{selectedTags.length > 0 ? ` (${selectedTags.length})` : ''}</span>
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute top-full mt-1 right-0 z-50 min-w-48 rounded-lg border border-slate-700 bg-slate-800 shadow-xl py-1">
          {selectedTags.length > 0 && (
            <button
              onClick={() => { selectedTags.forEach(t => onToggleTag(t)); }}
              className="flex items-center gap-1.5 w-full px-3 py-1.5 text-xs text-red-400 hover:bg-slate-700 transition-colors"
            >
              <X size={12} /> Clear all filters
            </button>
          )}
          {tags.map(tag => (
            <button
              key={tag}
              role="option"
              aria-selected={selectedTags.includes(tag)}
              onClick={() => onToggleTag(tag)}
              className={`flex items-center justify-between w-full px-3 py-2 text-sm transition-colors
                ${selectedTags.includes(tag)
                  ? 'bg-emerald-500/10 text-emerald-300'
                  : 'text-slate-300 hover:bg-slate-700'
                }`}
            >
              <span className="flex items-center gap-2">
                <span
                  className={`size-3.5 rounded border flex items-center justify-center
                    ${selectedTags.includes(tag) ? 'border-emerald-500 bg-emerald-500' : 'border-slate-500'}`}
                >
                  {selectedTags.includes(tag) && (
                    <svg viewBox="0 0 8 8" className="size-2 fill-white"><path d="M1 4l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none"/></svg>
                  )}
                </span>
                {tag}
              </span>
              <span className="text-xs text-slate-500">{credentialCountByTag[tag] ?? 0}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
