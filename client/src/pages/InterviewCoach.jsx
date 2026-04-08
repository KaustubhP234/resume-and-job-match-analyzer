import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, RefreshCw, Send, ChevronDown } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '../components/ui';
import api from '../utils/api';

const STAR = `**S – Situation:** Set the context briefly.\n\n**T – Task:** What was the challenge or goal?\n\n**A – Action:** What specific steps did YOU take?\n\n**R – Result:** What was the measurable outcome?`;

function FeedbackBlock({ answer, question, isBehavioral }) {
  const wc = answer.split(/\s+/).filter(Boolean).length;
  const items = [];

  if (wc < 30) items.push({ icon: '⚠️', title: 'Too Brief', note: `${wc} words – aim for 100–250 words`, type: 'warn' });
  else if (wc > 350) items.push({ icon: '⚠️', title: 'Too Long', note: `${wc} words – trim to 150–250`, type: 'warn' });
  else items.push({ icon: '✅', title: 'Good Length', note: `${wc} words – ideal range`, type: 'ok' });

  if (isBehavioral) {
    const hasCtx    = /when|situation|at my|in my|while|during/.test(answer.toLowerCase());
    const hasAction = /i did|i decided|i took|i led|i built|i resolved|i implemented/.test(answer.toLowerCase());
    const hasResult = /result|outcome|impact|improved|increased|reduced|achieved|led to/.test(answer.toLowerCase());
    items.push(hasCtx    ? { icon: '✅', title: 'Situation Clear', note: 'Good context-setting', type: 'ok' }
                         : { icon: '❌', title: 'Missing Situation', note: 'Start with brief context of when/where', type: 'bad' });
    items.push(hasAction ? { icon: '✅', title: 'Action Described', note: 'Good personal ownership', type: 'ok' }
                         : { icon: '❌', title: 'Missing Action', note: 'Be specific about steps YOU personally took', type: 'bad' });
    items.push(hasResult ? { icon: '✅', title: 'Result Included', note: 'Great – outcome is mentioned', type: 'ok' }
                         : { icon: '❌', title: 'Missing Result', note: 'Always close with a quantified outcome', type: 'bad' });
  } else {
    const hasExample = /for example|e\.g\.|such as|like|instance|consider/.test(answer.toLowerCase());
    items.push(hasExample ? { icon: '✅', title: 'Good Use of Examples', note: 'Concrete examples strengthen answers', type: 'ok' }
                          : { icon: '💡', title: 'Add an Example', note: 'Include a real-world analogy or use case', type: 'tip' });
  }

  const hasNumbers = /\d+[%×x]?|\d+ (percent|times|users|members)/.test(answer.toLowerCase());
  items.push(hasNumbers ? { icon: '✅', title: 'Quantified Impact', note: 'Numbers add credibility', type: 'ok' }
                        : { icon: '💡', title: 'Add Metrics', note: "e.g. 'improved speed by 30%', 'managed 8-person team'", type: 'tip' });

  const ok  = items.filter(i => i.type === 'ok').length;
  const tot = items.filter(i => ['ok', 'bad'].includes(i.type)).length;
  const rating = Math.round(ok / Math.max(tot, 1) * 10);
  const ratingLabel = rating >= 8 ? '⭐ Excellent' : rating >= 5 ? '👍 Good' : '⚠️ Needs Work';

  const colorMap = { ok: 'border-teal-500/20 bg-teal-500/5 text-teal-400', bad: 'border-red-500/20 bg-red-500/5 text-red-400', warn: 'border-amber-500/20 bg-amber-500/5 text-amber-400', tip: 'border-brand-500/20 bg-brand-500/5 text-brand-300' };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
      <div className="flex items-center gap-3 mb-4">
        <span className="font-display font-bold text-lg text-white">{ratingLabel}</span>
        <span className="tag tag-purple">{rating}/10</span>
      </div>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className={`flex gap-3 items-start p-3 rounded-xl border ${colorMap[item.type]}`}>
            <span className="text-base flex-shrink-0">{item.icon}</span>
            <div>
              <p className="text-sm font-semibold">{item.title}</p>
              <p className="text-xs opacity-70 mt-0.5">{item.note}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export default function InterviewCoach() {
  const [category, setCategory]   = useState('Behavioral');
  const [question, setQuestion]   = useState(null);
  const [answer, setAnswer]       = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [history, setHistory]     = useState([]);
  const [showStar, setShowStar]   = useState(false);
  const [activeTab, setActiveTab] = useState('practice');

  const { data: allQs } = useQuery({
    queryKey: ['interview-questions'],
    queryFn: () => api.get('/interview/questions').then(r => r.data),
  });

  const getQuestion = async () => {
    const { data } = await api.get('/interview/random', { params: { category } });
    setQuestion(data);
    setAnswer('');
    setShowFeedback(false);
    setShowStar(false);
  };

  const submitAnswer = () => {
    if (!answer.trim()) return;
    setShowFeedback(true);
    setHistory(h => [{ question: question.question, category: question.category, preview: answer.slice(0, 80) + '…', ts: new Date().toLocaleString() }, ...h]);
  };

  const isBehavioral = ['Behavioral', 'HR / Culture Fit'].includes(question?.category);

  const categories = allQs?.categories || ['Behavioral', 'Python', 'Machine Learning', 'Web Development', 'System Design', 'Data Engineering', 'HR / Culture Fit'];

  return (
    <div>
      <h1 className="page-title">🤖 Interview Coach</h1>
      <p className="page-subtitle">Practice with 60+ real questions · Get instant AI feedback · STAR framework guidance</p>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-700/60 p-1 rounded-xl mb-6 w-fit">
        {['practice', 'library', 'history'].map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${activeTab === t ? 'bg-brand-500 text-white' : 'text-white/40 hover:text-white/70'}`}>
            {t === 'practice' ? '🎯 Practice' : t === 'library' ? '📚 Library' : '📊 History'}
          </button>
        ))}
      </div>

      {/* Practice Tab */}
      {activeTab === 'practice' && (
        <div className="grid lg:grid-cols-5 gap-6">
          {/* Config panel */}
          <div className="lg:col-span-2 space-y-4">
            <div className="card p-5">
              <label className="label">Category</label>
              <select className="input" value={category} onChange={e => setCategory(e.target.value)}>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="flex gap-2 mt-4">
                <button onClick={getQuestion} className="btn-primary flex-1 justify-center">
                  <RefreshCw size={14} /> Get Question
                </button>
              </div>
            </div>

            {isBehavioral && question && (
              <div className="card p-5">
                <button onClick={() => setShowStar(s => !s)} className="flex items-center justify-between w-full text-sm font-semibold text-white/70 hover:text-white transition-colors">
                  📋 STAR Framework Guide <ChevronDown size={14} className={`transition-transform ${showStar ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {showStar && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="mt-4 text-xs text-white/50 leading-relaxed space-y-2">
                        {STAR.split('\n\n').map((line, i) => <p key={i}>{line}</p>)}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Question + Answer */}
          <div className="lg:col-span-3">
            {!question ? (
              <EmptyState icon="🎤" title="Ready to practice" description="Select a category and click Get Question to start your mock interview." />
            ) : (
              <div>
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="card-glow p-6 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="tag tag-purple">{question.category}</span>
                  </div>
                  <p className="text-white/90 font-medium leading-relaxed text-base">{question.question}</p>
                </motion.div>

                <div className="mb-3">
                  <label className="label">Your Answer</label>
                  <textarea
                    className="textarea"
                    rows={6}
                    placeholder={isBehavioral ? 'Use the STAR framework: Situation → Task → Action → Result…' : 'Explain clearly and include a concrete example…'}
                    value={answer}
                    onChange={e => { setAnswer(e.target.value); setShowFeedback(false); }}
                  />
                </div>

                <button onClick={submitAnswer} disabled={!answer.trim()} className="btn-primary">
                  <Send size={14} /> Get AI Feedback
                </button>

                <AnimatePresence>
                  {showFeedback && <FeedbackBlock answer={answer} question={question.question} isBehavioral={isBehavioral} />}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Library Tab */}
      {activeTab === 'library' && (
        <div className="space-y-3">
          {categories.map(cat => (
            <details key={cat} className="card group">
              <summary className="p-4 cursor-pointer font-semibold text-white/80 hover:text-white transition-colors list-none flex items-center justify-between">
                <span>{cat}</span>
                <span className="tag tag-purple text-xs">{(allQs?.questions?.[cat] || []).length} questions</span>
              </summary>
              <div className="px-4 pb-4 space-y-2">
                {(allQs?.questions?.[cat] || []).map((q, i) => (
                  <div key={i} className="flex gap-3 p-3 rounded-xl bg-surface-600/50 border border-white/[0.04]">
                    <span className="text-white/25 text-xs font-mono mt-0.5 flex-shrink-0">Q{i + 1}</span>
                    <p className="text-sm text-white/70">{q}</p>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        history.length === 0
          ? <EmptyState icon="📊" title="No sessions yet" description="Practice some questions to track your progress here." />
          : (
            <div className="space-y-3">
              <p className="text-sm text-white/40">{history.length} practice sessions</p>
              {history.map((h, i) => (
                <div key={i} className="card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="tag tag-purple">{h.category}</span>
                    <span className="text-xs text-white/30">{h.ts}</span>
                  </div>
                  <p className="text-sm font-medium text-white/80 mb-1">{h.question}</p>
                  <p className="text-xs text-white/35 italic">{h.preview}</p>
                </div>
              ))}
            </div>
          )
      )}
    </div>
  );
}
