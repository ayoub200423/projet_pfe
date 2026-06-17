import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Wallet, Flame, Sparkles, Star, Lightbulb } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { dashboardApi } from '../api/client';
import StatCard from '../components/StatCard';
import type { DashboardData } from '../types';

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.get().then((res) => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (!data) return <div className="loading">Failed to load data</div>;

  const pieData = data.expenses_by_category.map((c) => ({
    name: c.category,
    value: c.total,
    color: c.color,
  }));

  return (
    <div className="dashboard">
      <div className="page-header">
        <h2>Dashboard</h2>
        <Link to="/ai-assistant" className="btn btn-primary btn-sm">
          <Sparkles size={16} /> Ask AI
        </Link>
      </div>

      <div className="streak-banner">
        <Flame size={20} />
        <span>{data.gamification.streak}-day streak</span>
        <span className="divider">·</span>
        <span><Star size={16} /> {data.gamification.xp} XP</span>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Income" value={data.total_income} suffix=" MAD" icon={TrendingUp} color="#58CC02" delay={0} />
        <StatCard title="Total Expenses" value={data.total_expenses} suffix=" MAD" icon={TrendingDown} color="#FF4B4B" delay={0.1} />
        <StatCard title="Balance" value={data.balance} suffix=" MAD" icon={Wallet} color="#1CB0F6" delay={0.2} />
      </div>

      <div className="charts-grid">
        <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <h3>Expenses by Category</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={3}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v: number) => `${v} MAD`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="empty-chart">No expenses this month yet</p>
          )}
          <div className="pie-legend">
            {pieData.map((d) => (
              <span key={d.name}><span className="dot" style={{ background: d.color }} />{d.name}</span>
            ))}
          </div>
        </motion.div>

        <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <h3>Monthly Trend</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.monthly_trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="income" stroke="#58CC02" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="expenses" stroke="#FF4B4B" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <motion.div className="card insights-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <h3 className="section-title-icon"><Lightbulb size={18} /> Quick Insights</h3>
        <ul className="insights-list">
          {data.quick_insights.map((insight, i) => (
            <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + i * 0.1 }}>
              {insight}
            </motion.li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
}
