import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Zap, ChevronDown } from 'lucide-react';
import { ScoreRing, ProgressBar, KeywordTag, ATSCheckItem, LoadingSpinner, EmptyState } from '../components/ui';
import api from '../utils/api';

const TAB_LIST = ['🎯 Score Breakdown', '🔑 Keywords', '🤖 ATS Check', '👤 Contact Info', '💡 Tips'];

export default function ResumeAnalyzer() {
  const [file, setFile]         = useState(null);
  const [jobDesc, setJobDesc]   = useState('');
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  const handleFile = f => {
    if (f && f.type === 'application/pdf') { setFile(f); setError(''); }
    else setError('Please upload a valid PDF file.');
  };

  const handleDrop = e => {
    e.preventDefault(); setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const analyze = async () => {
    if (!file || !jobDesc.trim()) return;
    setLoading(true); setError(''); setResult(null);
    try {
      const fd = new FormData();
      fd.append('resume', file);
      fd.append('jobDesc', jobDesc);
      const { data } = await api.post('/resume/analyze', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(data);
      setActiveTab(0);
    } catch (err) {
      setError(err.response?.data?.message || 'Analysis failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <h1 className="page-title">📄 Resume Analyzer</h1>
      <p className="page-subtitle">Upload your resume and paste a job description for instant AI-powered insights</p>

      {/* Input Area */}
      <div className="grid md:grid-cols-2 gap-5 mb-6">
        {/* PDF Drop Zone */}
        <div>
          <label className="label">Upload Resume (PDF)</label>
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current.click()}
            className={`relative flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200
              ${dragging ? 'border-brand-400 bg-brand-500/10' : file ? 'border-teal-500/40 bg-teal-500/5' : 'border-white/10 bg-surface-600/30 hover:border-brand-500/40 hover:bg-brand-500/5'}`}
          >
            <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={e => handleFile(e.target.files[0])} />
            {file ? (
              <>
                <div className="w-12 h-12 rounded-xl bg-teal-500/20 flex items-center justify-center">
                  <FileText size={22} className="text-teal-400" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-teal-400">{file.name}</p>
                  <p className="text-xs text-white/35 mt-1">{(file.size / 1024).toFixed(1)} KB · Click to change</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-xl bg-brand-500/15 flex items-center justify-center">
                  <Upload size={22} className="text-brand-400" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-white/60">Drag & drop or click to upload</p>
                  <p className="text-xs text-white/30 mt-1">PDF files only · Max 10 MB</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Job Description */}
        <div>
          <label className="label">Job Description</label>
          <textarea
            className="textarea h-[168px]"
            placeholder="Paste the full job description here — include responsibilities, requirements, and preferred skills for best results..."
            value={jobDesc}
            onChange={e => setJobDesc(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4">{error}</p>
      )}

      <button
        onClick={analyze}
        disabled={!file || !jobDesc.trim() || loading}
        className="btn-primary mb-8"
      >
        <Zap size={16} />
        {loading ? 'Analyzing…' : 'Analyze Resume'}
      </button>

      {/* Results */}
      <AnimatePresence>
        {loading && <LoadingSpinner text="Running AI analysis on your resume…" />}

        {result && !loading && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

            {/* Score Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Match Score',   value: result.matchScore,   ring: true },
                { label: 'ATS Score',     value: result.atsScore,     ring: false },
                { label: 'Keyword Cover', value: result.keywordRate,  ring: false },
                { label: 'Sections Found', value: Object.keys(result.sections || {}).length, ring: false, noPercent: true },
              ].map(({ label, value, ring, noPercent }) => (
                <div key={label} className="card-glow p-5 flex flex-col items-center gap-2">
                  {ring ? (
                    <ScoreRing score={value} size={90} strokeWidth={8} label="" />
                  ) : (
                    <p className={`font-display font-bold text-3xl ${value >= 75 ? 'text-teal-400' : value >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                      {value}{noPercent ? '' : '%'}
                    </p>
                  )}
                  <p className="text-xs text-white/40 font-medium text-center">{label}</p>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-surface-700/60 p-1 rounded-xl mb-5 overflow-x-auto">
              {TAB_LIST.map((t, i) => (
                <button
                  key={t}
                  onClick={() => setActiveTab(i)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 flex-shrink-0
                    ${activeTab === i ? 'bg-brand-500 text-white shadow-[0_2px_12px_rgba(124,77,255,0.3)]' : 'text-white/40 hover:text-white/70'}`}
                >
                  {t}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >

                {/* Tab 0 – Section Scores */}
                {activeTab === 0 && (
                  <div className="card p-6">
                    <h3 className="section-title mb-5">Section-by-Section Match</h3>
                    {Object.entries(result.sectionScores || {})
                      .sort(([, a], [, b]) => b - a)
                      .map(([sec, sc], i) => (
                        <ProgressBar key={sec} label={sec} value={sc} delay={i * 0.05} />
                      ))}
                  </div>
                )}

                {/* Tab 1 – Keywords */}
                {activeTab === 1 && (
                  <div className="grid md:grid-cols-2 gap-5">
                    <div className="card p-5">
                      <h3 className="text-sm font-bold text-teal-400 mb-3">✅ Matched Keywords ({result.matchedKeywords?.length})</h3>
                      <div className="flex flex-wrap">
                        {result.matchedKeywords?.slice(0, 40).map(w => <KeywordTag key={w} word={w} type="green" />)}
                      </div>
                    </div>
                    <div className="card p-5">
                      <h3 className="text-sm font-bold text-red-400 mb-3">❌ Missing Keywords — ranked by importance</h3>
                      <div className="flex flex-wrap">
                        {result.missingKeywords?.map(({ word, freq }) => <KeywordTag key={word} word={word} freq={freq} type="red" />)}
                      </div>
                      {result.missingKeywords?.length > 0 && (
                        <p className="text-xs text-white/30 mt-4">
                          💡 Adding top missing keywords could boost your score by ~{Math.min(35, result.missingKeywords.length * 1.5).toFixed(0)}%
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Tab 2 – ATS */}
                {activeTab === 2 && (
                  <div className="card p-6">
                    <div className="flex items-center gap-6 mb-6">
                      <ScoreRing score={result.atsScore} size={100} strokeWidth={9} label="ATS Score" />
                      <div>
                        <p className="font-display font-bold text-2xl text-white">{result.atsScore}/100</p>
                        <p className="text-sm text-white/40">ATS Compatibility</p>
                        <p className="text-xs text-white/30 mt-1 max-w-xs">
                          {result.atsScore >= 75 ? 'Excellent – likely to pass most ATS systems' : result.atsScore >= 50 ? 'Good – minor improvements recommended' : 'Needs work – follow the checks below'}
                        </p>
                      </div>
                    </div>
                    {Object.entries(result.atsDetails || {}).map(([label, { icon, note }]) => (
                      <ATSCheckItem key={label} label={label} icon={icon} note={note} />
                    ))}
                  </div>
                )}

                {/* Tab 3 – Contact */}
                {activeTab === 3 && (
                  <div className="card p-6">
                    <h3 className="section-title mb-5">Auto-Extracted Contact Info</h3>
                    {[
                      ['🙍 Name',     result.contact?.name],
                      ['📧 Email',    result.contact?.email],
                      ['📞 Phone',    result.contact?.phone],
                      ['💼 LinkedIn', result.contact?.linkedin],
                      ['💻 GitHub',   result.contact?.github],
                    ].map(([label, val]) => (
                      <div key={label} className="flex items-center gap-3 py-3 border-b border-white/[0.05] last:border-0">
                        <span className="text-sm text-white/40 w-24 flex-shrink-0">{label}</span>
                        <span className={`text-sm font-medium ${val ? 'text-white/80' : 'text-red-400/70'}`}>
                          {val || '— Not detected'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab 4 – Tips */}
                {activeTab === 4 && (
                  <div className="space-y-3">
                    {result.matchScore < 50 && (
                      <div className="card p-5 border-red-500/20">
                        <span className="tag tag-red mb-2">🚨 Low Match Score</span>
                        <p className="text-sm text-white/60 mt-2">Your resume matches less than 50% of the job requirements. Rewrite key sections to align with the job description language.</p>
                      </div>
                    )}
                    {result.matchScore >= 50 && result.matchScore < 75 && (
                      <div className="card p-5 border-amber-500/20">
                        <span className="tag tag-yellow mb-2">⚠️ Moderate Match</span>
                        <p className="text-sm text-white/60 mt-2">You're close! Add the missing keywords and quantify your experience with numbers and outcomes.</p>
                      </div>
                    )}
                    {result.matchScore >= 75 && (
                      <div className="card p-5 border-teal-500/20">
                        <span className="tag tag-green mb-2">✅ Strong Match</span>
                        <p className="text-sm text-white/60 mt-2">Excellent alignment! Polish your professional summary and ensure top skills appear in the first half of the document.</p>
                      </div>
                    )}
                    {result.missingKeywords?.length > 0 && (
                      <div className="card p-5">
                        <span className="tag tag-purple mb-2">🔑 Missing Keywords</span>
                        <p className="text-sm text-white/60 mt-2">
                          Weave in: <strong className="text-white/80">{result.missingKeywords.slice(0, 5).map(k => k.word).join(', ')}</strong> — these appear frequently in the job description.
                        </p>
                      </div>
                    )}
                    {result.atsScore < 70 && (
                      <div className="card p-5">
                        <span className="tag tag-yellow mb-2">🤖 Improve ATS Score</span>
                        <p className="text-sm text-white/60 mt-2">Use standard section headings (Experience, Education, Skills), avoid tables and graphics, and include more action verbs like achieved, led, built, optimized.</p>
                      </div>
                    )}
                    {!result.contact?.linkedin && (
                      <div className="card p-5">
                        <span className="tag tag-purple mb-2">💼 Add LinkedIn URL</span>
                        <p className="text-sm text-white/60 mt-2">87% of recruiters check LinkedIn before interviews. Add your profile URL to the resume header.</p>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}

        {!result && !loading && !error && (
          <EmptyState
            icon="🚀"
            title="Ready to analyze"
            description="Upload your resume PDF and paste a job description above, then click Analyze Resume."
          />
        )}
      </AnimatePresence>
    </div>
  );
}
