import { Lock, Moon, Sun, Menu } from 'lucide-react';
import { SearchBar } from '../search/SearchBar';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onLock: () => void;
  onMenuToggle: () => void;
  resultCount: number | null;
}

export function Header({
  searchQuery,
  onSearchChange,
  isDark,
  onToggleTheme,
  onLock,
  onMenuToggle,
  resultCount,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-slate-800 bg-slate-950/90 backdrop-blur-sm px-4 lg:px-6">
      {/* Mobile hamburger */}
      <button
        onClick={onMenuToggle}
        aria-label="Toggle navigation menu"
        className="lg:hidden rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
      >
        <Menu size={20} />
      </button>

      {/* Search — grows to fill space */}
      <div className="flex-1 flex justify-center">
        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          resultCount={resultCount}
        />
      </div>

      {/* Right-side actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Light mode' : 'Dark mode'}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          onClick={onLock}
          aria-label="Lock vault (Cmd+L)"
          title="Lock vault (⌘L)"
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-red-400 transition-colors"
        >
          <Lock size={18} />
        </button>
      </div>
    </header>
  );
}
