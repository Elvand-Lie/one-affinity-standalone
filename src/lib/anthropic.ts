export type AnthropicMessage = {
    role: 'user' | 'assistant';
    content: string;
};

export class AnthropicError extends Error {
    constructor(public status: 502 | 503) {
        super(status === 503 ? 'AI service is not configured.' : 'AI service is temporarily unavailable.');
    }
}

export function isChatMessages(value: unknown, max: number, maxLength = 2_000): value is AnthropicMessage[] {
    return Array.isArray(value)
        && value.length <= max
        && value.every((message) =>
            message
            && typeof message === 'object'
            && ('role' in message)
            && (message.role === 'user' || message.role === 'assistant')
            && ('content' in message)
            && typeof message.content === 'string'
            && message.content.trim().length > 0
            && message.content.length <= maxLength
        );
}

export async function generateText(system: string, messages: AnthropicMessage[], maxTokens: number): Promise<string> {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    const model = process.env.ANTHROPIC_MODEL;
    if (!apiKey || !model) throw new AnthropicError(503);

    let response: Response;
    try {
        response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
                'content-type': 'application/json',
            },
            body: JSON.stringify({ model, max_tokens: maxTokens, system, messages }),
            signal: AbortSignal.timeout(20_000),
        });
    } catch {
        throw new AnthropicError(502);
    }

    if (!response.ok) throw new AnthropicError(502);

    try {
        const data = await response.json() as { content?: Array<{ type?: string; text?: string }> };
        const text = data.content
            ?.filter((block) => block.type === 'text' && typeof block.text === 'string')
            .map((block) => block.text)
            .join('\n')
            .trim();
        if (!text) throw new Error();
        return text;
    } catch {
        throw new AnthropicError(502);
    }
}
