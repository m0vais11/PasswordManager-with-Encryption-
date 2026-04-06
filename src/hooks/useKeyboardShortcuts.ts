import { useEffect } from 'react';

interface ShortcutHandlers {
  onSearch?: () => void;      // Cmd/Ctrl + K
  onNew?: () => void;         // Cmd/Ctrl + N
  onLock?: () => void;        // Cmd/Ctrl + L
  onHelp?: () => void;        // ?
  onEscape?: () => void;      // Escape
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;
      const tag = (e.target as HTMLElement).tagName;
      const editing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === 'Escape') {
        handlers.onEscape?.();
        return;
      }
      if (mod && e.key === 'k') {
        e.preventDefault();
        handlers.onSearch?.();
        return;
      }
      if (mod && e.key === 'n') {
        e.preventDefault();
        handlers.onNew?.();
        return;
      }
      if (mod && e.key === 'l') {
        e.preventDefault();
        handlers.onLock?.();
        return;
      }
      if (!editing && e.key === '?') {
        handlers.onHelp?.();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}
