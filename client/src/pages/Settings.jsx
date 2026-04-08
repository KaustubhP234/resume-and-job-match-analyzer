import { useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function Settings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState(user?.settings || { preferredLocations: ['Remote'], country: 'in', emailNotifications: true });
  const [emailUser, setEmailUser] = useState('');
  const [emailPass, setEmailPass] = useState('');
  const [showPass, setShowPass]   = useState(false);
  const [saved, setSaved]         = useState(false);
  const [activeTab, setActiveTab] = useState('preferences');

  const set = k => v => setSettings(s => ({ ...s, [k]: v }));

  const save = async () => {
    await api.put('/auth/settings', { settings });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const Field = ({ label, children }) => <div><label className="label">{label}</label>{children}</div>;

  const COUNTRIES = [
    { code: 'in', flag: '🇮🇳', name: 'India' },
    { code: 'us', flag: '🇺🇸', name: 'United States' },
    { code: 'gb', flag: '🇬🇧', name: 'United Kingdom' },
    { code: 'au', flag: '🇦🇺', name: 'Australia' },
    { code: 'ca', flag: '🇨🇦', name: 'Canada' },
    { code: 'sg', flag: '🇸🇬', name: 'Singapore' },
    { code: 'de', flag: '🇩🇪', name: 'Germany' },
  ];

  const ALL_LOCATIONS = ['Mumbai', 'Pune', 'Bangalore', 'Delhi', 'Hyderabad', 'Chennai', 'London', 'New York', 'Remote', 'Worldwide'];

  const toggleLocation = loc => {
    const current = settings.preferredLocations || [];
    const next = current.includes(loc) ? current.filter(l => l !== loc) : [...current, loc];
    set('preferredLocations')(next);
  };

  return (
    <div>
      <h1 className="page-title">⚙️ Settings</h1>
      <p className="page-subtitle">Configure your preferences and integrations</p>

      <div className="flex gap-1 bg-surface-700/60 p-1 rounded-xl mb-6 w-fit">
        {['preferences', 'email', 'account'].map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${activeTab === t ? 'bg-brand-500 text-white' : 'text-white/40 hover:text-white/70'}`}>
            {t === 'preferences' ? '🌍 Preferences' : t === 'email' ? '📧 Email' : '👤 Account'}
          </button>
        ))}
      </div>

      {activeTab === 'preferences' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-6 space-y-6 max-w-2xl">
          <Field label="Job Market Country">
            <select className="input" value={settings.country} onChange={e => set('country')(e.target.value)}>
              {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
            </select>
          </Field>

          <div>
            <label className="label">Preferred Job Locations</label>
            <div className="flex flex-wrap gap-2">
              {ALL_LOCATIONS.map(loc => {
                const active = (settings.preferredLocations || []).includes(loc);
                return (
                  <button key={loc} onClick={() => toggleLocation(loc)}
                    className={`tag cursor-pointer transition-all ${active ? 'tag-purple' : 'bg-surface-500/50 text-white/30 border border-white/10 hover:border-white/20'}`}>
                    {loc}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-surface-600/40 rounded-xl">
            <div>
              <p className="text-sm font-semibold text-white/80">Email Notifications</p>
              <p className="text-xs text-white/35 mt-0.5">Receive confirmation emails on application submission</p>
            </div>
            <button
              onClick={() => set('emailNotifications')(!settings.emailNotifications)}
              className={`w-12 h-6 rounded-full transition-all duration-300 relative ${settings.emailNotifications ? 'bg-brand-500' : 'bg-surface-500'}`}>
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-all duration-300 ${settings.emailNotifications ? 'left-6' : 'left-0.5'}`} />
            </button>
          </div>

          <button onClick={save} className="btn-primary">
            <Save size={14} /> {saved ? 'Saved ✓' : 'Save Preferences'}
          </button>
        </motion.div>
      )}

      {activeTab === 'email' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-6 space-y-4 max-w-2xl">
          <div className="flex items-start gap-3 p-4 bg-brand-500/8 border border-brand-500/20 rounded-xl">
            <span className="text-lg">ℹ️</span>
            <div>
              <p className="text-sm font-semibold text-brand-300">Gmail SMTP Setup</p>
              <p className="text-xs text-white/40 mt-1">Use a Gmail App Password (not your regular password). Generate one at myaccount.google.com → Security → App Passwords.</p>
            </div>
          </div>
          <Field label="Gmail Address">
            <input className="input" type="email" placeholder="you@gmail.com" value={emailUser} onChange={e => setEmailUser(e.target.value)} />
          </Field>
          <Field label="App Password">
            <div className="relative">
              <input className="input pr-10" type={showPass ? 'text' : 'password'} placeholder="xxxx xxxx xxxx xxxx" value={emailPass} onChange={e => setEmailPass(e.target.value)} />
              <button onClick={() => setShowPass(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </Field>
          <button className="btn-primary"><Save size={14} /> Save Email Config</button>

          <details className="mt-2">
            <summary className="text-sm text-white/50 cursor-pointer hover:text-white/70 transition-colors">How to get a Gmail App Password</summary>
            <ol className="mt-3 space-y-1 text-xs text-white/40 list-decimal pl-4">
              <li>Go to myaccount.google.com</li>
              <li>Navigate to Security → 2-Step Verification (enable if needed)</li>
              <li>Scroll down to App Passwords</li>
              <li>Select app: Mail, Device: Other, click Generate</li>
              <li>Copy the 16-character password above</li>
            </ol>
          </details>
        </motion.div>
      )}

      {activeTab === 'account' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-6 max-w-2xl space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-teal-400 flex items-center justify-center text-2xl font-bold text-white shadow-[0_0_24px_rgba(124,77,255,0.3)]">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-display font-bold text-xl text-white">{user?.name}</p>
              <p className="text-sm text-white/40">{user?.email}</p>
              <p className="text-xs text-brand-400 mt-1">Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
            </div>
          </div>

          <div className="border-t border-white/[0.06] pt-5">
            <p className="text-sm font-semibold text-white/60 mb-3">Danger Zone</p>
            <div className="flex gap-3">
              <button className="btn-ghost text-red-400/60 hover:text-red-400 hover:bg-red-500/10 text-sm border border-red-500/20">
                Delete Account
              </button>
            </div>
            <p className="text-xs text-white/25 mt-2">This action is irreversible and will delete all your data.</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
