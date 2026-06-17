import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Coins, Trophy, Star } from 'lucide-react';
import { insightsApi, achievementApi } from '../api/client';
import AppIcon from '../components/AppIcon';
import type { Achievement } from '../types';

interface SavingsData {
  total_monthly_expenses: number;
  suggestions: { category: string; current_spending: number; suggestion: string; potential_saving: number }[];
  potential_monthly_savings: number;
}

export default function InsightsPage() {
  const [savings, setSavings] = useState<SavingsData | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [xp, setXp] = useState(0);

  useEffect(() => {
    insightsApi.savings().then((res) => setSavings(res.data));
    achievementApi.list().then((res) => { setAchievements(res.data.data); setXp(res.data.xp); });
  }, []);

  if (!savings) return <div className="loading">Loading insights...</div>;

  return (
    <div className="page">
      <div className="page-header"><h2>Savings Insights</h2></div>

      <motion.div className="card highlight-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h3 className="section-title-icon"><Coins size={20} /> Potential Monthly Savings</h3>
        <p className="big-number">{savings.potential_monthly_savings} MAD</p>
        <p className="text-muted">Based on your current spending patterns</p>
      </motion.div>

      <div className="suggestions-list">
        {savings.suggestions.map((s, i) => (
          <motion.div
            key={i}
            className="suggestion-card"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="suggestion-header">
              <strong>{s.category}</strong>
              <span className="saving-badge">Save ~{s.potential_saving} MAD</span>
            </div>
            <p>{s.suggestion}</p>
            <span className="text-muted">Current: {s.current_spending} MAD/month</span>
          </motion.div>
        ))}
      </div>

      <div className="achievements-section">
        <h3 className="section-title-icon"><Trophy size={20} /> Achievements <span className="xp-badge"><Star size={14} /> {xp} XP</span></h3>
        <div className="achievements-grid">
          {achievements.map((a, i) => (
            <motion.div
              key={a.id}
              className={`achievement-card ${a.earned ? 'earned' : 'locked'}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={a.earned ? { scale: 1.05 } : {}}
            >
              <span className="achievement-icon">
                <AppIcon name={a.icon} slug={a.slug} size={28} />
              </span>
              <strong>{a.name}</strong>
              <p>{a.description}</p>
              <span className="xp-reward">+{a.xp_reward} XP</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
