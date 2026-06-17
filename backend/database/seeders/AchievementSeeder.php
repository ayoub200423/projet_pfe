<?php

namespace Database\Seeders;

use App\Models\Achievement;
use Illuminate\Database\Seeder;

class AchievementSeeder extends Seeder
{
    public function run(): void
    {
        $achievements = [
            ['slug' => 'first_expense', 'name' => 'First Step', 'description' => 'Log your first expense', 'icon' => '🌱', 'xp_reward' => 25, 'criteria_type' => 'expenses_logged', 'criteria_value' => 1],
            ['slug' => 'expense_tracker', 'name' => 'Expense Tracker', 'description' => 'Log 10 expenses', 'icon' => '📝', 'xp_reward' => 50, 'criteria_type' => 'expenses_logged', 'criteria_value' => 10],
            ['slug' => 'streak_3', 'name' => 'On Fire', 'description' => '3-day logging streak', 'icon' => '🔥', 'xp_reward' => 30, 'criteria_type' => 'streak', 'criteria_value' => 3],
            ['slug' => 'streak_7', 'name' => 'Week Warrior', 'description' => '7-day logging streak', 'icon' => '⚡', 'xp_reward' => 75, 'criteria_type' => 'streak', 'criteria_value' => 7],
            ['slug' => 'goal_setter', 'name' => 'Dream Big', 'description' => 'Create your first financial goal', 'icon' => '🎯', 'xp_reward' => 40, 'criteria_type' => 'goals_created', 'criteria_value' => 1],
            ['slug' => 'xp_100', 'name' => 'Rising Star', 'description' => 'Earn 100 XP', 'icon' => '⭐', 'xp_reward' => 20, 'criteria_type' => 'xp', 'criteria_value' => 100],
            ['slug' => 'xp_500', 'name' => 'Finance Pro', 'description' => 'Earn 500 XP', 'icon' => '🏆', 'xp_reward' => 100, 'criteria_type' => 'xp', 'criteria_value' => 500],
        ];

        foreach ($achievements as $a) {
            Achievement::firstOrCreate(['slug' => $a['slug']], $a);
        }
    }
}
