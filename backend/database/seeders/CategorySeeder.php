<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $incomeCategories = [
            ['name' => 'Salary', 'slug' => 'salary', 'icon' => '💼', 'color' => '#58CC02'],
            ['name' => 'Freelance', 'slug' => 'freelance', 'icon' => '💻', 'color' => '#1CB0F6'],
            ['name' => 'Other', 'slug' => 'other-income', 'icon' => '💰', 'color' => '#FFC800'],
        ];

        $expenseCategories = [
            ['name' => 'Food', 'slug' => 'food', 'icon' => '🍔', 'color' => '#FF9600'],
            ['name' => 'Transport', 'slug' => 'transport', 'icon' => '🚌', 'color' => '#1CB0F6'],
            ['name' => 'Rent', 'slug' => 'rent', 'icon' => '🏠', 'color' => '#CE82FF'],
            ['name' => 'Entertainment', 'slug' => 'entertainment', 'icon' => '🎬', 'color' => '#FF4B4B'],
            ['name' => 'Others', 'slug' => 'others', 'icon' => '📦', 'color' => '#777777'],
        ];

        foreach ($incomeCategories as $cat) {
            Category::firstOrCreate(['slug' => $cat['slug']], array_merge($cat, ['type' => 'income', 'is_system' => true]));
        }

        foreach ($expenseCategories as $cat) {
            Category::firstOrCreate(['slug' => $cat['slug']], array_merge($cat, ['type' => 'expense', 'is_system' => true]));
        }
    }
}
