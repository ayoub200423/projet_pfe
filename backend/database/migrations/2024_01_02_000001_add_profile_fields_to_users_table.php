<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('currency', 10)->default('MAD');
            $table->unsignedInteger('xp')->default(0);
            $table->unsignedInteger('streak')->default(0);
            $table->unsignedInteger('longest_streak')->default(0);
            $table->date('last_activity_date')->nullable();
            $table->decimal('monthly_income_estimate', 12, 2)->nullable();
            $table->string('savings_habit')->nullable();
            $table->string('debt_status')->nullable();
            $table->string('risk_tolerance')->default('low');
            $table->text('financial_goals_summary')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'currency', 'xp', 'streak', 'longest_streak', 'last_activity_date',
                'monthly_income_estimate', 'savings_habit', 'debt_status',
                'risk_tolerance', 'financial_goals_summary',
            ]);
        });
    }
};
