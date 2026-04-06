interface StrengthResult {
  score: number;      // 0-100
  level: number;      // 0-4
  label: string;
  color: string;
  barColor: string;
  feedback: string[];
}

export function calcStrength(password: string): StrengthResult {
  if (!password) {
    return { score: 0, level: 0, label: '', color: 'text-slate-500', barColor: 'bg-slate-600', feedback: [] };
  }

  const feedback: string[] = [];
  let pts = 0;

  if (password.length >= 8)  pts++; else feedback.push('Use at least 8 characters');
  if (password.length >= 12) pts++; else if (password.length >= 8) feedback.push('12+ chars is better');
  if (password.length >= 16) pts++;
  if (/[A-Z]/.test(password)) pts++; else feedback.push('Add uppercase letters (A-Z)');
  if (/[a-z]/.test(password)) pts++; else feedback.push('Add lowercase letters (a-z)');
  if (/[0-9]/.test(password)) pts++; else feedback.push('Add numbers (0-9)');
  if (/[^A-Za-z0-9]/.test(password)) pts++; else feedback.push('Add symbols (!@#$…)');

  // Penalise trivially common passwords
  if (/^(password|123456|qwerty|abc123|letmein|iloveyou)/i.test(password)) {
    pts = Math.max(0, pts - 3);
    feedback.unshift('Avoid common passwords');
  }

  const score  = Math.round((pts / 7) * 100);
  const level  = Math.min(4, Math.floor(pts / 1.75));

  const labels    = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  const colors    = ['text-red-400', 'text-orange-400', 'text-yellow-400', 'text-emerald-400', 'text-emerald-300'];
  const barColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-400', 'bg-emerald-500', 'bg-emerald-400'];

  return {
    score,
    level,
    label:    labels[level],
    color:    colors[level],
    barColor: barColors[level],
    feedback: feedback.slice(0, 3),
  };
}

interface PasswordStrengthMeterProps {
  password: string;
  showFeedback?: boolean;
}

export function PasswordStrengthMeter({ password, showFeedback = true }: PasswordStrengthMeterProps) {
  const result = calcStrength(password);
  if (!password) return null;

  return (
    <div className="space-y-1.5">
      {/* Bar */}
      <div className="flex gap-1">
        {[0, 1, 2, 3].map(i => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              i <= result.level ? result.barColor : 'bg-slate-700'
            }`}
          />
        ))}
      </div>

      {/* Label + score */}
      <div className="flex items-center justify-between">
        <span className={`text-xs font-medium ${result.color}`}>{result.label}</span>
        <span className="text-xs text-slate-500">{result.score}/100</span>
      </div>

      {/* Feedback tips */}
      {showFeedback && result.feedback.length > 0 && (
        <ul className="space-y-0.5">
          {result.feedback.map((tip, i) => (
            <li key={i} className="text-xs text-slate-400">• {tip}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
