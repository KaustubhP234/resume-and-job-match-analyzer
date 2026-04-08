import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Edit3, X, Check, Download } from 'lucide-react';
import { LoadingSpinner, EmptyState } from '../components/ui';
import api from '../utils/api';

const STATUSES = ['Applied', 'Interview Scheduled', 'Technical Round', 'Offer Received', 'Rejected', 'Withdrawn'];
const STATUS_STYLE = {
  'Applied':              'tag-purple',
  'Interview Scheduled':  'tag-yellow',
  'Technical Round':      'tag-blue',
  'Offer Received':       'tag-green',
  'Rejected':             'tag-red',
  'Withdrawn':            'bg-white/5 text-white/30 border border-white/10',
};

const EMPTY_FORM = { jobTitle: '', company: '', location: '', jobUrl: '', status: 'Applied', matchScore: '', notes: '' };

export default function Applications() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [search, setSearch]     = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const { data, isLoading } = useQuery({
    queryKey: ['applications'],
    queryFn: () => api.get('/applications').then(r => r.data.applications),
  });

  const createMut = useMutation({
    mutationFn: body => api.post('/applications', body),
    onSuccess: () => { qc.invalidateQueries(['applications']); setShowForm(false); setForm(EMPTY_FORM); },
  });
  const updateMut = useMutation({
    mutationFn: ({ id, body }) => api.put(`/applications/${id}`, body),
    onSuccess: () => { qc.invalidateQueries(['applications']); setEditId(null); setForm(EMPTY_FORM); },
  });
  const deleteMut = useMutation({
    mutationFn: id => api.delete(`/applications/${id}`),
    onSuccess: () => qc.invalidateQueries(['applications']),
  });

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = () => {
    const body = { ...form, matchScore: Number(form.matchScore) || 0 };
    if (editId) updateMut.mutate({ id: editId, body });
    else createMut.mutate(body);
  };

  const startEdit = app => {
    setEditId(app._id);
    setForm({ jobTitle: app.jobTitle, company: app.company, location: app.location || '', jobUrl: app.jobUrl || '', status: app.status, matchScore: app.matchScore || '', notes: app.notes || '' });
    setShowForm(true);
  };

  const exportCsv = () => {
    const rows = [['Job Title', 'Company', 'Location', 'Status', 'Match Score', 'Applied At', 'Notes']];
    (data || []).forEach(a => rows.push([a.jobTitle, a.company, a.location, a.status, a.matchScore, new Date(a.appliedAt).toLocaleDateString(), a.notes]));
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'applications.csv'; a.click();
  };

  const apps = (data || []).filter(a => {
    const matchSearch = !search || [a.jobTitle, a.company, a.location].join(' ').toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  if (isLoading) return <LoadingSpinner text="Loading applications…" />;

  return (
    <div>
      <div className="flex items-start justify-between mb-2">
        <div>
          <h1 className="page-title">📋 Application Tracker</h1>
          <p className="page-subtitle">Log, track, and analyze every job application</p>
        </div>
        <div className="flex gap-2 flex-shrink-0 mt-2">
          {data?.length > 0 && <button onClick={exportCsv} className="btn-secondary text-xs"><Download size={13} /> Export CSV</button>}
          <button onClick={() => { setShowForm(s => !s); setEditId(null); setForm(EMPTY_FORM); }} className="btn-primary text-sm">
            {showForm ? <X size={14} /> : <Plus size={14} />}
            {showForm ? 'Cancel' : 'Add Application'}
          </button>
        </div>
      </div>

      {/* Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-6">
            <div className="card p-5 mt-4">
              <h3 className="section-title mb-4">{editId ? 'Edit Application' : 'New Application'}</h3>
              <div className="grid md:grid-cols-3 gap-3 mb-3">
                <div><label className="label">Job Title *</label><input className="input" placeholder="Software Engineer" value={form.jobTitle} onChange={set('jobTitle')} /></div>
                <div><label className="label">Company *</label><input className="input" placeholder="Google" value={form.company} onChange={set('company')} /></div>
                <div><label className="label">Location</label><input className="input" placeholder="Bangalore / Remote" value={form.location} onChange={set('location')} /></div>
                <div><label className="label">Job URL</label><input className="input" placeholder="https://careers.google.com/…" value={form.jobUrl} onChange={set('jobUrl')} /></div>
                <div>
                  <label className="label">Status</label>
                  <select className="input" value={form.status} onChange={set('status')}>
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div><label className="label">Match Score (%)</label><input className="input" type="number" min={0} max={100} placeholder="78" value={form.matchScore} onChange={set('matchScore')} /></div>
              </div>
              <div className="mb-4"><label className="label">Notes</label><textarea className="textarea" rows={2} placeholder="Referral from John, portfolio link, etc." value={form.notes} onChange={set('notes')} /></div>
              <button onClick={submit} disabled={!form.jobTitle || !form.company} className="btn-primary">
                <Check size={14} /> {editId ? 'Update' : 'Save Application'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input className="input w-56" placeholder="Search applications…" value={search} onChange={e => setSearch(e.target.value)} />
        <div className="flex gap-1 flex-wrap">
          {['All', ...STATUSES].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${statusFilter === s ? 'bg-brand-500 text-white' : 'text-white/40 hover:text-white/70 bg-surface-600/50'}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {apps.length === 0 ? (
        <EmptyState icon="📋" title="No applications yet" description="Click 'Add Application' to log your first job application and start tracking your progress." />
      ) : (
        <div className="space-y-3">
          {apps.map((app, i) => (
            <motion.div key={app._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="card-hover p-4 border-l-2 border-l-brand-500/40">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-white/90 text-sm">{app.jobTitle}</p>
                    <span className={`tag ${STATUS_STYLE[app.status] || 'tag-purple'} flex-shrink-0`}>{app.status}</span>
                    {app.matchScore > 0 && (
                      <span className={`tag flex-shrink-0 ${app.matchScore >= 70 ? 'tag-green' : app.matchScore >= 50 ? 'tag-yellow' : 'tag-red'}`}>
                        {app.matchScore}% match
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/40 mt-1">🏢 {app.company}{app.location ? ` · 📍 ${app.location}` : ''} · 🕐 {new Date(app.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  {app.notes && <p className="text-xs text-white/30 italic mt-1">📝 {app.notes}</p>}
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => startEdit(app)} className="btn-ghost py-1 px-2 text-white/40"><Edit3 size={13} /></button>
                  <button onClick={() => deleteMut.mutate(app._id)} className="btn-ghost py-1 px-2 text-red-400/50 hover:text-red-400"><Trash2 size={13} /></button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
