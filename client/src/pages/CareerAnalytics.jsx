import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { MetricCard, LoadingSpinner, EmptyState } from '../components/ui';
import api from '../utils/api';

const TIP_COLOR = { ok: 'teal', warn: 'amber', info: 'brand' };

const CustomTip = ({ active, payload }) => {
  if (active && payload?.length) return (
    <div className="card px-3 py-2 text-xs">
      <p className="text-brand-300 font-bold">{payload[0].value}%</p>
    </div>
  );
  return null;
};

const STATUS_COLORS = {
  'Applied': '#7c4dff',
  'Interview Scheduled': '#f59e0b',
  'Technical Round': '#3b82f6',
  'Offer Received': '#14b8a6',
  'Rejected': '#ef4444',
  'Withdrawn': '#6b7280',
};

export default function CareerAnalytics() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics-summary'],
    queryFn: () => api.get('/analytics/summary').then(r => r.data),
  });

  if (isLoading) return <LoadingSpinner text="Loading your career analytics…" />;

  const scoreHistory = (data?.scoreHistory || []).map((s, i) => ({ run: i + 1, score: s.score }));

  const statusPie = Object.entries(data?.byStatus || {}).map(([name, value]) => ({ name, value }));

  const tips = [];
  if (data?.avgScore < 60) tips.push({ type: 'warn', text: 'Your average match score is below 60%. Try tailoring your resume for each specific job description.' });
  if (data?.totalApplications === 0) tips.push({ type: 'info', text: 'Start submitting applications! Track every application in the Applications tab.' });
  if (data?.totalApplications > 0 && data?.bestScore >= 75) tips.push({ type: 'ok', text: 'Excellent! You\'ve achieved a 75%+ match score. Keep applying to roles at this match level.' });
  if (!tips.length) tips.push({ type: 'ok', text: 'Keep going! Consistent analysis and application tracking leads to interview success.' });

  return (
    <div>
      <h1 className="page-title">📊 Career Analytics</h1>
      <p className="page-subtitle">Track your progress and optimize your job search strategy with data</p>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <MetricCard icon="🔍" value={data?.totalAnalyses ?? 0}     label="Resume Runs"    color="brand" delay={0} />
        <MetricCard icon="📋" value={data?.totalApplications ?? 0} label="Applications"   color="teal"  delay={0.07} />
        <MetricCard icon="🏆" value={data?.bestScore ? `${data.bestScore}%` : '--'} label="Best Score" color="amber" delay={0.14} />
        <MetricCard icon="📈" value={data?.avgScore  ? `${data.avgScore}%`  : '--'} label="Avg Score"  color="brand" delay={0.21} />
        <MetricCard icon="⭐" value={statusPie.find(s => s.name === 'Offer Received')?.value ?? 0} label="Offers" color="teal" delay={0.28} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Score trend */}
        <div className="lg:col-span-2 card p-5">
          <h2 className="section-title">📈 Match Score Trend</h2>
          {scoreHistory.length > 1 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={scoreHistory}>
                <XAxis dataKey="run" tick={{ fill: '#ffffff25', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#ffffff25', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTip />} />
                <Line type="monotone" dataKey="score" stroke="#7c4dff" strokeWidth={2.5}
                  dot={{ fill: '#7c4dff', r: 3, strokeWidth: 0 }}
                  activeDot={{ fill: '#14b8a6', r: 5, strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-white/25 text-sm">Analyze your resume to start tracking scores</div>
          )}
        </div>

        {/* Status pie */}
        <div className="card p-5">
          <h2 className="section-title">🔽 Application Status</h2>
          {statusPie.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={statusPie} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value">
                    {statusPie.map((entry, i) => <Cell key={i} fill={STATUS_COLORS[entry.name] || '#7c4dff'} />)}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ background: '#141424', border: '1px solid #7c4dff33', borderRadius: 12, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {statusPie.map(({ name, value }) => (
                  <div key={name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[name] || '#7c4dff' }} />
                      <span className="text-white/50">{name}</span>
                    </div>
                    <span className="text-white/70 font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-white/25 text-sm">No applications yet</div>
          )}
        </div>
      </div>

      {/* Company bar chart */}
      {Object.keys(data?.byCompany || {}).length > 0 && (
        <div className="card p-5 mb-6">
          <h2 className="section-title">🏢 Applications by Company</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={Object.entries(data.byCompany).map(([name, count]) => ({ name, count }))}>
              <XAxis dataKey="name" tick={{ fill: '#ffffff30', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#ffffff30', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ background: '#141424', border: '1px solid #7c4dff33', borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#7c4dff" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Strategy Tips */}
      <div>
        <h2 className="section-title">💡 Personalized Strategy Tips</h2>
        <div className="space-y-3">
          {tips.map((tip, i) => {
            const border = tip.type === 'ok' ? 'border-teal-500/20' : tip.type === 'warn' ? 'border-amber-500/20' : 'border-brand-500/20';
            const bg     = tip.type === 'ok' ? 'bg-teal-500/5'   : tip.type === 'warn' ? 'bg-amber-500/5'   : 'bg-brand-500/5';
            const icon   = tip.type === 'ok' ? '✅' : tip.type === 'warn' ? '⚠️' : '💡';
            return (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                className={`flex gap-3 items-start p-4 rounded-xl border ${border} ${bg}`}>
                <span className="text-lg flex-shrink-0">{icon}</span>
                <p className="text-sm text-white/65 leading-relaxed">{tip.text}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
