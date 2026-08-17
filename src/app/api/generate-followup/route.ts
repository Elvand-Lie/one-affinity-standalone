import { NextRequest, NextResponse } from 'next/server';
import { AIError, executeAICompletion } from '@/lib/ai-provider';
import { rateLimit, rateLimitUnavailable, tooManyRequests } from '@/lib/rate-limit';
import { createClient } from '@/lib/supabase/server';

const FIELDS = [
    'netWorth',
    'totalAssets',
    'totalLiabilities',
    'annualIncome',
    'annualExpenses',
    'netCashFlow',
    'protectionGap',
    'retirementGap',
    'recommendedMonthlySavings',
] as const;

const TONES = ['FRIENDLY CHECK-IN', 'ACTION-ORIENTED', 'VALUE REMINDER'] as const;

type FollowUp = { tone: typeof TONES[number]; message: string };

function parseMessages(text: string): FollowUp[] | null {
    try {
        // Try parsing JSON directly
        let jsonStr = text.trim();
        // Handle potential markdown code fence wrapping ```json ... ```
        if (jsonStr.startsWith('```')) {
            jsonStr = jsonStr.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
        }
        const value = JSON.parse(jsonStr) as { messages?: unknown };
        if (!Array.isArray(value.messages) || value.messages.length !== TONES.length) return null;
        if (!value.messages.every((item, index) =>
            item
            && typeof item === 'object'
            && 'tone' in item
            && item.tone === TONES[index]
            && 'message' in item
            && typeof item.message === 'string'
            && item.message.trim().length > 0
            && item.message.length <= 800
        )) return null;
        return value.messages as FollowUp[];
    } catch {
        return null;
    }
}

export async function POST(request: NextRequest) {
    let user;
    try {
        const supabase = await createClient();
        ({ data: { user } } = await supabase.auth.getUser());
    } catch {
        return NextResponse.json({ error: 'Authentication service is unavailable.' }, { status: 503 });
    }
    if (!user) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

    const rl = await rateLimit(request, { key: `generate-followup:${user.id}`, limit: 5, windowMs: 60_000 });
    if (!rl) return rateLimitUnavailable();
    if (!rl.ok) return tooManyRequests(rl.retryAfter);

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const input = (body ?? {}) as Record<string, unknown>;
    if (!FIELDS.every((field) => typeof input[field] === 'number' && Number.isFinite(input[field]) && Math.abs(input[field]) <= 1_000_000_000_000)) {
        return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const financialContext = Object.fromEntries(FIELDS.map((field) => [field, input[field]]));
    const system = `Generate exactly three short follow-up messages for a financial consultant. Use only the supplied app-calculated values. Do not recalculate, infer missing facts, recommend products, or add new financial advice. Do not request or include names, phone numbers, NRIC, or other personal data. Return valid JSON only in this exact shape and tone order: {"messages":[{"tone":"FRIENDLY CHECK-IN","message":"..."},{"tone":"ACTION-ORIENTED","message":"..."},{"tone":"VALUE REMINDER","message":"..."}]}`;

    try {
        const result = await executeAICompletion({
            system,
            messages: [{ role: 'user', content: JSON.stringify(financialContext) }],
            maxTokens: 700,
            temperature: 0.7,
            jsonMode: true,
        });

        const messages = parseMessages(result.content);
        if (!messages) {
            console.warn('[Follow-Up] Model returned unparsable JSON:', result.content);
            throw new AIError(502);
        }
        return NextResponse.json({ messages });
    } catch (error) {
        const failure = error instanceof AIError ? error : new AIError(502);
        return NextResponse.json({ error: failure.message }, { status: failure.status });
    }
}
