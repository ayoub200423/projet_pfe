import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { incomeApi } from '../api/client';
import Modal from '../components/Modal';
import AppIcon from '../components/AppIcon';
import type { Income, Category } from '../types';

export default function IncomePage() {
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [summary, setSummary] = useState({ monthly: 0, yearly: 0, total: 0 });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Income | null>(null);
  const [form, setForm] = useState({ title: '', amount: '', category_id: '', date: new Date().toISOString().split('T')[0], notes: '' });

  const fetchData = async () => {
    const [incRes, catRes] = await Promise.all([incomeApi.list(), incomeApi.categories()]);
    setIncomes(incRes.data.data);
    setSummary(incRes.data.summary);
    setCategories(catRes.data.data);
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', amount: '', category_id: categories[0]?.id?.toString() || '', date: new Date().toISOString().split('T')[0], notes: '' });
    setModalOpen(true);
  };

  const openEdit = (inc: Income) => {
    setEditing(inc);
    setForm({ title: inc.title, amount: inc.amount.toString(), category_id: inc.category_id.toString(), date: inc.date, notes: inc.notes || '' });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, amount: parseFloat(form.amount), category_id: parseInt(form.category_id) };
    if (editing) await incomeApi.update(editing.id, payload);
    else await incomeApi.create(payload);
    setModalOpen(false);
    fetchData();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Delete this income entry?')) {
      await incomeApi.delete(id);
      fetchData();
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Income</h2>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={18} /> Add Income</button>
      </div>

      <div className="summary-row">
        <div className="summary-chip">This month: <strong>{summary.monthly} MAD</strong></div>
        <div className="summary-chip">This year: <strong>{summary.yearly} MAD</strong></div>
        <div className="summary-chip">All time: <strong>{summary.total} MAD</strong></div>
      </div>

      <div className="item-list">
        <AnimatePresence>
          {incomes.map((inc) => (
            <motion.div
              key={inc.id}
              className="list-item income-item"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              layout
            >
              <div className="item-icon" style={{ background: inc.category?.color + '20', color: inc.category?.color }}>
                <AppIcon name={inc.category?.icon} slug={inc.category?.slug} size={22} />
              </div>
              <div className="item-info">
                <strong>{inc.title}</strong>
                <span>{inc.category?.name} · {inc.date}</span>
              </div>
              <div className="item-amount green">+{inc.amount} MAD</div>
              <div className="item-actions">
                <button className="btn-icon" onClick={() => openEdit(inc)}><Pencil size={16} /></button>
                <button className="btn-icon danger" onClick={() => handleDelete(inc.id)}><Trash2 size={16} /></button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Income' : 'Add Income'}>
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
          <div className="form-group"><label>Notes</label><textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <button type="submit" className="btn btn-primary btn-full">{editing ? 'Update' : 'Add'} Income</button>
        </form>
      </Modal>
    </div>
  );
}
