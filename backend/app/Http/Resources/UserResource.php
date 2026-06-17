<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'currency' => $this->currency,
            'xp' => $this->xp,
            'streak' => $this->streak,
            'longest_streak' => $this->longest_streak,
            'monthly_income_estimate' => $this->monthly_income_estimate,
            'savings_habit' => $this->savings_habit,
            'debt_status' => $this->debt_status,
            'risk_tolerance' => $this->risk_tolerance,
            'financial_goals_summary' => $this->financial_goals_summary,
            'achievements' => AchievementResource::collection($this->whenLoaded('achievements')),
            'created_at' => $this->created_at,
        ];
    }
}
