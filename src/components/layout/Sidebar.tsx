import { useState } from 'react';
import { Shield, Star, Tag, Settings, Lock, ChevronDown, ChevronRight } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  tags: string[];
  counts: { all: number; favorites: number; byTag: Record<string, number> };
  onLock: () => void;
  onSettings: () => void;
}

export function Sidebar({
  isOpen,
  onClose,
  activeFilter,
  onFilterChange,
  tags,
  counts,
  onLock,
  onSettings,
}: SidebarProps) {
  const [tagsExpanded, setTagsExpanded] = useState(true);

  const navItem = (filter: string, label: string, icon: React.ReactNode, count?: number) => (
    <button
      onClick={() => { onFilterChange(filter); onClose(); }}
      className={`flex items-center justify-between w-full rounded-lg px-3 py-2.5 text-sm transition-colors
        ${activeFilter === filter
          ? 'bg-emerald-500/15 text-emerald-300 font-medium'
          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
        }`}
    >
      <span className="flex items-center gap-2.5">{icon}{label}</span>
      {count !== undefined && (
        <span className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
          activeFilter === filter ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'
        }`}>
          {count}
        </span>
      )}
    </button>
  );

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:relative inset-y-0 left-0 z-50 lg:z-auto
          w-64 shrink-0 flex flex-col border-r border-slate-800
          bg-slate-900 dark:bg-slate-950/80
          transition-transform duration-200 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        aria-label="Vault navigation"
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-800">
          <div className="rounded-lg bg-emerald-600/20 p-1.5">
            <Shield size={18} className="text-emerald-400" />
          </div>
          <span className="text-base font-bold text-slate-100">Vault</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItem('all', 'All Items', <Shield size={15} />, counts.all)}
          {navItem('favorites', 'Favorites', <Star size={15} />, counts.favorites)}

          {/* Tags section */}
          {tags.length > 0 && (
            <div className="pt-3">
              <button
                onClick={() => setTagsExpanded(e => !e)}
                className="flex items-center justify-between w-full px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-slate-500 hover:text-slate-300 transition-colors"
              >
                <span className="flex items-center gap-1.5"><Tag size={12} /> By Tag</span>
                {tagsExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              </button>

              {tagsExpanded && (
                <div className="mt-1 space-y-0.5">
                  {tags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => { onFilterChange(`tag:${tag}`); onClose(); }}
                      className={`flex items-center justify-between w-full rounded-lg px-3 py-2 text-sm transition-colors
                        ${activeFilter === `tag:${tag}`
                          ? 'bg-emerald-500/15 text-emerald-300 font-medium'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                        }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="size-1.5 rounded-full bg-emerald-500/60" />
                        {tag}
                      </span>
                      <span className="text-[10px] tabular-nums text-slate-500">{counts.byTag[tag] ?? 0}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Bottom actions */}
        <div className="px-3 py-4 border-t border-slate-800 space-y-1">
          <button
            onClick={onSettings}
            className="flex items-center gap-2.5 w-full rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
          >
            <Settings size={15} /> Settings
          </button>
          <button
            onClick={onLock}
            className="flex items-center gap-2.5 w-full rounded-lg px-3 py-2.5 text-sm text-slate-400 hover:bg-slate-800 hover:text-red-400 transition-colors"
          >
            <Lock size={15} /> Lock Vault
          </button>
        </div>
      </aside>
    </>
  );
}
