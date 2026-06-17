<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AiAssistantService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AiController extends Controller
{
    public function __construct(private AiAssistantService $aiService) {}

    public function chat(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'message' => 'required|string|max:2000',
            'conversation_id' => 'nullable|integer|exists:ai_conversations,id',
        ]);

        $result = $this->aiService->chat(
            $request->user(),
            $validated['message'],
            $validated['conversation_id'] ?? null
        );

        return response()->json($result);
    }

    public function conversations(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->aiService->getConversations($request->user())]);
    }

    public function messages(Request $request, int $id): JsonResponse
    {
        return response()->json(['data' => $this->aiService->getMessages($request->user(), $id)]);
    }
}
