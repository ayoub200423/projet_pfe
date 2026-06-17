<?php

namespace Database\Seeders;

use App\Models\Achievement;
use App\Models\Budget;
use App\Models\Category;
use App\Models\Expense;
use App\Models\Goal;
use App\Models\Income;
use App\Models\Notification;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            CategorySeeder::class,
            AchievementSeeder::class,
        ]);

        if (User::where('email', 'demo@finwise.app')->exists()) {
            return;
        }

        $user = User::factory()->create([
            'name' => 'Demo User',
            'email' => 'demo@finwise.app',
            'password' => 'password',
            'currency' => 'MAD',
            'xp' => 120,
            'streak' => 5,
            'longest_streak' => 12,
            'last_activity_date' => Carbon::today(),
            'monthly_income_estimate' => 12000,
            'savings_habit' => 'moderate',
            'debt_status' => 'small_loan',
            'risk_tolerance' => 'medium',
            'financial_goals_summary' => 'Save 10,000 MAD emergency fund and start investing',
        ]);

        $salary = Category::where('slug', 'salary')->first();
        $freelance = Category::where('slug', 'freelance')->first();
        $food = Category::where('slug', 'food')->first();
        $transport = Category::where('slug', 'transport')->first();
        $rent = Category::where('slug', 'rent')->first();
        $entertainment = Category::where('slug', 'entertainment')->first();
        $others = Category::where('slug', 'others')->first();

        // Incomes for last 6 months
        for ($i = 5; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i)->startOfMonth()->addDays(4);
            Income::create([
                'user_id' => $user->id,
                'category_id' => $salary->id,
                'amount' => 10000,
                'title' => 'Monthly Salary',
                'date' => $date,
            ]);

            if ($i % 2 === 0) {
                Income::create([
                    'user_id' => $user->id,
                    'category_id' => $freelance->id,
                    'amount' => 1500,
                    'title' => 'Freelance Project',
                    'date' => $date->copy()->addDays(10),
                ]);
            }
        }

        // Expenses for current month
        $expenseData = [
            [$rent->id, 3500, 'Monthly Rent', 1],
            [$food->id, 450, 'Groceries', 3],
            [$food->id, 120, 'Restaurant', 8],
            [$food->id, 380, 'Groceries', 12],
            [$transport->id, 200, 'Bus Pass', 1],
            [$transport->id, 85, 'Taxi', 15],
            [$entertainment->id, 150, 'Cinema', 10],
            [$entertainment->id, 200, 'Streaming', 5],
            [$others->id, 300, 'Phone Bill', 2],
            [$others->id, 175, 'Clothing', 18],
        ];

        foreach ($expenseData as [$catId, $amount, $title, $day]) {
            Expense::create([
                'user_id' => $user->id,
                'category_id' => $catId,
                'amount' => $amount,
                'title' => $title,
                'date' => Carbon::now()->startOfMonth()->addDays($day - 1),
            ]);
        }

        // Budgets
        $budgets = [
            [$food->id, 1500],
            [$transport->id, 500],
            [$rent->id, 3500],
            [$entertainment->id, 400],
            [$others->id, 600],
        ];

        foreach ($budgets as [$catId, $amount]) {
            Budget::create([
                'user_id' => $user->id,
                'category_id' => $catId,
                'amount' => $amount,
                'month' => now()->month,
                'year' => now()->year,
            ]);
        }

        // Goals
        Goal::create([
            'user_id' => $user->id,
            'title' => 'Emergency Fund',
            'target_amount' => 10000,
            'current_amount' => 3500,
            'target_date' => Carbon::now()->addMonths(8),
        ]);

        Goal::create([
            'user_id' => $user->id,
            'title' => 'New Laptop',
            'target_amount' => 8000,
            'current_amount' => 2000,
            'target_date' => Carbon::now()->addMonths(6),
        ]);

        // Notifications
        Notification::create([
            'user_id' => $user->id,
            'type' => 'budget_warning',
            'title' => 'Budget Warning',
            'message' => "You're at 85% of your Food budget.",
            'data' => ['category' => 'Food'],
        ]);

        Notification::create([
            'user_id' => $user->id,
            'type' => 'goal_progress',
            'title' => 'Goal Milestone!',
            'message' => "You're 35% of the way to \"Emergency Fund\"!",
            'data' => ['goal_id' => 1],
        ]);

        // Award first achievement
        $firstExpense = Achievement::where('slug', 'first_expense')->first();
        if ($firstExpense) {
            $user->achievements()->attach($firstExpense->id, ['earned_at' => now()]);
        }
    }
}
