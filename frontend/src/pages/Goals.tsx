import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Target, CheckCircle2 } from 'lucide-react';
import { goalApi } from '../api/client';
import Modal from '../components/Modal';
import ProgressBar from '../components/ProgressBar';
import type { Goal } from '../types';

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [form, setForm] = useState({ title: '', target_amount: '', current_amount: '0', target_date: '' });

  const fetchData = async () => {
    const { data } = await goalApi.list();
    setGoals(data.data);
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', target_amount: '', current_amount: '0', target_date: '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      target_amount: parseFloat(form.target_amount),
      current_amount: parseFloat(form.current_amount),
      target_date: form.target_date || null,
    };
    if (editing) await goalApi.update(editing.id, payload);
    else await goalApi.create(payload);
    setModalOpen(false);
    fetchData();
  };

  const addProgress = async (goal: Goal, amount: number) => {
    await goalApi.update(goal.id, { current_amount: goal.current_amount + amount });
    fetchData();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Delete this goal?')) {
      await goalApi.delete(id);
      fetchData();
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Financial Goals</h2>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={18} /> New Goal</button>
      </div>

      <div className="goals-grid">
        {goals.map((g, i) => (
          <motion.div
            key={g.id}
            className={`goal-card ${g.status}`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -4 }}
          >
            <div className="goal-header">
              <h3 className="goal-title"><Target size={18} /> {g.title}</h3>
              <div className="item-actions">
                <button className="btn-icon" onClick={() => { setEditing(g); setForm({ title: g.title, target_amount: g.target_amount.toString(), current_amount: g.current_amount.toString(), target_date: g.target_date || '' }); setModalOpen(true); }}>
                  <Pencil size={16} />
                </button>
                <button className="btn-icon danger" onClick={() => handleDelete(g.id)}><Trash2 size={16} /></button>
              </div>
            </div>
            <p className="goal-amounts">{g.current_amount} / {g.target_amount} MAD</p>
            <ProgressBar percent={g.progress_percent} color="#58CC02" height={16} />
            {g.status === 'completed' ? (
              <span className="goal-badge completed"><CheckCircle2 size={16} /> Completed!</span>
            ) : (
              <p className="goal-eta">~{g.estimated_months} months to reach goal</p>
            )}
            {g.status === 'active' && (
              <button className="btn btn-ghost btn-sm" onClick={() => addProgress(g, 500)}>+ Add 500 MAD</button>
            )}
          </motion.div>
        ))}
      </div>

      {goals.length === 0 && <p className="empty-state">Set your first goal — like saving 10,000 MAD!</p>}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Goal' : 'New Goal'}>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group"><label>Goal Title</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Save 10,000 MAD" required /></div>
          <div className="form-group"><label>Target Amount (MAD)</label><input type="number" value={form.target_amount} onChange={(e) => setForm({ ...form, target_amount: e.target.value })} required /></div>
          <div className="form-group"><label>Current Amount (MAD)</label><input type="number" value={form.current_amount} onChange={(e) => setForm({ ...form, current_amount: e.target.value })} /></div>
          <div className="form-group"><label>Target Date</label><input type="date" value={form.target_date} onChange={(e) => setForm({ ...form, target_date: e.target.value })} /></div>
          <button type="submit" className="btn btn-primary btn-full">{editing ? 'Update' : 'Create'} Goal</button>
        </form>
      </Modal>
    </div>
  );
}
