import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, BookOpen, Check } from 'lucide-react';
import { insightsApi } from '../api/client';
import AppIcon from '../components/AppIcon';

interface InvestmentData {
  available_balance: number;
  risk_tolerance: string;
  recommendations: { title: string; description: string; risk: string; icon: string }[];
  tips: string[];
  disclaimer: string;
}

export default function InvestmentsPage() {
  const [data, setData] = useState<InvestmentData | null>(null);

  useEffect(() => {
    insightsApi.investments().then((res) => setData(res.data));
  }, []);

  if (!data) return <div className="loading">Loading...</div>;

  const riskColors: Record<string, string> = { low: '#58CC02', medium: '#FF9600', high: '#FF4B4B' };

  return (
    <div className="page">
      <div className="page-header"><h2>Investment Education</h2></div>

      <div className="disclaimer-banner">
        <AlertTriangle size={16} /> {data.disclaimer}
      </div>

      <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <p>Available balance: <strong>{data.available_balance} MAD</strong> · Risk tolerance: <strong>{data.risk_tolerance}</strong></p>
      </motion.div>

      <div className="investment-grid">
        {data.recommendations.map((rec, i) => (
          <motion.div
            key={i}
            className="investment-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <span className="inv-icon">
              <AppIcon name={rec.icon} size={32} />
            </span>
            <h3>{rec.title}</h3>
            <p>{rec.description}</p>
            <span className="risk-badge" style={{ background: riskColors[rec.risk] + '20', color: riskColors[rec.risk] }}>
              {rec.risk} risk
            </span>
          </motion.div>
        ))}
      </div>

      <div className="tips-section">
        <h3 className="section-title-icon"><BookOpen size={20} /> Beginner Tips</h3>
        <ul className="tips-list">
          {data.tips.map((tip, i) => (
            <motion.li key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + i * 0.1 }}>
              <Check size={16} className="tip-check" />
              <span>{tip}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}
