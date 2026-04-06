import { useEffect, useState } from 'react';
import { X, RefreshCw, Copy, Check } from 'lucide-react';
import { PasswordStrengthMeter } from './PasswordStrengthMeter';
import { useToastContext } from '../../context/ToastContext';

interface GeneratorOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  numbers: boolean;
  symbols: boolean;
}

function generate(opts: GeneratorOptions): string {
  const upper   = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower   = 'abcdefghijklmnopqrstuvwxyz';
  const nums    = '0123456789';
  const syms    = '!@#$%^&*()-_=+[]{}|;:,.<>?';

  let charset = '';
  if (opts.upper)   charset += upper;
  if (opts.lower)   charset += lower;
  if (opts.numbers) charset += nums;
  if (opts.symbols) charset += syms;
  if (!charset) charset = lower + nums;

  const bytes = crypto.getRandomValues(new Uint8Array(opts.length));
  return Array.from(bytes).map(b => charset[b % charset.length]).join('');
}

interface PasswordGeneratorProps {
  isOpen: boolean;
  onSelect: (password: string) => void;
  onClose: () => void;
}

export function PasswordGenerator({ isOpen, onSelect, onClose }: PasswordGeneratorProps) {
  const { addToast } = useToastContext();
  const [opts, setOpts] = useState<GeneratorOptions>({
    length: 20, upper: true, lower: true, numbers: true, symbols: true,
  });
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) setPassword(generate(opts));
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const regenerate = () => setPassword(generate(opts));

  const handleCopy = async () => {
    await navigator.clipboard.writeText(password);
    setCopied(true);
    addToast('Password copied!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const toggle = (key: keyof GeneratorOptions) =>
    setOpts(o => ({ ...o, [key]: !o[key] }));

  const useThis = () => { onSelect(password); onClose(); };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9980] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md mx-4 rounded-xl border border-slate-700 bg-slate-800 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700">
          <h2 className="font-semibold text-slate-100">Generate Password</h2>
          <button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Length slider */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-400">Length</label>
              <span className="text-sm font-mono font-bold text-slate-100">{opts.length}</span>
            </div>
            <input
              type="range"
              min={8}
              max={64}
              value={opts.length}
              onChange={e => setOpts(o => ({ ...o, length: Number(e.target.value) }))}
              className="w-full accent-emerald-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>8</span><span>64</span>
            </div>
          </div>

          {/* Character type checkboxes */}
          <div className="grid grid-cols-2 gap-2">
            {([ ['upper', 'Uppercase (A-Z)'], ['lower', 'Lowercase (a-z)'], ['numbers', 'Numbers (0-9)'], ['symbols', 'Symbols (!@#…)'] ] as const).map(
              ([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={opts[key]}
                    onChange={() => toggle(key)}
                    className="accent-emerald-500 size-4"
                  />
                  {label}
                </label>
              ),
            )}
          </div>

          {/* Generated password preview */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-400 block mb-2">
              Generated
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5">
              <span className="flex-1 font-mono text-sm text-emerald-300 break-all select-all">
                {password}
              </span>
              <button
                onClick={regenerate}
                aria-label="Regenerate password"
                className="shrink-0 text-slate-400 hover:text-white transition-colors"
              >
                <RefreshCw size={15} />
              </button>
            </div>
            <div className="mt-2">
              <PasswordStrengthMeter password={password} showFeedback={false} />
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-slate-700">
          <button
            onClick={regenerate}
            className="flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-600 transition-colors"
          >
            <RefreshCw size={14} /> Regenerate
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-600 transition-colors"
            >
              {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              onClick={useThis}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors"
            >
              Use This
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
