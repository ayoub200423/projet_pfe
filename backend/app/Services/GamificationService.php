<?php

namespace App\Services;

use App\Models\Achievement;
use App\Models\Expense;
use App\Models\Notification;
use App\Models\User;
use Carbon\Carbon;

class GamificationService
{
    public function recordActivity(User $user): void
    {
        $today = Carbon::today();
        $lastActivity = $user->last_activity_date;

        if ($lastActivity && $lastActivity->isSameDay($today)) {
            return;
        }

        if ($lastActivity && $lastActivity->isSameDay($today->copy()->subDay())) {
            $user->streak += 1;
        } else {
            $user->streak = 1;
        }

        $user->longest_streak = max($user->longest_streak, $user->streak);
        $user->last_activity_date = $today;
        $user->xp += 10;
        $user->save();

        $this->checkAchievements($user);
    }

    public function awardXp(User $user, int $xp, string $reason): void
    {
        $user->increment('xp', $xp);
        $this->checkAchievements($user);
    }

    public function checkAchievements(User $user): void
    {
        $achievements = Achievement::all();

        foreach ($achievements as $achievement) {
            if ($user->achievements()->where('achievement_id', $achievement->id)->exists()) {
                continue;
            }

            $earned = match ($achievement->criteria_type) {
                'streak' => $user->streak >= $achievement->criteria_value,
                'xp' => $user->xp >= $achievement->criteria_value,
                'expenses_logged' => $user->expenses()->count() >= $achievement->criteria_value,
                'goals_created' => $user->goals()->count() >= $achievement->criteria_value,
                default => false,
            };

            if ($earned) {
                $user->achievements()->attach($achievement->id, ['earned_at' => now()]);
                $user->increment('xp', $achievement->xp_reward);

                Notification::create([
                    'user_id' => $user->id,
                    'type' => 'achievement',
                    'title' => 'Achievement Unlocked!',
                    'message' => "You earned \"{$achievement->name}\" (+{$achievement->xp_reward} XP)",
                    'data' => ['achievement_id' => $achievement->id],
                ]);
            }
        }
    }

    public function onExpenseLogged(User $user, Expense $expense): void
    {
        $this->recordActivity($user);
        $this->awardXp($user, 5, 'expense_logged');
        $this->checkBudgetAlerts($user, $expense);
    }

    protected function checkBudgetAlerts(User $user, Expense $expense): void
    {
        $month = $expense->date->month;
        $year = $expense->date->year;

        $budget = $user->budgets()
            ->where('category_id', $expense->category_id)
            ->where('month', $month)
            ->where('year', $year)
            ->first();

        if (! $budget) {
            return;
        }

        $spent = $user->expenses()
            ->where('category_id', $expense->category_id)
            ->whereMonth('date', $month)
            ->whereYear('date', $year)
            ->sum('amount');

        $percent = ($spent / $budget->amount) * 100;

        if ($percent >= 100) {
            Notification::create([
                'user_id' => $user->id,
                'type' => 'budget_exceeded',
                'title' => 'Budget Exceeded',
                'message' => "You've exceeded your {$expense->category->name} budget for this month.",
                'data' => ['category_id' => $expense->category_id, 'percent' => round($percent)],
            ]);
        } elseif ($percent >= 80) {
            Notification::create([
                'user_id' => $user->id,
                'type' => 'budget_warning',
                'title' => 'Budget Warning',
                'message' => "You're at ".round($percent)."% of your {$expense->category->name} budget.",
                'data' => ['category_id' => $expense->category_id, 'percent' => round($percent)],
            ]);
        }
    }
}
