<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BudgetResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'amount' => $this->amount,
            'month' => $this->month,
            'year' => $this->year,
            'spent' => $this->when(isset($this->spent), $this->spent),
            'percent' => $this->when(isset($this->percent), $this->percent),
            'status' => $this->when(isset($this->status), $this->status),
            'category' => new CategoryResource($this->whenLoaded('category')),
            'category_id' => $this->category_id,
        ];
    }
}
