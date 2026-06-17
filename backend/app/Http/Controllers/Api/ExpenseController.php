<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\ExpenseResource;
use App\Models\Category;
use App\Services\GamificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExpenseController extends Controller
{
    public function __construct(private GamificationService $gamificationService) {}

    public function index(Request $request): JsonResponse
    {
        $query = $request->user()->expenses()->with('category')->latest('date');

        if ($request->has('month') && $request->has('year')) {
            $query->whereMonth('date', $request->month)->whereYear('date', $request->year);
        }

        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->has('from_date')) {
            $query->where('date', '>=', $request->from_date);
        }

        if ($request->has('to_date')) {
            $query->where('date', '<=', $request->to_date);
        }

        $expenses = $query->get();

        return response()->json([
            'data' => ExpenseResource::collection($expenses),
            'summary' => [
                'monthly' => $request->user()->expenses()
                    ->whereMonth('date', now()->month)
                    ->whereYear('date', now()->year)
                    ->sum('amount'),
                'yearly' => $request->user()->expenses()
                    ->whereYear('date', now()->year)
                    ->sum('amount'),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'amount' => 'required|numeric|min:0.01',
            'title' => 'required|string|max:255',
            'notes' => 'nullable|string',
            'date' => 'required|date',
        ]);

        $expense = $request->user()->expenses()->create($validated);
        $expense->load('category');

        $this->gamificationService->onExpenseLogged($request->user(), $expense);

        return response()->json([
            'data' => new ExpenseResource($expense),
            'message' => 'Expense added successfully',
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $expense = $request->user()->expenses()->findOrFail($id);

        $validated = $request->validate([
            'category_id' => 'sometimes|exists:categories,id',
            'amount' => 'sometimes|numeric|min:0.01',
            'title' => 'sometimes|string|max:255',
            'notes' => 'nullable|string',
            'date' => 'sometimes|date',
        ]);

        $expense->update($validated);
        $expense->load('category');

        return response()->json([
            'data' => new ExpenseResource($expense),
            'message' => 'Expense updated successfully',
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $expense = $request->user()->expenses()->findOrFail($id);
        $expense->delete();

        return response()->json(['message' => 'Expense deleted successfully']);
    }

    public function categories(): JsonResponse
    {
        $categories = Category::where('type', 'expense')->get();

        return response()->json(['data' => CategoryResource::collection($categories)]);
    }
}
