import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { useToastContext } from '../../context/ToastContext';

interface CopyButtonProps {
  text: string;
  label?: string;
  successMessage?: string;
  className?: string;
  iconOnly?: boolean;
}

export function CopyButton({
  text,
  label = 'Copy',
  successMessage = 'Copied to clipboard!',
  className = '',
  iconOnly = false,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { addToast } = useToastContext();

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      addToast(successMessage, 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      addToast('Failed to copy to clipboard', 'error');
    }
  };

  return (
    <button
      onClick={handleCopy}
      aria-label={copied ? 'Copied!' : label}
      title={copied ? 'Copied!' : 'Copy to clipboard'}
      className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium transition-colors
        ${copied
          ? 'bg-emerald-500/20 text-emerald-400'
          : 'bg-slate-700/60 text-slate-300 hover:bg-slate-600 hover:text-white dark:bg-slate-700/60 dark:hover:bg-slate-600'
        } ${className}`}
    >
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {!iconOnly && (copied ? 'Copied!' : label)}
    </button>
  );
}
