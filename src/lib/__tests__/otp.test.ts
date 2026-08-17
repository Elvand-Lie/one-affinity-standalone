import { createOtpHash, createOtpToken, otpMatches, readOtpToken } from '../otp';

describe('OTP token', () => {
    const secret = 'test-secret';
    const record = {
        email: 'advisor@example.com',
        codeHash: createOtpHash('advisor@example.com', '123456', secret),
        timestamp: 1_700_000_000_000,
    };

    it('round-trips signed records, hides the code, and rejects tampering', () => {
        const token = createOtpToken(record, secret);
        const replacement = token.endsWith('a') ? 'b' : 'a';

        expect(readOtpToken(token, secret)).toEqual(record);
        expect(Buffer.from(token.split('.')[0], 'base64url').toString()).not.toContain('123456');
        expect(otpMatches(record, '123456', secret)).toBe(true);
        expect(otpMatches(record, '654321', secret)).toBe(false);
        expect(readOtpToken(token.slice(0, -1) + replacement, secret)).toBeNull();
        expect(readOtpToken(token, 'wrong-secret')).toBeNull();
    });
});
