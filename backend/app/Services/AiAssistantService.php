<?php

namespace App\Services;

use App\Models\AiConversation;
use App\Models\AiMessage;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AiAssistantService
{
    public function chat(User $user, string $message, ?int $conversationId = null): array
    {
        $conversation = $conversationId
            ? $user->aiConversations()->findOrFail($conversationId)
            : $user->aiConversations()->create(['title' => 'Financial Chat']);

        AiMessage::create([
            'ai_conversation_id' => $conversation->id,
            'role' => 'user',
            'content' => $message,
        ]);

        $context = $this->buildUserContext($user);
        $response = $this->generateResponse($user, $message, $context, $conversation);

        AiMessage::create([
            'ai_conversation_id' => $conversation->id,
            'role' => 'assistant',
            'content' => $response['content'],
            'metadata' => $response['metadata'] ?? null,
        ]);

        return [
            'conversation_id' => $conversation->id,
            'message' => $response['content'],
            'disclaimer' => 'This assistant provides educational guidance only, not professional financial advice.',
        ];
    }

    public function getConversations(User $user): array
    {
        return $user->aiConversations()
            ->with(['messages' => fn ($q) => $q->latest()->limit(1)])
            ->latest()
            ->get()
            ->toArray();
    }

    public function getMessages(User $user, int $conversationId): array
    {
        $conversation = $user->aiConversations()->findOrFail($conversationId);

        return $conversation->messages()->orderBy('created_at')->get()->toArray();
    }

    protected function buildUserContext(User $user): string
    {
        $insights = app(InsightsService::class)->getDashboardInsights($user);
        $savings = app(InsightsService::class)->getSavingsInsights($user);

        return json_encode([
            'monthly_income' => $insights['total_income'],
            'monthly_expenses' => $insights['total_expenses'],
            'balance' => $insights['balance'],
            'risk_tolerance' => $user->risk_tolerance,
            'savings_habit' => $user->savings_habit,
            'debt_status' => $user->debt_status,
            'goals' => $user->financial_goals_summary,
            'potential_savings' => $savings['potential_monthly_savings'],
            'top_categories' => collect($insights['expenses_by_category'])->pluck('category')->take(3),
        ]);
    }

    protected function generateResponse(User $user, string $message, string $context, AiConversation $conversation): array
    {
        $apiKey = config('services.openai.key');

        if ($apiKey) {
            try {
                $history = $conversation->messages()
                    ->orderBy('created_at')
                    ->take(10)
                    ->get()
                    ->map(fn ($m) => ['role' => $m->role, 'content' => $m->content])
                    ->toArray();

                $response = Http::withToken($apiKey)
                    ->timeout(30)
                    ->post('https://api.openai.com/v1/chat/completions', [
                        'model' => config('services.openai.model', 'gpt-4o-mini'),
                        'messages' => array_merge(
                            [[
                                'role' => 'system',
                                'content' => $this->systemPrompt($context),
                            ]],
                            $history,
                            [['role' => 'user', 'content' => $message]]
                        ),
                        'max_tokens' => 800,
                        'temperature' => 0.7,
                    ]);

                if ($response->successful()) {
                    return [
                        'content' => $response->json('choices.0.message.content'),
                        'metadata' => ['source' => 'openai'],
                    ];
                }
            } catch (\Exception $e) {
                Log::warning('OpenAI API failed: '.$e->getMessage());
            }
        }

        return [
            'content' => $this->fallbackResponse($user, $message),
            'metadata' => ['source' => 'fallback'],
        ];
    }

    protected function systemPrompt(string $context): string
    {
        return <<<PROMPT
You are FinWise, a friendly personal finance assistant (Duolingo-style tone).
Use simple, encouraging language. No complex jargon.
User financial context: {$context}

Provide:
- Personalized savings suggestions
- Spending improvement tips
- Beginner-friendly investment ideas
- Clear, actionable steps

Always remind users this is educational guidance, not professional financial advice.
Keep responses structured with short paragraphs or bullet points.
PROMPT;
    }

    protected function fallbackResponse(User $user, string $message): string
    {
        $insights = app(InsightsService::class)->getDashboardInsights($user);
        $savings = app(InsightsService::class)->getSavingsInsights($user);
        $lower = strtolower($message);

        if (str_contains($lower, 'save') || str_contains($lower, 'saving')) {
            $amount = $savings['potential_monthly_savings'];
            return "💚 Great question about saving!\n\n".
                "Based on your spending, you could potentially save about {$amount} MAD per month.\n\n".
                "**Quick wins:**\n".
                "• Review your top spending categories\n".
                "• Set a monthly budget for Food & Entertainment\n".
                "• Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings\n\n".
                "Your current balance this month is {$insights['balance']} MAD. Even saving 10% of your income is a great start! 🎯";
        }

        if (str_contains($lower, 'invest') || str_contains($lower, 'investment')) {
            $risk = $user->risk_tolerance ?? 'low';
            return "📈 Let's talk investing (beginner-friendly)!\n\n".
                "With your **{$risk}** risk tolerance, I'd suggest:\n\n".
                "1. **Emergency fund first** — 3-6 months of expenses in savings\n".
                "2. **Low-risk options** — Savings accounts, fixed deposits\n".
                "3. **Medium-risk** — Index funds when you're ready for long-term growth\n\n".
                "⚠️ This is educational content only, not professional financial advice.";
        }

        if (str_contains($lower, 'debt')) {
            return "💪 Managing debt is a big step toward financial freedom!\n\n".
                "**Action plan:**\n".
                "• List all debts with interest rates\n".
                "• Pay minimums on all, extra on highest-rate debt\n".
                "• Avoid new debt while paying down existing\n".
                "• Celebrate small wins — every payment counts!\n\n".
                "Would you like tips on building a debt payoff plan?";
        }

        if (str_contains($lower, 'budget')) {
            return "📊 Budgeting made simple!\n\n".
                "Your expenses this month: **{$insights['total_expenses']} MAD**\n".
                "Your income this month: **{$insights['total_income']} MAD**\n\n".
                "**Tips:**\n".
                "• Set category budgets in the Budgets page\n".
                "• Track daily — your {$user->streak}-day streak helps!\n".
                "• Review weekly and adjust\n\n".
                "Small consistent steps beat perfect plans! 🌱";
        }

        return "👋 Hi! I'm your FinWise assistant!\n\n".
            "I can help you with:\n".
            "• **Saving tips** — where to cut spending\n".
            "• **Budgeting** — staying on track\n".
            "• **Investing basics** — beginner-friendly ideas\n".
            "• **Debt strategies** — payoff plans\n\n".
            "Your snapshot: Income {$insights['total_income']} MAD | Expenses {$insights['total_expenses']} MAD | Balance {$insights['balance']} MAD\n\n".
            "What would you like to explore? 💬\n\n".
            "⚠️ Educational guidance only — not professional financial advice.";
    }
}
