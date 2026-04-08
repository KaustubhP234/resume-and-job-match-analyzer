import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FileText, Search, Mic, PenTool, TrendingUp, ClipboardList, ArrowRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { MetricCard } from '../components/ui';
import api from '../utils/api';

const QUICK_ACTIONS = [
  { icon: '📄', label: 'Analyze Resume',  sub: 'Upload & get instant AI score', to: '/analyzer',  color: 'brand' },
  { icon: '🔍', label: 'Find Jobs',       sub: 'AI-matched live opportunities',  to: '/jobs',      color: 'teal'  },
  { icon: '🤖', label: 'Mock Interview',  sub: 'Practice with AI feedback',      to: '/interview', color: 'amber' },
  { icon: '✏️', label: 'Build Resume',   sub: 'Professional PDF in minutes',    to: '/builder',   color: 'brand' },
];

const TIPS = [
  { icon: '🎯', title: 'Tailor for every job', body: 'Customized resumes get 3× more callbacks. Use our Analyzer to find keyword gaps for each role.' },
  { icon: '⚡', title: 'Apply within 24 hours', body: 'Applications submitted on day-1 of a posting receive significantly more recruiter attention.' },
  { icon: '🔢', title: 'Quantify achievements', body: 'Numbers like "increased revenue by 30%" make your resume 40% more likely to pass ATS screening.' },
  { icon: '💼', title: 'LinkedIn is essential', body: '87% of recruiters check LinkedIn before scheduling a call. Ensure your profile is complete.' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="card px-3 py-2 text-xs">
        <p className="text-white/40">Run #{label}</p>
        <p className="text-brand-300 font-bold">{payload[0].value}% match</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: analytics } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => api.get('/analytics/summary').then(r => r.data),
  });

  const scoreHistory = (analytics?.scoreHistory || []).map((s, i) => ({ run: i + 1, score: s.score }));

  const greet = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">{greet()}, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="page-subtitle">Your AI career command centre — let's find your next opportunity.</p>
      </motion.div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard icon="📋" value={analytics?.totalApplications ?? 0} label="Applications"  color="brand" delay={0}    />
        <MetricCard icon="🔍" value={analytics?.totalAnalyses ?? 0}     label="Resume Runs"   color="teal"  delay={0.07} />
        <MetricCard icon="🏆" value={analytics?.bestScore ? `${analytics.bestScore}%` : '--'} label="Best Score" color="amber" delay={0.14} />
        <MetricCard icon="📈" value={analytics?.avgScore  ? `${analytics.avgScore}%`  : '--'} label="Avg Score"  color="brand" delay={0.21} />
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="section-title">⚡ Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_ACTIONS.map(({ icon, label, sub, to }, i) => (
            <motion.button
              key={to}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              onClick={() => navigate(to)}
              className="card-hover p-5 text-left group"
            >
              <span className="text-3xl block mb-3">{icon}</span>
              <p className="font-semibold text-white/90 text-sm group-hover:text-white transition-colors">{label}</p>
              <p className="text-xs text-white/35 mt-1">{sub}</p>
              <ArrowRight size={14} className="mt-3 text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Score Chart */}
        <div className="lg:col-span-3">
          <h2 className="section-title">📈 Match Score History</h2>
          {scoreHistory.length > 0 ? (
            <div className="card p-5">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={scoreHistory}>
                  <XAxis dataKey="run" tick={{ fill: '#ffffff30', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#ffffff30', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="score" stroke="#7c4dff" strokeWidth={2.5}
                    dot={{ fill: '#7c4dff', r: 4, strokeWidth: 0 }}
                    activeDot={{ fill: '#14b8a6', r: 6, strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="card p-8 text-center">
              <p className="text-4xl mb-3">📊</p>
              <p className="text-sm text-white/40">Analyze your resume to start tracking scores</p>
              <button onClick={() => navigate('/analyzer')} className="btn-primary mt-4 mx-auto">
                Analyze Now <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="lg:col-span-2">
          <h2 className="section-title">💡 Career Tips</h2>
          <div className="space-y-3">
            {TIPS.map(({ icon, title, body }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.07 }}
                className="card p-4 flex gap-3"
              >
                <span className="text-xl flex-shrink-0 mt-0.5">{icon}</span>
                <div>
                  <p className="text-sm font-semibold text-white/80">{title}</p>
                  <p className="text-xs text-white/35 mt-1 leading-relaxed">{body}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
