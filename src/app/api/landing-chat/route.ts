import { NextRequest, NextResponse } from 'next/server';
import { AIError, executeAICompletion, isChatMessages } from '@/lib/ai-provider';
import { rateLimit, rateLimitUnavailable, tooManyRequests } from '@/lib/rate-limit';

const SYSTEM_PROMPT = `You are the public One Affinity recruitment assistant.
Answer briefly and helpfully. Do not provide financial advice or invent company policies, compensation, eligibility, timelines, or regulatory claims. If the answer depends on company-specific information not supplied in the conversation, direct the visitor to the One Affinity recruitment team.`;

export async function POST(request: NextRequest) {
    const rl = await rateLimit(request, { key: 'landing-chat', limit: 10, windowMs: 60_000 });
    if (!rl) return rateLimitUnavailable();
    if (!rl.ok) return tooManyRequests(rl.retryAfter);

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const { message, history } = (body ?? {}) as { message?: unknown; history?: unknown };
    const chatHistory = history ?? [];
    if (typeof message !== 'string' || !message.trim() || message.length > 500 || !isChatMessages(chatHistory, 12, 1_000)) {
        return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    try {
        const result = await executeAICompletion({
            system: SYSTEM_PROMPT,
            messages: [...chatHistory, { role: 'user', content: message.trim() }],
            maxTokens: 400,
            temperature: 0.7,
        });
        return NextResponse.json({ reply: result.content });
    } catch (error) {
        const failure = error instanceof AIError ? error : new AIError(502);
        return NextResponse.json({ error: failure.message }, { status: failure.status });
    }
}
