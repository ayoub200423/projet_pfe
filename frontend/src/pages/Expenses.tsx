import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Filter } from 'lucide-react';
import { expenseApi } from '../api/client';
import Modal from '../components/Modal';
import AppIcon from '../components/AppIcon';
import type { Expense, Category } from '../types';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [summary, setSummary] = useState({ monthly: 0, yearly: 0 });
  const [filterCategory, setFilterCategory] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [form, setForm] = useState({ title: '', amount: '', category_id: '', date: new Date().toISOString().split('T')[0], notes: '' });

  const fetchData = async () => {
    const params: Record<string, unknown> = {};
    if (filterCategory) params.category_id = filterCategory;
    const [expRes, catRes] = await Promise.all([expenseApi.list(params), expenseApi.categories()]);
    setExpenses(expRes.data.data);
    setSummary(expRes.data.summary);
    setCategories(catRes.data.data);
  };

  useEffect(() => { fetchData(); }, [filterCategory]);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', amount: '', category_id: categories[0]?.id?.toString() || '', date: new Date().toISOString().split('T')[0], notes: '' });
    setModalOpen(true);
  };

  const openEdit = (exp: Expense) => {
    setEditing(exp);
    setForm({ title: exp.title, amount: exp.amount.toString(), category_id: exp.category_id.toString(), date: exp.date, notes: exp.notes || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, amount: parseFloat(form.amount), category_id: parseInt(form.category_id) };
    if (editing) await expenseApi.update(editing.id, payload);
    else await expenseApi.create(payload);
    setModalOpen(false);
    fetchData();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Delete this expense?')) {
      await expenseApi.delete(id);
      fetchData();
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Expenses</h2>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={18} /> Add Expense</button>
      </div>

      <div className="filter-bar">
        <Filter size={16} />
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <div className="summary-chip">Month: <strong>{summary.monthly} MAD</strong></div>
      </div>

      <div className="item-list">
        <AnimatePresence>
          {expenses.map((exp) => (
            <motion.div
              key={exp.id}
              className="list-item expense-item"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20, height: 0 }}
              layout
            >
              <div className="item-icon" style={{ background: exp.category?.color + '20', color: exp.category?.color }}>
                <AppIcon name={exp.category?.icon} slug={exp.category?.slug} size={22} />
              </div>
              <div className="item-info">
                <strong>{exp.title}</strong>
                <span>{exp.category?.name} · {exp.date}</span>
              </div>
              <div className="item-amount red">-{exp.amount} MAD</div>
              <div className="item-actions">
                <button className="btn-icon" onClick={() => openEdit(exp)}><Pencil size={16} /></button>
                <button className="btn-icon danger" onClick={() => handleDelete(exp.id)}><Trash2 size={16} /></button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Expense' : 'Add Expense'}>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group"><label>Title</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
          <div className="form-group"><label>Amount (MAD)</label><input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></div>
          <div className="form-group">
            <label>Category</label>
            <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} required>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Date</label><input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></div>
          <button type="submit" className="btn btn-primary btn-full">{editing ? 'Update' : 'Add'} Expense</button>
        </form>
      </Modal>
    </div>
  );
}
