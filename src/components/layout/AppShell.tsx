import { useState } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface AppShellProps {
  children: React.ReactNode;
  // header props
  searchQuery: string;
  onSearchChange: (q: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onLock: () => void;
  resultCount: number | null;
  // sidebar props
  activeFilter: string;
  onFilterChange: (f: string) => void;
  tags: string[];
  counts: { all: number; favorites: number; byTag: Record<string, number> };
  onSettings: () => void;
}

export function AppShell({
  children,
  searchQuery,
  onSearchChange,
  isDark,
  onToggleTheme,
  onLock,
  resultCount,
  activeFilter,
  onFilterChange,
  tags,
  counts,
  onSettings,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeFilter={activeFilter}
        onFilterChange={onFilterChange}
        tags={tags}
        counts={counts}
        onLock={onLock}
        onSettings={onSettings}
      />

      {/* Main column */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <Header
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          onLock={onLock}
          onMenuToggle={() => setSidebarOpen(o => !o)}
          resultCount={resultCount}
        />

        {/* Scrollable content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
