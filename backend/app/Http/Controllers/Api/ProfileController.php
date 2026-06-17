<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'currency' => 'sometimes|string|max:10',
            'monthly_income_estimate' => 'sometimes|numeric|min:0',
            'savings_habit' => 'sometimes|nullable|string|max:255',
            'debt_status' => 'sometimes|nullable|string|max:255',
            'risk_tolerance' => 'sometimes|in:low,medium,high',
            'financial_goals_summary' => 'sometimes|nullable|string|max:1000',
            'password' => 'sometimes|string|min:8|confirmed',
        ]);

        $user = $request->user();
        $user->update($validated);

        return response()->json([
            'user' => new UserResource($user->fresh()->load('achievements')),
            'message' => 'Profile updated successfully',
        ]);
    }
}
