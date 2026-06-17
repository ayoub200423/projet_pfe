<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\IncomeResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IncomeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = $request->user()->incomes()->with('category')->latest('date');

        if ($request->has('month') && $request->has('year')) {
            $query->whereMonth('date', $request->month)->whereYear('date', $request->year);
        }

        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        $incomes = $query->get();

        $summary = [
            'monthly' => $request->user()->incomes()
                ->whereMonth('date', now()->month)
                ->whereYear('date', now()->year)
                ->sum('amount'),
            'yearly' => $request->user()->incomes()
                ->whereYear('date', now()->year)
                ->sum('amount'),
            'total' => $request->user()->incomes()->sum('amount'),
        ];

        return response()->json([
            'data' => IncomeResource::collection($incomes),
            'summary' => $summary,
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

        $income = $request->user()->incomes()->create($validated);
        $income->load('category');

        return response()->json([
            'data' => new IncomeResource($income),
            'message' => 'Income added successfully',
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $income = $request->user()->incomes()->findOrFail($id);

        $validated = $request->validate([
            'category_id' => 'sometimes|exists:categories,id',
            'amount' => 'sometimes|numeric|min:0.01',
            'title' => 'sometimes|string|max:255',
            'notes' => 'nullable|string',
            'date' => 'sometimes|date',
        ]);

        $income->update($validated);
        $income->load('category');

        return response()->json([
            'data' => new IncomeResource($income),
            'message' => 'Income updated successfully',
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $income = $request->user()->incomes()->findOrFail($id);
        $income->delete();

        return response()->json(['message' => 'Income deleted successfully']);
    }

    public function categories(): JsonResponse
    {
        $categories = Category::where('type', 'income')->get();

        return response()->json(['data' => CategoryResource::collection($categories)]);
    }
}
