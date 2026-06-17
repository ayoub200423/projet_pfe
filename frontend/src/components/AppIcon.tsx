import {
  Award,
  BarChart3,
  Briefcase,
  Building2,
  Bus,
  Clapperboard,
  FileText,
  Flame,
  Home,
  Laptop,
  Lock,
  Package,
  ScrollText,
  Sprout,
  Star,
  Target,
  TrendingUp,
  Trophy,
  UtensilsCrossed,
  Wallet,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const SLUG_ICONS: Record<string, LucideIcon> = {
  salary: Briefcase,
  freelance: Laptop,
  'other-income': Wallet,
  food: UtensilsCrossed,
  transport: Bus,
  rent: Home,
  entertainment: Clapperboard,
  others: Package,
  first_expense: Sprout,
  expense_tracker: FileText,
  streak_3: Flame,
  streak_7: Zap,
  goal_setter: Target,
  xp_100: Star,
  xp_500: Trophy,
};

const EMOJI_ICONS: Record<string, LucideIcon> = {
  '💼': Briefcase,
  '💻': Laptop,
  '💰': Wallet,
  '🍔': UtensilsCrossed,
  '🚌': Bus,
  '🏠': Home,
  '🎬': Clapperboard,
  '📦': Package,
  '🌱': Sprout,
  '📝': FileText,
  '🔥': Flame,
  '⚡': Zap,
  '🎯': Target,
  '⭐': Star,
  '🏆': Trophy,
  '🏦': Building2,
  '🔒': Lock,
  '📈': TrendingUp,
  '📜': ScrollText,
  '💹': BarChart3,
  '🏅': Award,
};

interface AppIconProps {
  name?: string | null;
  slug?: string | null;
  size?: number;
  className?: string;
  color?: string;
  strokeWidth?: number;
}

export function resolveIcon(name?: string | null, slug?: string | null): LucideIcon {
  if (slug && SLUG_ICONS[slug]) return SLUG_ICONS[slug];
  if (name && SLUG_ICONS[name]) return SLUG_ICONS[name];
  if (name && EMOJI_ICONS[name]) return EMOJI_ICONS[name];
  return Wallet;
}

export default function AppIcon({
  name,
  slug,
  size = 20,
  className = '',
  color,
  strokeWidth = 1.75,
}: AppIconProps) {
  const Icon = resolveIcon(name, slug);
  return <Icon size={size} className={className} color={color} strokeWidth={strokeWidth} />;
}
