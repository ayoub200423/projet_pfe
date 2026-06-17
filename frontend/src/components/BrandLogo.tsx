import { Wallet } from 'lucide-react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export default function BrandLogo({ size = 22, className = '' }: BrandLogoProps) {
  return (
    <span className={`brand-logo ${className}`}>
      <Wallet size={size} strokeWidth={2.25} />
    </span>
  );
}
