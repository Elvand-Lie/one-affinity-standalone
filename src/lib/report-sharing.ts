/**
 * Helper functions for WhatsApp report sharing and Web Share API payload building.
 */

export interface FinancialShareSummary {
    netWorth: number;
    annualCashFlow: number;
    retirementGap: number;
    protectionGap: number;
    recommendedMonthlySavings: number;
}

export function formatCurrencyForShare(amount: number): string {
    const abs = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    return `${sign}$${abs.toLocaleString('en-SG', { maximumFractionDigits: 0 })}`;
}

/**
 * Builds the text message for WhatsApp report sharing.
 * When filename is provided (for fallback mode), includes an attachment instruction.
 */
export function buildWhatsAppReportMessage(
    clientName: string,
    consultantName: string,
    remarks: string,
    summary: FinancialShareSummary,
    filename?: string
): string {
    const cName = consultantName.trim() || 'One Affinity';
    const lines: string[] = [
        `Hi ${clientName},`,
        '',
        `Here is your Financial Report summary:`,
        '',
        `🏦 Net Worth: ${formatCurrencyForShare(summary.netWorth)}`,
        `💰 Annual Cash Flow: ${formatCurrencyForShare(summary.annualCashFlow)}`,
        `🎯 Retirement Gap: ${formatCurrencyForShare(summary.retirementGap)}`,
        `🛡️ Protection Gap: ${formatCurrencyForShare(summary.protectionGap)}`,
        `💡 Recommended Monthly Savings: ${formatCurrencyForShare(summary.recommendedMonthlySavings)}`,
    ];

    if (remarks.trim()) {
        lines.push('', `📝 Remarks: ${remarks.trim()}`);
    }

    lines.push('', `— ${cName}`);

    if (filename) {
        lines.push(
            '',
            `📎 (PDF report has been downloaded to your device — please attach ${filename} here to view the complete breakdown).`
        );
    }

    return lines.join('\n');
}

/**
 * Constructs a wa.me URL for the given phone number and text message.
 */
export function buildWhatsAppUrl(phone: string, text: string): string {
    const phoneClean = phone.replace(/\s/g, '').replace('+', '');
    return `https://wa.me/${phoneClean}?text=${encodeURIComponent(text)}`;
}

/**
 * Validates whether Web Share API file sharing is supported in the current environment.
 */
export function canShareFiles(nav?: { share?: unknown; canShare?: (data?: { files?: unknown[] }) => boolean }, file?: File): boolean {
    if (!nav || typeof nav.share !== 'function' || typeof nav.canShare !== 'function') {
        return false;
    }
    if (!file) return false;
    try {
        return nav.canShare({ files: [file] });
    } catch {
        return false;
    }
}
