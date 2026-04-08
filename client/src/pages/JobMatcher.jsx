import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Star, Zap, ExternalLink, MapPin, Clock, Building, ChevronDown, ChevronUp } from 'lucide-react';
import { LoadingSpinner, EmptyState, KeywordTag } from '../components/ui';
import api from '../utils/api';

function JobCard({ job, idx }) {
  const [expanded, setExpanded] = useState(false);
  const [saved, setSaved]       = useState(false);
  const [applied, setApplied]   = useState(false);

  const scoreColor = job.score >= 70 ? 'text-teal-400' : job.score >= 40 ? 'text-amber-400' : 'text-red-400';
  const clean = str => str?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() || '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.04 }}
      className="card-hover p-5 border-l-2 border-l-brand-500/50"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2 flex-wrap">
            <h3 className="font-semibold text-white/90 text-sm">{job.title}</h3>
            <span className={`tag ${job.source === 'Remotive' ? 'tag-teal' : 'tag-purple'} flex-shrink-0`}>{job.source}</span>
            {job.contractType && <span className="tag tag-yellow flex-shrink-0">{job.contractType}</span>}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-white/40">
            {job.company  && <span className="flex items-center gap-1"><Building size={11} />{job.company}</span>}
            {job.location && <span className="flex items-center gap-1"><MapPin size={11} />{job.location}</span>}
            {job.postedLabel && <span className="flex items-center gap-1"><Clock size={11} />{job.postedLabel}</span>}
            {job.salaryMin && <span>💰 ₹{(job.salaryMin/100000).toFixed(1)}L{job.salaryMax ? ` – ₹${(job.salaryMax/100000).toFixed(1)}L` : '+'}</span>}
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className={`font-display font-bold text-2xl ${scoreColor}`}>{job.score}%</p>
          <p className="text-[10px] text-white/30">match</p>
        </div>
      </div>

      {/* Desc toggle */}
      {job.description && (
        <button
          onClick={() => setExpanded(e => !e)}
          className="flex items-center gap-1 text-xs text-white/30 hover:text-white/60 mt-3 transition-colors"
        >
          {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          {expanded ? 'Hide' : 'Show'} description
        </button>
      )}

      <AnimatePresence>
        {expanded && (
          <motion.p
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="text-xs text-white/40 mt-3 leading-relaxed overflow-hidden"
          >
            {clean(job.description).slice(0, 600)}{clean(job.description).length > 600 ? '…' : ''}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div className="flex gap-2 mt-4 flex-wrap">
        <button
          onClick={() => setApplied(true)}
          className={`btn-secondary text-xs py-1.5 px-3 ${applied ? 'border-teal-500/40 text-teal-400 bg-teal-500/10' : ''}`}
        >
          <Zap size={12} /> {applied ? 'Applied ✓' : 'Easy Apply'}
        </button>
        <button
          onClick={() => setSaved(s => !s)}
          className={`btn-ghost text-xs py-1.5 px-3 ${saved ? 'text-amber-400' : ''}`}
        >
          <Star size={12} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
        </button>
        <a href={job.url} target="_blank" rel="noreferrer" className="btn-ghost text-xs py-1.5 px-3 ml-auto">
          Apply on Site <ExternalLink size={12} />
        </a>
      </div>
    </motion.div>
  );
}

export default function JobMatcher() {
  const [resumeText, setResumeText] = useState('');
  const [keyword, setKeyword]       = useState('');
  const [locations, setLocations]   = useState('Remote,Mumbai,Bangalore');
  const [sources, setSources]       = useState(['Adzuna', 'Remotive']);
  const [minScore, setMinScore]     = useState(15);
  const [loading, setLoading]       = useState(false);
  const [jobs, setJobs]             = useState(null);
  const [error, setError]           = useState('');
  const [file, setFile]             = useState(null);

  const handleFile = async e => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    const fd = new FormData();
    fd.append('resume', f);
    fd.append('jobDesc', 'developer software engineer');
    try {
      const { data } = await api.post('/resume/analyze', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResumeText(data.detectedKeywords?.join(' ') || '');
    } catch {}
  };

  const search = async () => {
    setLoading(true); setError(''); setJobs(null);
    try {
      const params = {
        keyword, resumeText,
        locations: locations.trim(),
        sources: sources.join(','),
        minScore,
      };
      const { data } = await api.get('/jobs/match', { params });
      setJobs(data.jobs);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch jobs.');
    } finally { setLoading(false); }
  };

  const srcToggle = s => setSources(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

  return (
    <div>
      <h1 className="page-title">🔍 Smart Job Matcher</h1>
      <p className="page-subtitle">AI ranks thousands of live postings by how well they match your resume</p>

      {/* Controls */}
      <div className="card p-6 mb-6 space-y-4">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label">Upload Resume (optional)</label>
            <div className="relative">
              <input type="file" accept=".pdf" onChange={handleFile} className="hidden" id="jm-file" />
              <label htmlFor="jm-file"
                className="flex items-center gap-2 input cursor-pointer text-white/40 hover:text-white/70 transition-colors">
                {file ? <><span className="text-teal-400 text-sm font-medium">{file.name}</span></> : <><Search size={14} /> Auto-detect skills from PDF</>}
              </label>
            </div>
          </div>
          <div>
            <label className="label">Job Keyword</label>
            <input className="input" placeholder="e.g. Python Developer, Data Analyst"
              value={keyword} onChange={e => setKeyword(e.target.value)} />
          </div>
          <div>
            <label className="label">Preferred Locations</label>
            <input className="input" placeholder="Remote,Mumbai,Bangalore"
              value={locations} onChange={e => setLocations(e.target.value)} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <div>
            <label className="label">Sources</label>
            <div className="flex gap-2">
              {['Adzuna', 'Remotive'].map(s => (
                <button key={s} onClick={() => srcToggle(s)}
                  className={`tag cursor-pointer transition-all ${sources.includes(s) ? 'tag-purple' : 'bg-surface-500/50 text-white/30 border border-white/10'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 min-w-40">
            <label className="label">Min Match Score: {minScore}%</label>
            <input type="range" min={0} max={70} step={5} value={minScore}
              onChange={e => setMinScore(Number(e.target.value))}
              className="w-full accent-brand-500" />
          </div>
          <div className="pt-5">
            <button onClick={search} disabled={loading} className="btn-primary">
              <Search size={15} /> Find Jobs
            </button>
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4">{error}</p>}

      {loading && <LoadingSpinner text="Fetching live jobs and running AI matching…" />}

      {jobs && !loading && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-white/50">
              Found <span className="text-white font-semibold">{jobs.length}</span> matching jobs
            </p>
          </div>
          {jobs.length === 0
            ? <EmptyState icon="🔍" title="No matches found" description="Try lowering the minimum score, changing keywords, or adding more locations." />
            : <div className="space-y-3">{jobs.map((j, i) => <JobCard key={j.id || i} job={j} idx={i} />)}</div>
          }
        </div>
      )}

      {!jobs && !loading && (
        <EmptyState icon="🌐" title="Ready to search" description="Upload your resume or enter keywords to find AI-matched job opportunities." />
      )}
    </div>
  );
}
