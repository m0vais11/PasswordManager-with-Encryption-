import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { useToastContext } from '../../context/ToastContext';

const icons = {
  success: <CheckCircle size={16} className="shrink-0 text-emerald-400" />,
  error:   <AlertCircle size={16} className="shrink-0 text-red-400" />,
  info:    <Info        size={16} className="shrink-0 text-sky-400" />,
};

const bars = {
  success: 'bg-emerald-500',
  error:   'bg-red-500',
  info:    'bg-sky-500',
};

export function ToastContainer() {
  const { toasts, removeToast } = useToastContext();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]"
    >
      {toasts.map(t => (
        <div
          key={t.id}
          role="alert"
          className="relative overflow-hidden flex items-start gap-3 rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 shadow-xl text-sm text-slate-100 animate-in slide-in-from-right"
        >
          <div className={`absolute inset-x-0 top-0 h-0.5 ${bars[t.type]}`} />
          {icons[t.type]}
          <span className="flex-1 pt-px">{t.message}</span>
          <button
            onClick={() => removeToast(t.id)}
            aria-label="Dismiss notification"
            className="shrink-0 text-slate-400 hover:text-slate-100 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
