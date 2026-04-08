import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Download, Eye } from 'lucide-react';

const STEPS = ['Personal', 'Summary & Skills', 'Experience', 'Education & Projects', 'Preview'];

const initExp  = () => ({ role: '', company: '', duration: '', location: '', bullets: [''] });
const initProj = () => ({ name: '', description: '', tech: '' });

export default function ResumeBuilder() {
  const [step, setStep]   = useState(0);
  const [form, setForm]   = useState({
    name: '', email: '', phone: '', linkedin: '', github: '', location: '',
    summary: '', skills: '',
    experience: [initExp()],
    degree: '', institution: '', year: '', gpa: '',
    projects: [initProj()],
    certifications: '',
  });

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const setExp = (i, k) => e => {
    const exp = [...form.experience];
    exp[i] = { ...exp[i], [k]: e.target.value };
    setForm(f => ({ ...f, experience: exp }));
  };
  const setBullet = (ei, bi) => e => {
    const exp = [...form.experience];
    exp[ei].bullets[bi] = e.target.value;
    setForm(f => ({ ...f, experience: exp }));
  };
  const addBullet = ei => {
    const exp = [...form.experience];
    exp[ei].bullets.push('');
    setForm(f => ({ ...f, experience: exp }));
  };
  const removeBullet = (ei, bi) => {
    const exp = [...form.experience];
    exp[ei].bullets = exp[ei].bullets.filter((_, i) => i !== bi);
    setForm(f => ({ ...f, experience: exp }));
  };

  const setProj = (i, k) => e => {
    const projects = [...form.projects];
    projects[i] = { ...projects[i], [k]: e.target.value };
    setForm(f => ({ ...f, projects }));
  };

  const Field = ({ label, children }) => (
    <div><label className="label">{label}</label>{children}</div>
  );

  const NavBtns = () => (
    <div className="flex gap-3 mt-6">
      {step > 0 && <button onClick={() => setStep(s => s - 1)} className="btn-secondary">← Back</button>}
      {step < STEPS.length - 1 && <button onClick={() => setStep(s => s + 1)} className="btn-primary">Next →</button>}
    </div>
  );

  return (
    <div>
      <h1 className="page-title">✏️ Resume Builder</h1>
      <p className="page-subtitle">Build an ATS-optimized professional resume and download it as PDF</p>

      {/* Step indicator */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-1">
        {STEPS.map((s, i) => (
          <button key={s} onClick={() => setStep(i)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold flex-shrink-0 transition-all
              ${step === i ? 'bg-brand-500 text-white shadow-[0_4px_16px_rgba(124,77,255,0.3)]'
                : i < step ? 'bg-teal-500/20 text-teal-400 border border-teal-500/20'
                : 'bg-surface-600/50 text-white/30 border border-white/[0.06]'}`}>
            <span className="w-5 h-5 rounded-full bg-current/20 flex items-center justify-center text-xs">{i + 1}</span>
            {s}
          </button>
        ))}
      </div>

      <div className="card p-6">
        {/* Step 0 – Personal */}
        {step === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <h2 className="section-title">👤 Personal Information</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Full Name *"><input className="input" placeholder="Arjun Sharma" value={form.name} onChange={set('name')} /></Field>
              <Field label="Email *"><input className="input" placeholder="arjun@email.com" value={form.email} onChange={set('email')} /></Field>
              <Field label="Phone *"><input className="input" placeholder="+91 98765 43210" value={form.phone} onChange={set('phone')} /></Field>
              <Field label="Location"><input className="input" placeholder="Mumbai, India" value={form.location} onChange={set('location')} /></Field>
              <Field label="LinkedIn URL"><input className="input" placeholder="linkedin.com/in/arjun" value={form.linkedin} onChange={set('linkedin')} /></Field>
              <Field label="GitHub URL"><input className="input" placeholder="github.com/arjun" value={form.github} onChange={set('github')} /></Field>
            </div>
            <NavBtns />
          </motion.div>
        )}

        {/* Step 1 – Summary & Skills */}
        {step === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <h2 className="section-title">📝 Summary & Skills</h2>
            <Field label="Professional Summary *">
              <textarea className="textarea" rows={4} value={form.summary} onChange={set('summary')}
                placeholder="Results-driven software engineer with 4+ years building scalable web applications..." />
            </Field>
            <Field label="Skills (comma-separated) *">
              <textarea className="textarea" rows={2} value={form.skills} onChange={set('skills')}
                placeholder="Python, Django, React, PostgreSQL, AWS, Docker, Git" />
            </Field>
            <NavBtns />
          </motion.div>
        )}

        {/* Step 2 – Experience */}
        {step === 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="section-title">💼 Work Experience</h2>
            {form.experience.map((exp, ei) => (
              <div key={ei} className="mb-6 p-5 bg-surface-600/40 rounded-2xl border border-white/[0.06]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-white/70">Experience #{ei + 1}</h3>
                  {form.experience.length > 1 && (
                    <button onClick={() => setForm(f => ({ ...f, experience: f.experience.filter((_, i) => i !== ei) }))}
                      className="btn-ghost text-red-400 hover:text-red-300 py-1 px-2">
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
                <div className="grid md:grid-cols-2 gap-3 mb-3">
                  <Field label="Job Title"><input className="input" placeholder="Software Engineer" value={exp.role} onChange={setExp(ei, 'role')} /></Field>
                  <Field label="Company"><input className="input" placeholder="Infosys" value={exp.company} onChange={setExp(ei, 'company')} /></Field>
                  <Field label="Duration"><input className="input" placeholder="Jan 2022 – Present" value={exp.duration} onChange={setExp(ei, 'duration')} /></Field>
                  <Field label="Location"><input className="input" placeholder="Pune, India" value={exp.location} onChange={setExp(ei, 'location')} /></Field>
                </div>
                <label className="label">Achievements (bullet points)</label>
                {exp.bullets.map((b, bi) => (
                  <div key={bi} className="flex gap-2 mb-2">
                    <span className="text-white/30 mt-3 text-xs">•</span>
                    <input className="input flex-1" value={b} onChange={setBullet(ei, bi)}
                      placeholder="Reduced API latency by 40% using Redis caching" />
                    {exp.bullets.length > 1 && (
                      <button onClick={() => removeBullet(ei, bi)} className="btn-ghost text-red-400 py-1 px-2 flex-shrink-0"><Trash2 size={12} /></button>
                    )}
                  </div>
                ))}
                <button onClick={() => addBullet(ei)} className="btn-ghost text-xs mt-1"><Plus size={12} /> Add bullet</button>
              </div>
            ))}
            <button onClick={() => setForm(f => ({ ...f, experience: [...f.experience, initExp()] }))}
              className="btn-secondary text-sm"><Plus size={14} /> Add Experience</button>
            <NavBtns />
          </motion.div>
        )}

        {/* Step 3 – Education & Projects */}
        {step === 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
            <div>
              <h2 className="section-title">🎓 Education</h2>
              <div className="grid md:grid-cols-2 gap-3">
                <Field label="Degree"><input className="input" placeholder="B.Tech Computer Science" value={form.degree} onChange={set('degree')} /></Field>
                <Field label="Institution"><input className="input" placeholder="IIT Bombay" value={form.institution} onChange={set('institution')} /></Field>
                <Field label="Graduation Year"><input className="input" placeholder="2020" value={form.year} onChange={set('year')} /></Field>
                <Field label="GPA / Percentage"><input className="input" placeholder="8.5 / 10" value={form.gpa} onChange={set('gpa')} /></Field>
              </div>
            </div>

            <div>
              <h2 className="section-title">🚀 Projects</h2>
              {form.projects.map((proj, pi) => (
                <div key={pi} className="mb-4 p-4 bg-surface-600/40 rounded-2xl border border-white/[0.06]">
                  <div className="grid md:grid-cols-2 gap-3">
                    <Field label="Project Name"><input className="input" placeholder="AI Resume Screener" value={proj.name} onChange={setProj(pi, 'name')} /></Field>
                    <Field label="Technologies"><input className="input" placeholder="Python, FastAPI, React" value={proj.tech} onChange={setProj(pi, 'tech')} /></Field>
                  </div>
                  <Field label="Description">
                    <textarea className="textarea mt-2" rows={2} value={proj.description} onChange={setProj(pi, 'description')}
                      placeholder="Built an AI-powered tool to screen resumes against job descriptions…" />
                  </Field>
                </div>
              ))}
              <button onClick={() => setForm(f => ({ ...f, projects: [...f.projects, initProj()] }))}
                className="btn-secondary text-sm"><Plus size={14} /> Add Project</button>
            </div>

            <Field label="Certifications (one per line)">
              <textarea className="textarea" rows={3} value={form.certifications} onChange={set('certifications')}
                placeholder="AWS Certified Solutions Architect&#10;Google Professional Data Engineer" />
            </Field>
            <NavBtns />
          </motion.div>
        )}

        {/* Step 4 – Preview */}
        {step === 4 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="section-title flex items-center gap-2"><Eye size={18} /> Resume Preview</h2>

            {/* Live preview panel */}
            <div className="bg-white text-gray-900 rounded-2xl p-8 mb-6 font-body text-sm shadow-2xl max-h-[600px] overflow-y-auto">
              <div className="border-b-2 border-purple-600 pb-4 mb-4">
                <h1 className="text-2xl font-bold text-gray-900">{form.name || 'Your Name'}</h1>
                <p className="text-gray-500 text-xs mt-1">
                  {[form.email, form.phone, form.linkedin, form.github, form.location].filter(Boolean).join(' · ')}
                </p>
              </div>
              {form.summary && <><h2 className="text-xs font-bold uppercase text-purple-600 tracking-widest mb-1">Summary</h2><p className="text-gray-700 text-xs mb-4">{form.summary}</p></>}
              {form.skills && <><h2 className="text-xs font-bold uppercase text-purple-600 tracking-widest mb-1">Skills</h2><p className="text-gray-700 text-xs mb-4">{form.skills}</p></>}
              {form.experience.some(e => e.role) && (
                <><h2 className="text-xs font-bold uppercase text-purple-600 tracking-widest mb-2">Experience</h2>
                {form.experience.filter(e => e.role).map((e, i) => (
                  <div key={i} className="mb-3">
                    <div className="flex justify-between"><p className="font-bold text-xs">{e.role} – {e.company}</p><p className="text-gray-400 text-xs">{e.duration}</p></div>
                    <p className="text-gray-400 text-xs">{e.location}</p>
                    {e.bullets.filter(Boolean).map((b, bi) => <p key={bi} className="text-gray-700 text-xs">• {b}</p>)}
                  </div>
                ))}</>
              )}
              {form.degree && (
                <><h2 className="text-xs font-bold uppercase text-purple-600 tracking-widest mb-1 mt-3">Education</h2>
                <p className="font-bold text-xs">{form.degree} – {form.institution}</p>
                <p className="text-gray-400 text-xs">{form.year} {form.gpa ? `· GPA: ${form.gpa}` : ''}</p></>
              )}
            </div>

            <div className="bg-surface-600/40 rounded-2xl p-5 border border-white/[0.06] text-center">
              <p className="text-white/50 text-sm mb-4">Download your resume as a professionally formatted PDF</p>
              <p className="text-xs text-white/30 mb-4">
                Note: In production, connect to <code className="text-brand-300 bg-brand-500/10 px-1 rounded">/api/resume/generate-pdf</code> endpoint with ReportLab or Puppeteer for server-side PDF generation.
              </p>
              <button
                onClick={() => window.print()}
                className="btn-primary mx-auto"
              >
                <Download size={15} /> Download PDF (Print)
              </button>
            </div>
            <NavBtns />
          </motion.div>
        )}
      </div>
    </div>
  );
}
