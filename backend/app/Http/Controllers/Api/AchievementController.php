<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Achievement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AchievementController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $all = Achievement::all();
        $earned = $request->user()->achievements()->pluck('achievements.id')->toArray();

        $achievements = $all->map(function ($a) use ($earned, $request) {
            $userAchievement = $request->user()->achievements()->where('achievement_id', $a->id)->first();

            return [
                'id' => $a->id,
                'slug' => $a->slug,
                'name' => $a->name,
                'description' => $a->description,
                'icon' => $a->icon,
                'xp_reward' => $a->xp_reward,
                'earned' => in_array($a->id, $earned),
                'earned_at' => $userAchievement?->pivot?->earned_at,
            ];
        });

        return response()->json([
            'data' => $achievements,
            'xp' => $request->user()->xp,
            'streak' => $request->user()->streak,
        ]);
    }
}
