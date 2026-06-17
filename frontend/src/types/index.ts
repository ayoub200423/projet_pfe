export interface User {
  id: number;
  name: string;
  email: string;
  currency: string;
  xp: number;
  streak: number;
  longest_streak: number;
  monthly_income_estimate?: number;
  savings_habit?: string;
  debt_status?: string;
  risk_tolerance: 'low' | 'medium' | 'high';
  financial_goals_summary?: string;
  achievements?: Achievement[];
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  type: 'income' | 'expense';
  icon?: string;
  color: string;
}

export interface Income {
  id: number;
  amount: number;
  title: string;
  notes?: string;
  date: string;
  category_id: number;
  category?: Category;
}

export interface Expense {
  id: number;
  amount: number;
  title: string;
  notes?: string;
  date: string;
  category_id: number;
  category?: Category;
}

export interface Budget {
  id: number;
  amount: number;
  month: number;
  year: number;
  spent?: number;
  percent?: number;
  status?: 'ok' | 'warning' | 'exceeded';
  category_id: number;
  category?: Category;
}

export interface Goal {
  id: number;
  title: string;
  target_amount: number;
  current_amount: number;
  target_date?: string;
  status: 'active' | 'completed' | 'paused';
  progress_percent: number;
  estimated_months?: number;
}

export interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  is_read: boolean;
  created_at: string;
}

export interface Achievement {
  id: number;
  slug: string;
  name: string;
  description: string;
  icon: string;
  xp_reward: number;
  earned?: boolean;
  earned_at?: string;
}

export interface DashboardData {
  total_income: number;
  total_expenses: number;
  balance: number;
  expenses_by_category: { category: string; color: string; total: number }[];
  monthly_trend: { month: string; income: number; expenses: number; balance: number }[];
  quick_insights: string[];
  gamification: { xp: number; streak: number; longest_streak: number };
}

export interface ChatMessage {
  id?: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at?: string;
}
