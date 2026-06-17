import { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Star, Award, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../api/client';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    monthly_income_estimate: user?.monthly_income_estimate?.toString() || '',
    savings_habit: user?.savings_habit || '',
    debt_status: user?.debt_status || '',
    risk_tolerance: user?.risk_tolerance || 'low',
    financial_goals_summary: user?.financial_goals_summary || '',
  });
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await profileApi.update({
      ...form,
      monthly_income_estimate: form.monthly_income_estimate ? parseFloat(form.monthly_income_estimate) : null,
    });
    await refreshUser();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="page">
      <div className="page-header"><h2>Profile</h2></div>

      <motion.div className="profile-stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="profile-avatar">{user?.name?.charAt(0)}</div>
        <div>
          <h3>{user?.name}</h3>
          <p>{user?.email}</p>
          <div className="profile-badges">
            <span><Flame size={14} /> {user?.streak} day streak</span>
            <span><Star size={14} /> {user?.xp} XP</span>
            <span><Award size={14} /> {user?.longest_streak} best streak</span>
          </div>
        </div>
      </motion.div>

      <form onSubmit={handleSubmit} className="card profile-form">
        <h3>Financial Profile</h3>
        <p className="text-muted">This helps the AI assistant give better advice</p>

        <div className="form-group"><label>Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div className="form-group"><label>Monthly Income Estimate (MAD)</label><input type="number" value={form.monthly_income_estimate} onChange={(e) => setForm({ ...form, monthly_income_estimate: e.target.value })} /></div>
        <div className="form-group">
          <label>Savings Habit</label>
          <select value={form.savings_habit} onChange={(e) => setForm({ ...form, savings_habit: e.target.value })}>
            <option value="">Select...</option>
            <option value="none">I don't save regularly</option>
            <option value="moderate">I save sometimes</option>
            <option value="consistent">I save consistently</option>
          </select>
        </div>
        <div className="form-group">
          <label>Debt Status</label>
          <select value={form.debt_status} onChange={(e) => setForm({ ...form, debt_status: e.target.value })}>
            <option value="">Select...</option>
            <option value="none">No debt</option>
            <option value="small_loan">Small loan</option>
            <option value="significant">Significant debt</option>
          </select>
        </div>
        <div className="form-group">
          <label>Risk Tolerance</label>
          <select value={form.risk_tolerance} onChange={(e) => setForm({ ...form, risk_tolerance: e.target.value })}>
            <option value="low">Low — prefer safety</option>
            <option value="medium">Medium — balanced growth</option>
            <option value="high">High — willing to take risks</option>
          </select>
        </div>
        <div className="form-group"><label>Financial Goals</label><textarea value={form.financial_goals_summary} onChange={(e) => setForm({ ...form, financial_goals_summary: e.target.value })} rows={3} /></div>

        <button type="submit" className="btn btn-primary">
          {saved ? <><Check size={16} /> Saved!</> : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
