<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\InsightsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(private InsightsService $insightsService) {}

    public function index(Request $request): JsonResponse
    {
        return response()->json($this->insightsService->getDashboardInsights($request->user()));
    }
}
