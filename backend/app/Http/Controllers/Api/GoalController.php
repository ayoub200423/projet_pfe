<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\GoalResource;
use App\Models\Notification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GoalController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $goals = $request->user()->goals()->latest()->get()->map(function ($goal) {
            $remaining = max(0, $goal->target_amount - $goal->current_amount);
            $monthlySavings = 500;
            $goal->estimated_months = $remaining > 0 ? ceil($remaining / $monthlySavings) : 0;

            return $goal;
        });

        return response()->json(['data' => GoalResource::collection($goals)]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'target_amount' => 'required|numeric|min:1',
            'current_amount' => 'sometimes|numeric|min:0',
            'target_date' => 'nullable|date',
        ]);

        $goal = $request->user()->goals()->create($validated);

        app(\App\Services\GamificationService::class)->checkAchievements($request->user());

        return response()->json([
            'data' => new GoalResource($goal),
            'message' => 'Goal created successfully',
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $goal = $request->user()->goals()->findOrFail($id);
        $previousAmount = $goal->current_amount;

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'target_amount' => 'sometimes|numeric|min:1',
            'current_amount' => 'sometimes|numeric|min:0',
            'target_date' => 'nullable|date',
            'status' => 'sometimes|in:active,completed,paused',
        ]);

        $goal->update($validated);

        if (isset($validated['current_amount']) && $goal->current_amount >= $goal->target_amount) {
            $goal->update(['status' => 'completed']);
            Notification::create([
                'user_id' => $request->user()->id,
                'type' => 'goal_completed',
                'title' => 'Goal Achieved! 🎉',
                'message' => "Congratulations! You reached your goal: {$goal->title}",
                'data' => ['goal_id' => $goal->id],
            ]);
        } elseif (isset($validated['current_amount']) && $validated['current_amount'] > $previousAmount) {
            $percent = $goal->progress_percent;
            if (in_array($percent, [25, 50, 75])) {
                Notification::create([
                    'user_id' => $request->user()->id,
                    'type' => 'goal_progress',
                    'title' => 'Goal Milestone!',
                    'message' => "You're {$percent}% of the way to \"{$goal->title}\"!",
                    'data' => ['goal_id' => $goal->id, 'percent' => $percent],
                ]);
            }
        }

        return response()->json([
            'data' => new GoalResource($goal->fresh()),
            'message' => 'Goal updated successfully',
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $goal = $request->user()->goals()->findOrFail($id);
        $goal->delete();

        return response()->json(['message' => 'Goal deleted successfully']);
    }
}
