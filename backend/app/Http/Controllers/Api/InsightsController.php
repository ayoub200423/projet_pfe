<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\InsightsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InsightsController extends Controller
{
    public function __construct(private InsightsService $insightsService) {}

    public function savings(Request $request): JsonResponse
    {
        return response()->json($this->insightsService->getSavingsInsights($request->user()));
    }

    public function investments(Request $request): JsonResponse
    {
        return response()->json($this->insightsService->getInvestmentSuggestions($request->user()));
    }
}
