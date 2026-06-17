<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AchievementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'description' => $this->description,
            'icon' => $this->icon,
            'xp_reward' => $this->xp_reward,
            'earned_at' => $this->whenPivotLoaded('user_achievements', fn () => $this->pivot->earned_at),
        ];
    }
}
