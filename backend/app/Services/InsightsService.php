<?php

namespace App\Services;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class InsightsService
{
    public function getDashboardInsights(User $user): array
    {
        $now = Carbon::now();
        $startOfMonth = $now->copy()->startOfMonth();
        $endOfMonth = $now->copy()->endOfMonth();

        $totalIncome = $user->incomes()
            ->whereBetween('date', [$startOfMonth, $endOfMonth])
            ->sum('amount');

        $totalExpenses = $user->expenses()
            ->whereBetween('date', [$startOfMonth, $endOfMonth])
            ->sum('amount');

        $balance = $totalIncome - $totalExpenses;

        $expensesByCategory = $user->expenses()
            ->with('category')
            ->whereBetween('date', [$startOfMonth, $endOfMonth])
            ->get()
            ->groupBy('category_id')
            ->map(fn ($items) => [
                'category' => $items->first()->category->name,
                'color' => $items->first()->category->color,
                'total' => round($items->sum('amount'), 2),
            ])
            ->values();

        $monthlyTrend = $this->getMonthlyTrend($user, 6);

        $quickInsights = $this->generateQuickInsights($user);

        return [
            'total_income' => round($totalIncome, 2),
            'total_expenses' => round($totalExpenses, 2),
            'balance' => round($balance, 2),
            'expenses_by_category' => $expensesByCategory,
            'monthly_trend' => $monthlyTrend,
            'quick_insights' => $quickInsights,
            'gamification' => [
                'xp' => $user->xp,
                'streak' => $user->streak,
                'longest_streak' => $user->longest_streak,
            ],
        ];
    }

    public function getSavingsInsights(User $user): array
    {
        $now = Carbon::now();
        $startOfMonth = $now->copy()->startOfMonth();
        $endOfMonth = $now->copy()->endOfMonth();

        $expenses = $user->expenses()
            ->with('category')
            ->whereBetween('date', [$startOfMonth, $endOfMonth])
            ->get();

        $byCategory = $expenses->groupBy('category_id')->map(function ($items) {
            return [
                'category' => $items->first()->category->name,
                'total' => $items->sum('amount'),
                'count' => $items->count(),
            ];
        })->sortByDesc('total')->values();

        $suggestions = [];
        $potentialSavings = 0;

        foreach ($byCategory as $cat) {
            if ($cat['total'] > 500) {
                $saving = round($cat['total'] * 0.15, 2);
                $potentialSavings += $saving;
                $suggestions[] = [
                    'category' => $cat['category'],
                    'current_spending' => round($cat['total'], 2),
                    'suggestion' => "Try reducing {$cat['category']} spending by 15% — cook at home or find cheaper alternatives.",
                    'potential_saving' => $saving,
                ];
            }
        }

        if (empty($suggestions)) {
            $suggestions[] = [
                'category' => 'General',
                'current_spending' => round($expenses->sum('amount'), 2),
                'suggestion' => 'Great job! Track every expense for a full month to find more savings opportunities.',
                'potential_saving' => 0,
            ];
        }

        return [
            'total_monthly_expenses' => round($expenses->sum('amount'), 2),
            'suggestions' => $suggestions,
            'potential_monthly_savings' => round($potentialSavings, 2),
        ];
    }

    public function getInvestmentSuggestions(User $user): array
    {
        $balance = $this->getDashboardInsights($user)['balance'];
        $risk = $user->risk_tolerance ?? 'low';

        $lowRisk = [
            [
                'title' => 'High-Yield Savings Account',
                'description' => 'Park your emergency fund in a savings account. Low risk, easy access.',
                'risk' => 'low',
                'icon' => '🏦',
            ],
            [
                'title' => 'Fixed-Term Deposits',
                'description' => 'Lock savings for 3-12 months for slightly higher returns.',
                'risk' => 'low',
                'icon' => '🔒',
            ],
        ];

        $mediumRisk = [
            [
                'title' => 'Index Funds / ETFs',
                'description' => 'Diversified funds that track the market. Good for long-term growth.',
                'risk' => 'medium',
                'icon' => '📈',
            ],
            [
                'title' => 'Government Bonds',
                'description' => 'Stable returns backed by government. Lower volatility than stocks.',
                'risk' => 'medium',
                'icon' => '📜',
            ],
        ];

        $highRisk = [
            [
                'title' => 'Individual Stocks',
                'description' => 'Higher potential returns but more volatility. Start small and diversify.',
                'risk' => 'high',
                'icon' => '💹',
            ],
        ];

        $recommendations = $lowRisk;
        if (in_array($risk, ['medium', 'high']) && $balance > 1000) {
            $recommendations = array_merge($recommendations, $mediumRisk);
        }
        if ($risk === 'high' && $balance > 5000) {
            $recommendations = array_merge($recommendations, $highRisk);
        }

        return [
            'available_balance' => $balance,
            'risk_tolerance' => $risk,
            'recommendations' => $recommendations,
            'tips' => [
                'Start with an emergency fund (3-6 months of expenses).',
                'Only invest money you won\'t need for at least 1 year.',
                'Diversify — don\'t put all your money in one place.',
                'This is educational content, not professional financial advice.',
            ],
            'disclaimer' => 'This information is for educational purposes only and does not constitute professional financial advice. Consult a licensed financial advisor before making investment decisions.',
        ];
    }

    protected function getMonthlyTrend(User $user, int $months): Collection
    {
        $trend = collect();

        for ($i = $months - 1; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $start = $date->copy()->startOfMonth();
            $end = $date->copy()->endOfMonth();

            $income = $user->incomes()->whereBetween('date', [$start, $end])->sum('amount');
            $expenses = $user->expenses()->whereBetween('date', [$start, $end])->sum('amount');

            $trend->push([
                'month' => $date->format('M Y'),
                'income' => round($income, 2),
                'expenses' => round($expenses, 2),
                'balance' => round($income - $expenses, 2),
            ]);
        }

        return $trend;
    }

    protected function generateQuickInsights(User $user): array
    {
        $insights = [];
        $now = Carbon::now();

        $thisWeek = $user->expenses()
            ->whereBetween('date', [$now->copy()->startOfWeek(), $now->copy()->endOfWeek()])
            ->sum('amount');

        $lastWeek = $user->expenses()
            ->whereBetween('date', [
                $now->copy()->subWeek()->startOfWeek(),
                $now->copy()->subWeek()->endOfWeek(),
            ])
            ->sum('amount');

        if ($lastWeek > 0) {
            $change = round((($thisWeek - $lastWeek) / $lastWeek) * 100);
            if ($change > 5) {
                $insights[] = "You spent {$change}% more this week compared to last week.";
            } elseif ($change < -5) {
                $insights[] = "Nice! You spent ".abs($change)."% less this week.";
            }
        }

        if ($user->streak >= 3) {
            $insights[] = "🔥 {$user->streak}-day streak! Keep logging to earn more XP.";
        }

        $topCategory = $user->expenses()
            ->with('category')
            ->whereMonth('date', $now->month)
            ->whereYear('date', $now->year)
            ->get()
            ->groupBy('category_id')
            ->map(fn ($items) => $items->sum('amount'))
            ->sortDesc()
            ->keys()
            ->first();

        if ($topCategory) {
            $cat = $user->expenses()->with('category')->where('category_id', $topCategory)->first()?->category;
            if ($cat) {
                $insights[] = "Your top spending category this month is {$cat->name}.";
            }
        }

        if (empty($insights)) {
            $insights[] = 'Start tracking your expenses to unlock personalized insights!';
        }

        return $insights;
    }
}
