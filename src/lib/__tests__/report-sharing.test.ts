import {
    buildWhatsAppReportMessage,
    buildWhatsAppUrl,
    canShareFiles,
    formatCurrencyForShare,
    FinancialShareSummary,
} from '../report-sharing';

describe('report-sharing', () => {
    const summary: FinancialShareSummary = {
        netWorth: 150000,
        annualCashFlow: 35000,
        retirementGap: 500000,
        protectionGap: 250000,
        recommendedMonthlySavings: 1200,
    };

    describe('formatCurrencyForShare', () => {
        it('formats positive numbers with dollar sign', () => {
            expect(formatCurrencyForShare(1000)).toBe('$1,000');
            expect(formatCurrencyForShare(0)).toBe('$0');
        });

        it('formats negative numbers with leading minus', () => {
            expect(formatCurrencyForShare(-500)).toBe('-$500');
        });
    });

    describe('buildWhatsAppReportMessage', () => {
        it('builds message without filename or remarks', () => {
            const msg = buildWhatsAppReportMessage('John Doe', 'Kenji Lee', '', summary);
            expect(msg).toContain('Hi John Doe,');
            expect(msg).toContain('🏦 Net Worth: $150,000');
            expect(msg).toContain('🎯 Retirement Gap: $500,000');
            expect(msg).toContain('🛡️ Protection Gap: $250,000');
            expect(msg).toContain('— Kenji Lee');
            expect(msg).not.toContain('📎');
            expect(msg).not.toContain('📝 Remarks:');
        });

        it('includes remarks when provided', () => {
            const msg = buildWhatsAppReportMessage('John Doe', 'Kenji Lee', 'Follow up in Q3', summary);
            expect(msg).toContain('📝 Remarks: Follow up in Q3');
        });

        it('includes PDF attachment notice when filename is provided', () => {
            const msg = buildWhatsAppReportMessage('John Doe', 'Kenji Lee', '', summary, 'Report_John_Doe.pdf');
            expect(msg).toContain('📎 (PDF report has been downloaded to your device — please attach Report_John_Doe.pdf here to view the complete breakdown).');
        });
    });

    describe('buildWhatsAppUrl', () => {
        it('cleans phone number spaces and plus signs', () => {
            const url = buildWhatsAppUrl('+65 9123 4567', 'Hello world');
            expect(url).toBe('https://wa.me/6591234567?text=Hello%20world');
        });
    });

    describe('canShareFiles', () => {
        it('returns false if navigator is undefined or lacks share/canShare', () => {
            expect(canShareFiles(undefined)).toBe(false);
            expect(canShareFiles({})).toBe(false);
            expect(canShareFiles({ share: () => {} })).toBe(false);
        });

        it('returns false if no file is passed', () => {
            const mockNav = {
                share: () => Promise.resolve(),
                canShare: () => true,
            };
            expect(canShareFiles(mockNav, undefined)).toBe(false);
        });

        it('returns true if nav.canShare returns true for file', () => {
            const mockFile = {} as File;
            const mockNav = {
                share: () => Promise.resolve(),
                canShare: jest.fn().mockReturnValue(true),
            };
            expect(canShareFiles(mockNav, mockFile)).toBe(true);
            expect(mockNav.canShare).toHaveBeenCalledWith({ files: [mockFile] });
        });

        it('returns false if nav.canShare throws', () => {
            const mockFile = {} as File;
            const mockNav = {
                share: () => Promise.resolve(),
                canShare: () => {
                    throw new Error('Not supported');
                },
            };
            expect(canShareFiles(mockNav, mockFile)).toBe(false);
        });
    });
});
