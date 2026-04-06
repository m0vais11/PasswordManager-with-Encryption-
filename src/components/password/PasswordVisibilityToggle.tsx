import { Eye, EyeOff } from 'lucide-react';

interface PasswordVisibilityToggleProps {
  isVisible: boolean;
  onToggle: () => void;
  className?: string;
}

export function PasswordVisibilityToggle({ isVisible, onToggle, className = '' }: PasswordVisibilityToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isVisible ? 'Hide password' : 'Show password'}
      title={isVisible ? 'Hide password' : 'Show password'}
      className={`p-1.5 rounded text-slate-400 hover:text-slate-200 transition-colors ${className}`}
    >
      {isVisible ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  );
}
