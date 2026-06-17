import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { profileApi } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user } = useAuth();
  const [password, setPassword] = useState({ password: '', password_confirmation: '' });
  const [currency, setCurrency] = useState(user?.currency || 'MAD');
  const [saved, setSaved] = useState('');

  const saveCurrency = async () => {
    await profileApi.update({ currency });
    setSaved('currency');
    setTimeout(() => setSaved(''), 2000);
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.password !== password.password_confirmation) return;
    await profileApi.update(password);
    setPassword({ password: '', password_confirmation: '' });
    setSaved('password');
    setTimeout(() => setSaved(''), 2000);
  };

  return (
    <div className="page">
      <div className="page-header"><h2>Settings</h2></div>

      <motion.div className="card settings-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h3>Currency</h3>
        <div className="form-group">
          <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
            <option value="MAD">MAD (Moroccan Dirham)</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>
        </div>
        <button className="btn btn-primary" onClick={saveCurrency}>
          {saved === 'currency' ? <><Check size={16} /> Saved</> : 'Save Currency'}
        </button>
      </motion.div>

      <motion.div className="card settings-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <h3>Change Password</h3>
        <form onSubmit={savePassword}>
          <div className="form-group"><label>New Password</label><input type="password" value={password.password} onChange={(e) => setPassword({ ...password, password: e.target.value })} minLength={8} required /></div>
          <div className="form-group"><label>Confirm Password</label><input type="password" value={password.password_confirmation} onChange={(e) => setPassword({ ...password, password_confirmation: e.target.value })} required /></div>
          <button type="submit" className="btn btn-primary">
            {saved === 'password' ? <><Check size={16} /> Updated</> : 'Update Password'}
          </button>
        </form>
      </motion.div>

      <motion.div className="card settings-card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <h3>About FinWise</h3>
        <p className="text-muted">Version 1.0.0 — Personal finance management with gamification and AI guidance.</p>
        <p className="text-muted disclaimer-text">This app provides educational content only. It does not constitute professional financial advice.</p>
      </motion.div>
    </div>
  );
}
