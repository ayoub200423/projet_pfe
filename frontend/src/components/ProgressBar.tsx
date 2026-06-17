import { motion } from 'framer-motion';

interface ProgressBarProps {
  percent: number;
  color?: string;
  height?: number;
  showLabel?: boolean;
  animated?: boolean;
}

export default function ProgressBar({
  percent,
  color = '#58CC02',
  height = 12,
  showLabel = true,
  animated = true,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percent));
  const barColor = clamped >= 100 ? '#FF4B4B' : clamped >= 80 ? '#FF9600' : color;

  return (
    <div className="progress-bar-wrap">
      <div className="progress-bar-track" style={{ height }}>
        <motion.div
          className="progress-bar-fill"
          style={{ backgroundColor: barColor, height }}
          initial={animated ? { width: 0 } : { width: `${clamped}%` }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      {showLabel && <span className="progress-label">{clamped.toFixed(0)}%</span>}
    </div>
  );
}
