import { motion } from 'framer-motion';

/* ── MetricCard ──────────────────────────────────────────────────────────── */
export function MetricCard({ icon, value, label, sub, color = 'brand', delay = 0 }) {
  const colors = {
    brand: 'from-brand-500 to-brand-400',
    teal:  'from-teal-500 to-teal-400',
    amber: 'from-amber-500 to-amber-400',
    red:   'from-red-500 to-red-400',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="card-hover p-5 flex items-center gap-4"
    >
      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center text-xl flex-shrink-0 shadow-lg`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-display font-bold text-white">{value}</p>
        <p className="text-xs text-white/40 font-medium">{label}</p>
        {sub && <p className="text-[10px] text-white/25 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

/* ── ScoreRing ───────────────────────────────────────────────────────────── */
export function ScoreRing({ score, size = 120, strokeWidth = 10, label = 'Match Score' }) {
  const r   = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const pct  = Math.min(Math.max(score, 0), 100);
  const dash = (pct / 100) * circ;
  const color = pct >= 75 ? '#14b8a6' : pct >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1a1a2e" strokeWidth={strokeWidth} />
          <motion.circle
            cx={size/2} cy={size/2} r={r} fill="none"
            stroke={color} strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ - dash }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{ filter: `drop-shadow(0 0 8px ${color}88)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display font-bold text-2xl text-white">{pct}%</span>
        </div>
      </div>
      <span className="text-xs text-white/40 font-medium">{label}</span>
    </div>
  );
}

/* ── ProgressBar ─────────────────────────────────────────────────────────── */
export function ProgressBar({ label, value, color, delay = 0 }) {
  const barColor = color || (value >= 70 ? '#14b8a6' : value >= 40 ? '#f59e0b' : '#ef4444');
  return (
    <div className="mb-4">
      <div className="flex justify-between mb-1.5">
        <span className="text-sm text-white/70 font-medium">{label}</span>
        <span className="text-sm font-bold" style={{ color: barColor }}>{value}%</span>
      </div>
      <div className="progress-track">
        <motion.div
          className="h-full rounded-full"
          style={{ background: `linear-gradient(90deg, ${barColor}88, ${barColor})` }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, delay, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

/* ── KeywordTag ──────────────────────────────────────────────────────────── */
export function KeywordTag({ word, type = 'purple', freq }) {
  const cls = { green: 'tag-green', red: 'tag-red', purple: 'tag-purple', yellow: 'tag-yellow' };
  return (
    <span className={`tag ${cls[type]} m-0.5`} title={freq ? `Mentioned ${freq}x` : undefined}>
      {word}
    </span>
  );
}

/* ── EmptyState ──────────────────────────────────────────────────────────── */
export function EmptyState({ icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="card flex flex-col items-center justify-center py-16 px-8 text-center"
    >
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="font-display font-bold text-lg text-white/80 mb-2">{title}</h3>
      <p className="text-sm text-white/35 max-w-xs mb-6">{description}</p>
      {action}
    </motion.div>
  );
}

/* ── LoadingSpinner ──────────────────────────────────────────────────────── */
export function LoadingSpinner({ text = 'Processing...' }) {
  return (
    <div className="flex flex-col items-center gap-4 py-16">
      <div className="relative w-14 h-14">
        <div className="absolute inset-0 rounded-full border-2 border-brand-500/20" />
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-brand-400"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
        <div className="absolute inset-2 rounded-full bg-gradient-to-br from-brand-500/20 to-teal-400/20" />
      </div>
      <p className="text-sm text-white/40 font-mono">{text}</p>
    </div>
  );
}

/* ── ATSCheckItem ────────────────────────────────────────────────────────── */
export function ATSCheckItem({ label, icon, note }) {
  const isOk   = icon === '✅';
  const isWarn = icon === '⚠️';
  const border = isOk ? 'border-teal-500/20' : isWarn ? 'border-amber-500/20' : 'border-red-500/20';
  const bg     = isOk ? 'bg-teal-500/5' : isWarn ? 'bg-amber-500/5' : 'bg-red-500/5';
  const textC  = isOk ? 'text-teal-400' : isWarn ? 'text-amber-400' : 'text-red-400';

  return (
    <div className={`flex items-start gap-3 p-3 rounded-xl border ${border} ${bg} mb-2`}>
      <span className="text-base flex-shrink-0 mt-0.5">{icon}</span>
      <div>
        <p className={`text-sm font-semibold ${textC}`}>{label}</p>
        <p className="text-xs text-white/40 mt-0.5">{note}</p>
      </div>
    </div>
  );
}
