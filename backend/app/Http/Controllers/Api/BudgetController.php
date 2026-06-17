<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\BudgetResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BudgetController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $month = $request->get('month', now()->month);
        $year = $request->get('year', now()->year);

        $budgets = $request->user()->budgets()
            ->with('category')
            ->where('month', $month)
            ->where('year', $year)
            ->get()
            ->map(function ($budget) use ($request, $month, $year) {
                $spent = $request->user()->expenses()
                    ->where('category_id', $budget->category_id)
                    ->whereMonth('date', $month)
                    ->whereYear('date', $year)
                    ->sum('amount');

                $percent = $budget->amount > 0 ? round(($spent / $budget->amount) * 100, 1) : 0;
                $budget->spent = round($spent, 2);
                $budget->percent = $percent;
                $budget->status = $percent >= 100 ? 'exceeded' : ($percent >= 80 ? 'warning' : 'ok');

                return $budget;
            });

        return response()->json(['data' => BudgetResource::collection($budgets)]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'amount' => 'required|numeric|min:1',
            'month' => 'required|integer|min:1|max:12',
            'year' => 'required|integer|min:2020',
        ]);

        $budget = $request->user()->budgets()->updateOrCreate(
            [
                'category_id' => $validated['category_id'],
                'month' => $validated['month'],
                'year' => $validated['year'],
            ],
            ['amount' => $validated['amount']]
        );

        $budget->load('category');

        return response()->json([
            'data' => new BudgetResource($budget),
            'message' => 'Budget saved successfully',
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $budget = $request->user()->budgets()->findOrFail($id);

        $validated = $request->validate([
            'amount' => 'required|numeric|min:1',
        ]);

        $budget->update($validated);
        $budget->load('category');

        return response()->json([
            'data' => new BudgetResource($budget),
            'message' => 'Budget updated successfully',
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $budget = $request->user()->budgets()->findOrFail($id);
        $budget->delete();

        return response()->json(['message' => 'Budget deleted successfully']);
    }
}
