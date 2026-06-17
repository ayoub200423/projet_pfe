import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, AlertTriangle, AlertCircle } from 'lucide-react';
import { budgetApi, expenseApi } from '../api/client';
import Modal from '../components/Modal';
import ProgressBar from '../components/ProgressBar';
import AppIcon from '../components/AppIcon';
import type { Budget, Category } from '../types';

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [form, setForm] = useState({ category_id: '', amount: '' });

  const fetchData = async () => {
    const [budRes, catRes] = await Promise.all([
      budgetApi.list({ month: new Date().getMonth() + 1, year: new Date().getFullYear() }),
      expenseApi.categories(),
    ]);
    setBudgets(budRes.data.data);
    setCategories(catRes.data.data);
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ category_id: categories[0]?.id?.toString() || '', amount: '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      category_id: parseInt(form.category_id),
      amount: parseFloat(form.amount),
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
    };
    if (editing) await budgetApi.update(editing.id, { amount: payload.amount });
    else await budgetApi.create(payload);
    setModalOpen(false);
    fetchData();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Delete this budget?')) {
      await budgetApi.delete(id);
      fetchData();
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Budgets</h2>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={18} /> Set Budget</button>
      </div>

      <p className="page-desc">Monthly budgets for {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</p>

      <div className="budget-grid">
        {budgets.map((b, i) => (
          <motion.div
            key={b.id}
            className={`budget-card ${b.status}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="budget-header">
              <span className="budget-icon" style={{ color: b.category?.color }}>
                <AppIcon name={b.category?.icon} slug={b.category?.slug} size={24} />
              </span>
              <div>
                <strong>{b.category?.name}</strong>
                <span>{b.spent} / {b.amount} MAD</span>
              </div>
              <div className="item-actions">
                <button className="btn-icon" onClick={() => { setEditing(b); setForm({ category_id: b.category_id.toString(), amount: b.amount.toString() }); setModalOpen(true); }}>
                  <Pencil size={16} />
                </button>
                <button className="btn-icon danger" onClick={() => handleDelete(b.id)}><Trash2 size={16} /></button>
              </div>
            </div>
            <ProgressBar percent={b.percent || 0} color={b.category?.color} />
            {b.status === 'warning' && <span className="budget-alert warning"><AlertTriangle size={14} /> Nearing budget limit</span>}
            {b.status === 'exceeded' && <span className="budget-alert exceeded"><AlertCircle size={14} /> Budget exceeded!</span>}
          </motion.div>
        ))}
      </div>

      {budgets.length === 0 && <p className="empty-state">No budgets set yet. Create one to start tracking!</p>}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Budget' : 'Set Budget'}>
        <form onSubmit={handleSubmit} className="modal-form">
          {!editing && (
            <div className="form-group">
              <label>Category</label>
              <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} required>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}
          <div className="form-group"><label>Monthly Limit (MAD)</label><input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></div>
          <button type="submit" className="btn btn-primary btn-full">Save Budget</button>
        </form>
      </Modal>
    </div>
  );
}
