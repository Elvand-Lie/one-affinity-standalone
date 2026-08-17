import { createHmac, timingSafeEqual } from 'node:crypto';

export interface OtpRecord {
    email: string;
    codeHash: string;
    timestamp: number;
}

export function getOtpSecret(): string | null {
    return process.env.OTP_SIGNING_SECRET?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || null;
}

function safeEqual(left: string, right: string): boolean {
    const leftBuffer = Buffer.from(left, 'base64url');
    const rightBuffer = Buffer.from(right, 'base64url');
    return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function createOtpHash(email: string, code: string, secret: string): string {
    return createHmac('sha256', secret).update(`${email}\0${code}`).digest('base64url');
}

export function createOtpToken(record: OtpRecord, secret: string): string {
    const payload = Buffer.from(JSON.stringify(record)).toString('base64url');
    const signature = createHmac('sha256', secret).update(payload).digest('base64url');
    return `${payload}.${signature}`;
}

export function readOtpToken(token: string, secret: string): OtpRecord | null {
    const [payload, signature, extra] = token.split('.');
    if (!payload || !signature || extra) return null;

    const expected = createHmac('sha256', secret).update(payload).digest('base64url');
    if (!safeEqual(signature, expected)) return null;

    try {
        const record = JSON.parse(Buffer.from(payload, 'base64url').toString()) as Partial<OtpRecord>;
        if (
            typeof record.email !== 'string' ||
            typeof record.codeHash !== 'string' ||
            !/^[A-Za-z0-9_-]{43}$/.test(record.codeHash) ||
            typeof record.timestamp !== 'number' ||
            !Number.isFinite(record.timestamp)
        ) return null;
        return record as OtpRecord;
    } catch {
        return null;
    }
}

export function otpMatches(record: OtpRecord, code: string, secret: string): boolean {
    return safeEqual(record.codeHash, createOtpHash(record.email, code, secret));
}
