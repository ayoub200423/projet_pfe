<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GoalResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'target_amount' => $this->target_amount,
            'current_amount' => $this->current_amount,
            'target_date' => $this->target_date?->format('Y-m-d'),
            'status' => $this->status,
            'progress_percent' => $this->progress_percent,
            'estimated_months' => $this->when(isset($this->estimated_months), $this->estimated_months),
        ];
    }
}
