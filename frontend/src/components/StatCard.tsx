import { motion } from 'framer-motion';
import type { LucideIcon } from "lucide-react";
import CountUp from './CountUp';

interface StatCardProps {
  title: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon: LucideIcon;
  color: string;
  delay?: number;
}

export default function StatCard({ title, value, prefix = '', suffix = '', icon: Icon, color, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      className="stat-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -4, boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
    >
      <div className="stat-icon" style={{ backgroundColor: `${color}20`, color }}>
        <Icon size={24} />
      </div>
      <div>
        <p className="stat-title">{title}</p>
        <p className="stat-value" style={{ color }}>
          <CountUp value={value} prefix={prefix} suffix={suffix} decimals={0} />
        </p>
      </div>
    </motion.div>
  );
}
