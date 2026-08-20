const AP_LOGO_ICON_BASE64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAIAAAADT/FBAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAB3RJTUUH6AgSEwsS3ErmyAAAAB1pVFh0Q29tbWVudAAAAAAAQ3JlYXRlZCB3aXRoIEdJTVBkLmhoAAASmElEQVR42u3de3hUZd3H8e/snJmTZM4kcyGQcAkBhBAhhFwJ4SZcq6Jtq7VaWy/V2mrr1aq12mqt1Vbrttq1Vmu12mrrvdbaWltd12qrq2vxgiJeEDGQm5CQQCD3yGQyZ+bM7h8ZBBFkksycmf38fn3e+3t++eU5Z847Z34z5z2/8ztgGYZhmB60rAMYhmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEYgmEF2a4sD/A7kPmA8AAAAASUVORK5CYII=';

import jsPDF from 'jspdf';
import { Client, FinancialSnapshot, NeedsAnalysis } from './mock-data';
import {
    calculateGaps,
    calculateNetWorth,
    calculateCashFlow,
    calculateRecommendedBudget,
    calculateRecommendedBudgetAtRates,
    calculateCPFRetirementStatus,
    totalAnnualIncome,
    totalAnnualExpenses,
    totalAssets as sumAssets,
    totalLiabilities as sumLiabilities,
    formatCurrency,
    getAge,
} from './calculations';

// ─── Color palette ──────────────────────────────────────────────────────────
const C = {
    primary: [30, 58, 138] as const,       // One Affinity Deep Navy
    primaryLight: [59, 130, 246] as const,  // Slate Blue Accent
    accent: [79, 70, 229] as const,        // Indigo Accent
    dark: [15, 23, 42] as const,          // Slate 900
    body: [51, 65, 85] as const,          // Slate 700
    muted: [100, 116, 139] as const,      // Slate 500
    light: [248, 250, 252] as const,      // Slate 50
    white: [255, 255, 255] as const,
    red: [220, 38, 38] as const,
    green: [22, 163, 74] as const,
    amber: [217, 119, 6] as const,
    orange: [234, 88, 12] as const,
    divider: [226, 232, 240] as const,
};
type RGB = readonly [number, number, number];

// ─── Helpers ────────────────────────────────────────────────────────────────
function truncateText(doc: jsPDF, text: string, maxWidth: number): string {
    if (doc.getTextWidth(text) <= maxWidth) return text;
    let truncated = text;
    while (truncated.length > 0 && doc.getTextWidth(truncated + '…') > maxWidth) {
        truncated = truncated.slice(0, -1);
    }
    return truncated + '…';
}

function font(doc: jsPDF, style: 'normal' | 'bold', size: number, color: RGB) {
    doc.setFont('helvetica', style);
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
}

function hr(doc: jsPDF, y: number, x1: number, x2: number) {
    doc.setDrawColor(C.divider[0], C.divider[1], C.divider[2]);
    doc.setLineWidth(0.3);
    doc.line(x1, y, x2, y);
}

function sectionHeader(doc: jsPDF, title: string, y: number, margin: number, pw: number): number {
    doc.setFillColor(C.primary[0], C.primary[1], C.primary[2]);
    doc.rect(margin, y, 3.5, 9, 'F');
    font(doc, 'bold', 11, C.primary);
    doc.text(title.toUpperCase(), margin + 7, y + 7);
    hr(doc, y + 11, margin, pw - margin);
    return y + 16;
}

function tRow(doc: jsPDF, cells: string[], xs: number[], y: number, isHeader: boolean, isHighlight: boolean, x0: number, x1: number): number {
    const w = x1 - x0;
    if (isHeader) {
        doc.setFillColor(C.primary[0], C.primary[1], C.primary[2]);
        doc.rect(x0, y - 4, w, 8, 'F');
        font(doc, 'bold', 8.5, C.white);
    } else if (isHighlight) {
        doc.setFillColor(241, 245, 249);
        doc.rect(x0, y - 4, w, 8, 'F');
        font(doc, 'bold', 8.5, C.dark);
    } else {
        font(doc, 'normal', 8.5, C.body);
    }
    cells.forEach((c, i) => {
        const align = (i === cells.length - 1 && cells.length > 2) || (i === 1 && cells.length === 2) ? 'right' as const : 'left' as const;
        if (align === 'right') {
            doc.text(c, xs[i], y + 1.5, { align: 'right' });
        } else {
            doc.text(c, xs[i], y + 1.5);
        }
    });
    return y + 8;
}

function drawDonut(
    doc: jsPDF,
    cx: number,
    cy: number,
    outerR: number,
    innerR: number,
    segments: { pct: number; color: RGB; label: string; value: string }[]
) {
    const baseColor = segments[0]?.color || C.amber;
    doc.setFillColor(baseColor[0], baseColor[1], baseColor[2]);
    doc.circle(cx, cy, outerR, 'F');

    if (segments.length > 1 && segments[1].pct > 0) {
        const surplusPct = Math.min(100, Math.max(0, segments[1].pct));
        const surplusColor = segments[1].color;
        doc.setFillColor(surplusColor[0], surplusColor[1], surplusColor[2]);

        const startAngle = -Math.PI / 2;
        const totalAngle = (surplusPct / 100) * 2 * Math.PI;

        const steps = 36;
        const wedgePts: { x: number; y: number }[] = [{ x: cx, y: cy }];
        for (let i = 0; i <= steps; i++) {
            const a = startAngle + (totalAngle * i) / steps;
            wedgePts.push({
                x: cx + outerR * Math.cos(a),
                y: cy + outerR * Math.sin(a),
            });
        }
        for (let i = 1; i < wedgePts.length - 1; i++) {
            doc.triangle(cx, cy, wedgePts[i].x, wedgePts[i].y, wedgePts[i + 1].x, wedgePts[i + 1].y, 'F');
        }
    }

    doc.setFillColor(255, 255, 255);
    doc.circle(cx, cy, innerR, 'F');
}

function drawBar(
    doc: jsPDF,
    x: number,
    y: number,
    maxW: number,
    h: number,
    pct: number,
    color: RGB
) {
    doc.setFillColor(C.divider[0], C.divider[1], C.divider[2]);
    doc.rect(x, y, maxW, h, 'F');

    const fillW = Math.max(0, Math.min(maxW, (maxW * pct) / 100));
    if (fillW > 0) {
        doc.setFillColor(color[0], color[1], color[2]);
        doc.rect(x, y, fillW, h, 'F');
    }
}

function drawPageHeader(doc: jsPDF, clientName: string, dateStr: string, consultantName: string, pw: number, m: number) {
    // White header background
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pw, 26, 'F');

    // Top primary accent bar (2.5mm height)
    doc.setFillColor(C.primary[0], C.primary[1], C.primary[2]);
    doc.rect(0, 0, pw, 2.5, 'F');

    // Logo on top-left
    try {
        doc.addImage(AP_LOGO_ICON_BASE64, 'PNG', m, 5.5, 14, 14);
    } catch { /* fallback if image fails */ }

    font(doc, 'bold', 11, C.primary);
    doc.text('ONE AFFINITY', m + 17, 12);
    font(doc, 'normal', 7.5, C.muted);
    doc.text('Advisory Workspace', m + 17, 16.5);

    // Title & Metadata on top-right
    font(doc, 'bold', 12, C.primary);
    doc.text('Financial Consultation Report', pw - m, 12, { align: 'right' });
    font(doc, 'normal', 8, C.muted);

    // Available width for header metadata line (max 110mm to avoid collision with logo on left)
    const maxSubheaderWidth = 110;

    let displayClient = clientName.trim();
    if (displayClient.length > 28) {
        displayClient = displayClient.substring(0, 25) + '…';
    }
    let displayAdvisor = consultantName.trim();
    if (displayAdvisor.length > 25) {
        displayAdvisor = displayAdvisor.substring(0, 22) + '…';
    }
    const advisorText = displayAdvisor ? `Advisor: ${displayAdvisor}` : 'Financial Advisor';
    let metaText = `Prepared for ${displayClient}  ·  ${dateStr}  ·  ${advisorText}`;

    font(doc, 'normal', 8, C.muted);
    if (doc.getTextWidth(metaText) > maxSubheaderWidth) {
        metaText = truncateText(doc, metaText, maxSubheaderWidth);
    }

    doc.text(metaText, pw - m, 17, { align: 'right' });

    // Thin bottom divider
    hr(doc, 23.5, m, pw - m);
}

// ─── Main export ────────────────────────────────────────────────────────────
export function generatePDFReport(
    client: Client,
    snapshot: FinancialSnapshot,
    analysis: NeedsAnalysis,
    consultantNotes: { overview: string; protection: string; retirement: string; action: string },
    consultantName: string = 'Consultant',
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    remarks: string = ''
) {
    const doc = new jsPDF('p', 'mm', 'a4');
    const pw = doc.internal.pageSize.getWidth();  // ~210
    const ph = doc.internal.pageSize.getHeight(); // ~297
    const m = 16; // margin
    const cw = pw - m * 2; // content width
    const age = getAge(client.dob);
    const gaps = calculateGaps(snapshot, analysis, age);
    const netWorth = calculateNetWorth(snapshot);
    const cashFlow = calculateCashFlow(snapshot);
    const dateStr = new Date().toLocaleDateString('en-SG', { day: 'numeric', month: 'long', year: 'numeric' });

    // Figures
    const annualIncome = totalAnnualIncome(snapshot);
    const annualExpenses = totalAnnualExpenses(snapshot);
    const monthlyIncome = Math.round(annualIncome / 12);
    const monthlyExpenses = Math.round(annualExpenses / 12);
    const netMonthlySavings = monthlyIncome - monthlyExpenses;
    const annualNetSavings = annualIncome - annualExpenses;

    const totalDebt = sumLiabilities(snapshot);
    const totalAssets = sumAssets(snapshot);

    const selectedRoi = analysis.retirement.roiRate || 5;
    const selectedMonthlySavings = calculateRecommendedBudget(
        Math.max(0, gaps.retirementGap),
        gaps.retirementBreakdown.yearsToRetirement,
        selectedRoi
    );

    let y = 0;

    // ═══════════════════════════════════════════════════════════════════════════
    // PAGE 1: CLIENT OVERVIEW & EXECUTIVE SUMMARY
    // ═══════════════════════════════════════════════════════════════════════════
    drawPageHeader(doc, client.name, dateStr, consultantName, pw, m);
    y = 31;

    y = sectionHeader(doc, 'Client Overview & Profile', y, m, pw);

    const colW = cw / 2;
    const col1X = m;
    const col2X = m + colW;

    font(doc, 'normal', 8, C.muted);
    doc.text('Client Name', col1X, y);
    font(doc, 'bold', 9.5, C.dark);
    doc.text(truncateText(doc, client.name, colW - 6), col1X, y + 4.5);

    font(doc, 'normal', 8, C.muted);
    doc.text('Phone Number', col2X, y);
    font(doc, 'bold', 9.5, C.dark);
    doc.text(truncateText(doc, client.phone || 'N/A', colW - 6), col2X, y + 4.5);

    y += 11;

    font(doc, 'normal', 8, C.muted);
    doc.text('Date of Birth & Age', col1X, y);
    font(doc, 'bold', 9.5, C.dark);
    const dobFormatted = new Date(client.dob).toLocaleDateString('en-SG', { day: '2-digit', month: 'short', year: 'numeric' });
    doc.text(`${dobFormatted} (${age} years old)`, col1X, y + 4.5);

    font(doc, 'normal', 8, C.muted);
    doc.text('Occupation & Employment', col2X, y);
    font(doc, 'bold', 9.5, C.dark);
    const occStr = `${client.occupation || 'N/A'} (${client.employmentType || 'Employed'})`;
    doc.text(truncateText(doc, occStr, colW - 6), col2X, y + 4.5);

    y += 11;

    font(doc, 'normal', 8, C.muted);
    doc.text('Marital Status & Dependants', col1X, y);
    font(doc, 'bold', 9.5, C.dark);
    doc.text(`${client.maritalStatus} · ${client.dependants} dependant(s)`, col1X, y + 4.5);

    font(doc, 'normal', 8, C.muted);
    doc.text('Gender & Smoking Status', col2X, y);
    font(doc, 'bold', 9.5, C.dark);
    doc.text(`${client.gender} · ${client.smoker ? 'Smoker' : 'Non-Smoker'}`, col2X, y + 4.5);

    y += 15;

    // Horizontal Executive Summary Row (4 columns)
    y = sectionHeader(doc, 'Executive Financial Summary', y, m, pw);

    const sumBoxH = 18;
    doc.setFillColor(C.light[0], C.light[1], C.light[2]);
    doc.rect(m, y, cw, sumBoxH, 'F');
    doc.setDrawColor(C.divider[0], C.divider[1], C.divider[2]);
    doc.setLineWidth(0.3);
    doc.rect(m, y, cw, sumBoxH, 'D');

    const itemW = cw / 4;
    const sumItems = [
        { label: 'NET WORTH', val: formatCurrency(netWorth.netWorth), isPos: netWorth.netWorth >= 0 },
        { label: 'ANNUAL INCOME', val: formatCurrency(annualIncome), isPos: true },
        { label: 'ANNUAL EXPENSES', val: formatCurrency(annualExpenses), isPos: false },
        { label: 'NET CASH FLOW', val: `${formatCurrency(netMonthlySavings)}/mth`, isPos: netMonthlySavings >= 0 },
    ];

    sumItems.forEach((item, i) => {
        const itemX = m + i * itemW;
        if (i > 0) {
            doc.line(itemX, y, itemX, y + sumBoxH);
        }
        font(doc, 'bold', 7.5, C.muted);
        doc.text(item.label, itemX + 4, y + 6);
        font(doc, 'bold', 11, C.dark);
        doc.text(item.val, itemX + 4, y + 13.5);
    });

    y += sumBoxH + 12;

    // Purpose of Consultation
    y = sectionHeader(doc, 'Purpose of Consultation & Financial Objectives', y, m, pw);

    doc.setFillColor(C.light[0], C.light[1], C.light[2]);
    doc.rect(m, y, cw, 26, 'F');
    doc.setFillColor(C.primary[0], C.primary[1], C.primary[2]);
    doc.rect(m, y, 2.5, 26, 'F');

    font(doc, 'bold', 9, C.primary);
    doc.text('Financial Consultation Scope', m + 6, y + 6);
    font(doc, 'normal', 8.5, C.body);
    const overviewMsg = consultantNotes.overview.trim()
        ? consultantNotes.overview.trim()
        : 'Comprehensive review of current balance sheet, cash flow allocation, risk management protection coverage, and retirement readiness to establish strategic financial goals.';
    const ovLines = doc.splitTextToSize(overviewMsg, cw - 12);
    doc.text(ovLines, m + 6, y + 13);

    y += 34;

    // Compact Status Indicators
    y = sectionHeader(doc, 'Advisory Status Snapshot', y, m, pw);
    const statW = (cw - 8) / 3;

    // Cash Flow Status
    doc.setFillColor(netMonthlySavings >= 0 ? 240 : 254, netMonthlySavings >= 0 ? 253 : 242, netMonthlySavings >= 0 ? 244 : 242);
    doc.rect(m, y, statW, 16, 'F');
    font(doc, 'bold', 8, C.muted);
    doc.text('CASH FLOW POSITION', m + 4, y + 5);
    font(doc, 'bold', 9.5, (netMonthlySavings >= 0 ? C.green : C.red) as unknown as RGB);
    doc.text(`${formatCurrency(netMonthlySavings)}/mth (${Math.round(cashFlow.surplusPercent)}%)`, m + 4, y + 11.5);

    // Protection Status
    const isProtShort = gaps.protectionGap > 0;
    const protX = m + statW + 4;
    doc.setFillColor(isProtShort ? 254 : 240, isProtShort ? 242 : 253, isProtShort ? 242 : 244);
    doc.rect(protX, y, statW, 16, 'F');
    font(doc, 'bold', 8, C.muted);
    doc.text('PROTECTION GAP', protX + 4, y + 5);
    font(doc, 'bold', 9.5, (isProtShort ? C.red : C.green) as unknown as RGB);
    doc.text(isProtShort ? `Gap: ${formatCurrency(Math.round(gaps.protectionGap))}` : 'Fully Covered', protX + 4, y + 11.5);

    // Retirement Status
    const isRetShort = gaps.retirementGap > 0;
    const retX = m + (statW + 4) * 2;
    doc.setFillColor(isRetShort ? 254 : 240, isRetShort ? 242 : 253, isRetShort ? 242 : 244);
    doc.rect(retX, y, statW, 16, 'F');
    font(doc, 'bold', 8, C.muted);
    doc.text('RETIREMENT SHORTFALL', retX + 4, y + 5);
    font(doc, 'bold', 9.5, (isRetShort ? C.red : C.green) as unknown as RGB);
    doc.text(isRetShort ? `Shortfall: ${formatCurrency(Math.round(gaps.retirementGap))}` : 'Target On Track', retX + 4, y + 11.5);

    // ═══════════════════════════════════════════════════════════════════════════
    // PAGE 2: BALANCE SHEET & NET WORTH
    // ═══════════════════════════════════════════════════════════════════════════
    doc.addPage();
    drawPageHeader(doc, client.name, dateStr, consultantName, pw, m);
    y = 31;

    y = sectionHeader(doc, 'Net Worth Statement & Balance Sheet', y, m, pw);

    const halfW = (cw - 6) / 2;
    const leftX = m;
    const rightX = m + halfW + 6;

    // Assets Table (Left)
    let ly = y;
    const lxs = [leftX + 3, leftX + halfW - 3];
    font(doc, 'bold', 9, C.primary);
    doc.text('Assets (Liquid & Investable)', leftX, ly);
    ly += 5;
    ly = tRow(doc, ['Asset Category', 'Amount (SGD)'], lxs, ly, true, false, leftX, leftX + halfW);

    const assetRows: [string, number][] = [
        ['Savings & Cash', snapshot.assets.cashSavings],
        ['Property Value', snapshot.assets.propertyValue],
        ['CPF (OA/SA/RA/MA)', snapshot.assets.cpfOA + snapshot.assets.cpfSA + snapshot.assets.cpfRA + snapshot.assets.cpfMA],
        ['SRS Account', snapshot.assets.srs],
        ['Stocks & Equities', snapshot.assets.stock],
        ['Unit Trusts', snapshot.assets.unitTrust],
        ['Life Ins Cash Value', snapshot.assets.lifeInsuranceCashValue],
        ['Business Equity', snapshot.assets.business],
        ['Others', snapshot.assets.others],
    ].filter(([, val]) => Number(val) > 0) as [string, number][];

    if (assetRows.length === 0) {
        ly = tRow(doc, ['No assets recorded', '$0'], lxs, ly, false, false, leftX, leftX + halfW);
    } else {
        assetRows.forEach(([lbl, val]) => {
            ly = tRow(doc, [lbl, formatCurrency(val)], lxs, ly, false, false, leftX, leftX + halfW);
        });
    }
    ly = tRow(doc, ['Total Assets', formatCurrency(totalAssets)], lxs, ly, false, true, leftX, leftX + halfW);

    // Liabilities Table (Right)
    let ry = y;
    const rxs2 = [rightX + 3, rightX + halfW - 3];
    font(doc, 'bold', 9, C.primary);
    doc.text('Liabilities & Outstanding Loans', rightX, ry);
    ry += 5;
    ry = tRow(doc, ['Liability Type', 'Amount (SGD)'], rxs2, ry, true, false, rightX, rightX + halfW);

    const liabRows: [string, number][] = [
        ['Mortgage Loan', snapshot.liabilities.mortgage],
        ['Automobile Loan', snapshot.liabilities.automobileLoan],
        ['Education Loan', snapshot.liabilities.educationLoan],
        ['Credit Loan', snapshot.liabilities.creditLoan],
        ['Others', snapshot.liabilities.others],
    ].filter(([, val]) => Number(val) > 0) as [string, number][];

    if (liabRows.length === 0) {
        ry = tRow(doc, ['No liabilities recorded', '$0'], rxs2, ry, false, false, rightX, rightX + halfW);
    } else {
        liabRows.forEach(([lbl, val]) => {
            ry = tRow(doc, [lbl, formatCurrency(val)], rxs2, ry, false, false, rightX, rightX + halfW);
        });
    }
    ry = tRow(doc, ['Total Liabilities', formatCurrency(totalDebt)], rxs2, ry, false, true, rightX, rightX + halfW);

    y = Math.max(ly, ry) + 12;

    // Emphasized Summary Band
    const isNetWorthPos = netWorth.netWorth >= 0;
    doc.setFillColor(isNetWorthPos ? 240 : 254, isNetWorthPos ? 253 : 242, isNetWorthPos ? 244 : 242);
    doc.rect(m, y, cw, 18, 'F');
    doc.setFillColor((isNetWorthPos ? C.green : C.red)[0], (isNetWorthPos ? C.green : C.red)[1], (isNetWorthPos ? C.green : C.red)[2]);
    doc.rect(m, y, 3, 18, 'F');

    font(doc, 'bold', 8, C.muted);
    doc.text('NET WORTH POSITION = TOTAL ASSETS − TOTAL LIABILITIES', m + 7, y + 6);
    font(doc, 'bold', 12, (isNetWorthPos ? C.green : C.red) as unknown as RGB);
    doc.text(`TOTAL ASSETS: ${formatCurrency(totalAssets)}   −   LIABILITIES: ${formatCurrency(totalDebt)}   =   NET WORTH: ${formatCurrency(netWorth.netWorth)}`, m + 7, y + 14);

    // ═══════════════════════════════════════════════════════════════════════════
    // PAGE 3: CASH FLOW & BUDGET ANALYSIS
    // ═══════════════════════════════════════════════════════════════════════════
    doc.addPage();
    drawPageHeader(doc, client.name, dateStr, consultantName, pw, m);
    y = 31;

    y = sectionHeader(doc, 'Cash Flow & Budget Analysis', y, m, pw);

    // Donut Chart + Category Breakdown
    const chartX = m + 28;
    const chartY = y + 20;
    const outerR = 18;
    const innerR = 11;
    const savPct = Math.max(0, cashFlow.surplusPercent);
    const expPct = annualIncome > 0 ? (annualExpenses / annualIncome) * 100 : 0;

    drawDonut(doc, chartX, chartY, outerR, innerR, [
        { pct: expPct, color: C.amber as unknown as RGB, label: 'Expenses', value: formatCurrency(annualExpenses) },
        { pct: savPct, color: C.green as unknown as RGB, label: 'Surplus', value: formatCurrency(annualNetSavings) },
    ]);

    font(doc, 'bold', 10, C.dark);
    doc.text(`${Math.round(savPct)}%`, chartX, chartY + 1, { align: 'center' });
    font(doc, 'normal', 7, C.muted);
    doc.text('Surplus', chartX, chartY + 5, { align: 'center' });

    // Legend under chart
    const legY = chartY + outerR + 6;
    doc.setFillColor(C.green[0], C.green[1], C.green[2]);
    doc.circle(m + 8, legY - 1, 1.5, 'F');
    font(doc, 'normal', 8, C.body);
    doc.text(`Surplus ${Math.round(savPct)}%`, m + 12, legY);

    doc.setFillColor(C.amber[0], C.amber[1], C.amber[2]);
    doc.circle(m + 34, legY - 1, 1.5, 'F');
    font(doc, 'normal', 8, C.body);
    doc.text(`Expenses ${Math.round(expPct)}%`, m + 38, legY);

    // Right Column: Top Monthly Expense Categories (Option A - Monthly figures)
    const barX = m + 68;
    const barW = cw - 70;
    let barY = y + 2;

    font(doc, 'bold', 9.5, C.primary);
    doc.text('Top Monthly Expense Categories', barX, barY);
    barY += 6;

    const categoryList = [
        { label: 'Liabilities', value: snapshot.expenses.liabilities },
        { label: 'Insurance', value: snapshot.expenses.insurancePremiums },
        { label: 'CPF Contribution', value: snapshot.expenses.cpf },
        { label: 'Debt Repayment', value: snapshot.expenses.debtRepayment },
        { label: 'Rental', value: snapshot.expenses.rental },
        { label: 'Personal & Living', value: snapshot.expenses.personal },
        { label: 'Dependant Support', value: snapshot.expenses.dependent },
        { label: 'Income Tax', value: snapshot.expenses.incomeTax },
        { label: 'Others', value: snapshot.expenses.others },
    ]
        .filter((c) => Number(c.value) > 0)
        .sort((a, b) => b.value - a.value)
        .slice(0, 4);

    const barColors = [C.orange, C.amber, C.red, C.accent] as const;

    categoryList.forEach((cat, idx) => {
        const monthlyCatVal = Math.round(cat.value / 12);
        const pctOfMonthlyIncome = monthlyIncome > 0 ? (monthlyCatVal / monthlyIncome) * 100 : 0;
        font(doc, 'normal', 8.5, C.body);
        doc.text(cat.label, barX, barY + 2);
        font(doc, 'bold', 8.5, C.dark);
        doc.text(`${formatCurrency(monthlyCatVal)}/mth`, barX + 32, barY + 2);

        drawBar(doc, barX + 58, barY - 1, barW - 74, 4.5, pctOfMonthlyIncome, barColors[idx] as unknown as RGB);
        font(doc, 'normal', 7.5, C.muted);
        doc.text(`${Math.round(pctOfMonthlyIncome)}%`, pw - m, barY + 2, { align: 'right' });
        barY += 9;
    });

    y += 58;

    // Monthly Cash Flow Table
    const cfXs = [m + 4, pw - m - 4];
    font(doc, 'bold', 9.5, C.primary);
    doc.text('Monthly Cash Flow Summary', m, y);
    y += 5;

    y = tRow(doc, ['Cash Flow Component', 'Monthly Amount (SGD)'], cfXs, y, true, false, m, pw - m);
    y = tRow(doc, ['Total Gross Monthly Income', `${formatCurrency(monthlyIncome)} / mth`], cfXs, y, false, false, m, pw - m);
    y = tRow(doc, ['Total Monthly Expenses & Obligations', `${formatCurrency(monthlyExpenses)} / mth`], cfXs, y, false, false, m, pw - m);
    y = tRow(doc, ['Net Monthly Cash Surplus', `${formatCurrency(netMonthlySavings)} / mth`], cfXs, y, false, true, m, pw - m);

    y += 8;

    // Financial Insight Box
    doc.setFillColor(241, 245, 249);
    doc.rect(m, y, cw, 15, 'F');
    doc.setFillColor(C.primary[0], C.primary[1], C.primary[2]);
    doc.rect(m, y, 2.5, 15, 'F');

    font(doc, 'bold', 8.5, C.primary);
    doc.text('Cash Flow Key Takeaway', m + 6, y + 5);
    font(doc, 'normal', 8.5, C.body);
    doc.text(`Monthly net surplus: ${formatCurrency(netMonthlySavings)}/mth (representing ${Math.round(cashFlow.surplusPercent)}% of total gross monthly income available for savings & investment).`, m + 6, y + 11);

    // ═══════════════════════════════════════════════════════════════════════════
    // PAGE 4: PROTECTION GAP & RISK MANAGEMENT
    // ═══════════════════════════════════════════════════════════════════════════
    doc.addPage();
    drawPageHeader(doc, client.name, dateStr, consultantName, pw, m);
    y = 31;

    y = sectionHeader(doc, 'Protection Gap & Risk Management', y, m, pw);

    const isProtGap = gaps.protectionGap > 0;
    doc.setFillColor(isProtGap ? 254 : 240, isProtGap ? 242 : 253, isProtGap ? 242 : 244);
    doc.rect(m, y, cw, 15, 'F');
    doc.setFillColor((isProtGap ? C.red : C.green)[0], (isProtGap ? C.red : C.green)[1], (isProtGap ? C.red : C.green)[2]);
    doc.rect(m, y, 2.5, 15, 'F');

    font(doc, 'bold', 8, C.muted);
    doc.text('OVERALL PROTECTION COVERAGE STATUS', m + 6, y + 5);
    font(doc, 'bold', 11, (isProtGap ? C.red : C.green) as unknown as RGB);
    doc.text(isProtGap ? `NET PROTECTION SHORTFALL: ${formatCurrency(Math.round(gaps.protectionGap))}` : 'PROTECTION COVERAGE IS FULLY SUFFICIENT', m + 6, y + 11.5);

    y += 20;

    // Protection Table
    const pb = gaps.protectionBreakdown;
    const pxs = [m + 4, m + 70, m + 115, pw - m - 4];
    font(doc, 'bold', 9.5, C.primary);
    doc.text('5-Pillar Risk Protection Need vs. Current Coverage', m, y);
    y += 5;

    y = tRow(doc, ['Protection Pillar', 'Required Need', 'Current Coverage', 'Net Gap / Status'], pxs, y, true, false, m, pw - m);

    const deathGap = Math.max(0, pb.deathSA - gaps.currentCoverage);
    y = tRow(doc, ['Life / Death Sum Assured', formatCurrency(Math.round(pb.deathSA)), formatCurrency(gaps.currentCoverage), deathGap > 0 ? formatCurrency(Math.round(deathGap)) : 'Sufficient'], pxs, y, false, false, m, pw - m);

    const tpdGap = pb.tpdSA - (snapshot.insurance.tpdCoverage || 0);
    y = tRow(doc, ['Total Permanent Disability (TPD)', formatCurrency(Math.round(pb.tpdSA)), formatCurrency(snapshot.insurance.tpdCoverage || 0), tpdGap > 0 ? formatCurrency(Math.round(tpdGap)) : 'Sufficient'], pxs, y, false, false, m, pw - m);

    const ciGap = pb.criticalIllnessSA - (snapshot.insurance.criticalIllnessCoverage || 0);
    y = tRow(doc, ['Critical Illness (CI)', formatCurrency(Math.round(pb.criticalIllnessSA)), formatCurrency(snapshot.insurance.criticalIllnessCoverage || 0), ciGap > 0 ? formatCurrency(Math.round(ciGap)) : 'Sufficient'], pxs, y, false, false, m, pw - m);

    y = tRow(doc, ['Personal Accident (PA)', formatCurrency(Math.round(pb.accidentalSA)), 'As Policy', 'Review Coverage'], pxs, y, false, false, m, pw - m);

    y = tRow(doc, ['Disability Income (Monthly)', `${formatCurrency(Math.round(pb.disabilityIncomeSA))}/mth`, 'As Policy', 'Review Coverage'], pxs, y, false, false, m, pw - m);

    y = tRow(doc, ['Total Protection Need (Death SA)', formatCurrency(Math.round(pb.totalNeed)), formatCurrency(gaps.currentCoverage), isProtGap ? formatCurrency(Math.round(gaps.protectionGap)) : 'Sufficient'], pxs, y, false, true, m, pw - m);

    y += 10;

    // Medical & Accident Cards
    font(doc, 'bold', 9.5, C.primary);
    doc.text('Medical & Personal Accident Status', m, y);
    y += 5;

    const hasISP = snapshot.insurance.hospitalisationPlan || analysis.protection.hasISP === 'yes';
    const hasPA = analysis.protection.hasPA === 'yes';

    const cardW = (cw - 6) / 2;

    // ISP Card
    doc.setFillColor(hasISP ? 240 : 254, hasISP ? 253 : 242, hasISP ? 244 : 242);
    doc.rect(m, y, cardW, 16, 'F');
    font(doc, 'bold', 8, C.muted);
    doc.text('INTEGRATED SHIELD PLAN (HOSPITALISATION)', m + 4, y + 5);
    font(doc, 'bold', 9.5, (hasISP ? C.green : C.red) as unknown as RGB);
    doc.text(hasISP ? 'Covered (ISP Active)' : 'Action Required (No ISP Recorded)', m + 4, y + 11.5);

    // PA Card
    const paX = m + cardW + 6;
    doc.setFillColor(hasPA ? 240 : 254, hasPA ? 253 : 242, hasPA ? 244 : 242);
    doc.rect(paX, y, cardW, 16, 'F');
    font(doc, 'bold', 8, C.muted);
    doc.text('PERSONAL ACCIDENT PLAN', paX + 4, y + 5);
    font(doc, 'bold', 9.5, (hasPA ? C.green : C.amber) as unknown as RGB);
    doc.text(hasPA ? 'Covered (PA Active)' : 'Action Recommended (No PA Recorded)', paX + 4, y + 11.5);

    // ═══════════════════════════════════════════════════════════════════════════
    // PAGE 5: RETIREMENT PLANNING & RECOMMENDATIONS
    // ═══════════════════════════════════════════════════════════════════════════
    doc.addPage();
    drawPageHeader(doc, client.name, dateStr, consultantName, pw, m);
    y = 31;

    y = sectionHeader(doc, 'Retirement Planning & Recommendations', y, m, pw);

    const isRetGap = gaps.retirementGap > 0;
    doc.setFillColor(isRetGap ? 254 : 240, isRetGap ? 253 : 242, isRetGap ? 242 : 244);
    doc.rect(m, y, cw, 15, 'F');
    doc.setFillColor((isRetGap ? C.red : C.green)[0], (isRetGap ? C.red : C.green)[1], (isRetGap ? C.red : C.green)[2]);
    doc.rect(m, y, 2.5, 15, 'F');

    font(doc, 'bold', 8, C.muted);
    doc.text('RETIREMENT READINESS OVERVIEW', m + 6, y + 5);
    font(doc, 'bold', 11, (isRetGap ? C.red : C.green) as unknown as RGB);
    doc.text(isRetGap ? `RETIREMENT SHORTFALL: ${formatCurrency(Math.round(gaps.retirementGap))}` : 'RETIREMENT GOAL FULLY ON TRACK', m + 6, y + 11.5);

    y += 19;

    // Retirement Table
    const rxs5 = [m + 4, pw - m - 4];
    font(doc, 'bold', 9.5, C.primary);
    doc.text('Retirement Accumulation Breakdown', m, y);
    y += 5;

    y = tRow(doc, ['Retirement Metric / Component', 'Value'], rxs5, y, true, false, m, pw - m);
    y = tRow(doc, ['Target Retirement Age', `${analysis.retirement.targetRetirementAge || 65} years old (${gaps.retirementBreakdown.yearsToRetirement} yrs remaining)`], rxs5, y, false, false, m, pw - m);
    y = tRow(doc, ['Desired Monthly Income (Present Value)', formatCurrency(analysis.retirement.monthlyRetirementIncome)], rxs5, y, false, false, m, pw - m);
    y = tRow(doc, ['Inflation-Adjusted Monthly Income (Future Value)', formatCurrency(Math.round(gaps.retirementBreakdown.monthlyIncomeAdjusted))], rxs5, y, false, false, m, pw - m);
    y = tRow(doc, ['Total Retirement Amount Needed', formatCurrency(gaps.retirementBreakdown.totalCorpusNeeded)], rxs5, y, false, true, m, pw - m);
    y = tRow(doc, ['Current Investable Assets & CPF', formatCurrency(gaps.currentInvestableAssets)], rxs5, y, false, false, m, pw - m);
    y = tRow(doc, [isRetGap ? 'Net Retirement Shortfall' : 'Retirement Surplus', formatCurrency(Math.round(Math.abs(gaps.retirementGap)))], rxs5, y, false, true, m, pw - m);

    y += 8;

    // CPF Readiness
    const cpfStatus = calculateCPFRetirementStatus(snapshot);
    const cpfTotal = (snapshot.assets.cpfOA || 0) + (snapshot.assets.cpfSA || 0) + (snapshot.assets.cpfRA || 0) + (snapshot.assets.cpfMA || 0);
    font(doc, 'bold', 9, C.body);
    doc.text(`CPF Balances (OA+SA+RA+MA): ${formatCurrency(cpfTotal)}  ·  Achieved Tier: ${cpfStatus.tier}`, m, y);

    y += 10;

    // PROMINENT RECOMMENDED MONTHLY SAVINGS CALLOUT BOX
    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(C.primary[0], C.primary[1], C.primary[2]);
    doc.setLineWidth(0.6);
    doc.rect(m, y, cw, 20, 'FD');

    font(doc, 'bold', 9, C.primary);
    doc.text('RECOMMENDED MONTHLY SAVINGS (TARGET PLAN)', m + 6, y + 6);
    font(doc, 'normal', 8.5, C.body);
    doc.text(`Selected Target ROI: ${selectedRoi}%`, m + 6, y + 13);

    font(doc, 'bold', 13, C.primary);
    doc.text(`${formatCurrency(Math.round(selectedMonthlySavings))} / month`, pw - m - 6, y + 12, { align: 'right' });

    y += 25;

    // Scenario Comparison Table
    font(doc, 'bold', 9.5, C.primary);
    doc.text('Return Rate Scenario Comparison', m, y);
    y += 5;

    const roiScenarios = calculateRecommendedBudgetAtRates(
        Math.max(0, gaps.retirementGap),
        gaps.retirementBreakdown.yearsToRetirement,
        [0.05, 4, 8]
    );

    const scXs = [m + 4, m + 65, pw - m - 4];
    y = tRow(doc, ['Scenario Portfolio Strategy', 'Assumed Target ROI', 'Monthly Savings Required'], scXs, y, true, false, m, pw - m);
    y = tRow(doc, ['Conservative Savings (Cash / Deposit)', '0.05% p.a.', `${formatCurrency(Math.round(roiScenarios[0].monthlyAmount))} / mth`], scXs, y, false, false, m, pw - m);
    y = tRow(doc, ['Moderate Balanced Growth Portfolio', '4.00% p.a.', `${formatCurrency(Math.round(roiScenarios[1].monthlyAmount))} / mth`], scXs, y, false, false, m, pw - m);
    y = tRow(doc, ['Aggressive Growth Portfolio', '8.00% p.a.', `${formatCurrency(Math.round(roiScenarios[2].monthlyAmount))} / mth`], scXs, y, false, false, m, pw - m);

    y += 10;

    // Next Steps & Advisor Action Plan (Deterministic)
    font(doc, 'bold', 9.5, C.primary);
    doc.text('Next Steps & Advisor Action Plan', m, y);
    y += 5;

    const actions: string[] = [];
    if (isRetGap) {
        actions.push(`• Retirement Action: Set up a regular savings plan of ${formatCurrency(Math.round(selectedMonthlySavings))}/mth at ${selectedRoi}% ROI to close the ${formatCurrency(Math.round(gaps.retirementGap))} retirement shortfall.`);
    } else {
        actions.push('• Retirement Action: Maintain current asset allocation and review performance annually.');
    }

    if (isProtGap) {
        actions.push(`• Protection Action: Review insurance portfolio to address the ${formatCurrency(Math.round(gaps.protectionGap))} protection shortfall.`);
    }

    if (!hasISP) {
        actions.push('• Hospitalisation Action: Evaluate Integrated Shield Plan (ISP) options for medical expense protection.');
    }
    if (!hasPA) {
        actions.push('• Personal Accident Action: Consider Personal Accident (PA) policy for accidental medical coverage.');
    }

    if (consultantNotes.action.trim()) {
        actions.push(`• Advisor Remark: ${consultantNotes.action.trim()}`);
    }

    doc.setFillColor(C.light[0], C.light[1], C.light[2]);
    const actH = Math.max(18, actions.length * 5 + 4);
    doc.rect(m, y, cw, actH, 'F');
    font(doc, 'normal', 8, C.body);
    let actY = y + 5;
    actions.forEach((act) => {
        doc.text(act, m + 4, actY);
        actY += 5;
    });

    y += actH + 10;

    // Signature Block
    font(doc, 'bold', 8.5, C.muted);
    const displaySignatureAdvisor = truncateText(doc, consultantName.trim() || 'Financial Advisor', 90);
    doc.text(`Prepared by: ${displaySignatureAdvisor}`, m, y);
    doc.text(`One Affinity Advisory Workspace  ·  Date: ${dateStr}`, pw - m, y, { align: 'right' });

    // ═══════════════════════════════════════════════════════════════════════════
    // FOOTER on every page
    // ═══════════════════════════════════════════════════════════════════════════
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        const fY = ph - 8;
        hr(doc, fY - 3, m, pw - m);
        font(doc, 'normal', 7.5, C.muted);
        doc.text('One Affinity Advisory Workspace  ·  Confidential Client Report', m, fY);
        let displayFooterAdvisor = consultantName.trim();
        if (displayFooterAdvisor.length > 25) {
            displayFooterAdvisor = displayFooterAdvisor.substring(0, 22) + '…';
        }
        const footerRight = displayFooterAdvisor
            ? `Advisor: ${displayFooterAdvisor}  ·  Page ${i} of ${totalPages}`
            : `Page ${i} of ${totalPages}`;
        doc.text(footerRight, pw - m, fY, { align: 'right' });
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // SAVE
    const filename = `AP_Report_${client.name.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`;
    const blob = doc.output('blob');
    const arrayBuffer = doc.output('arraybuffer');
    return { blob, filename, arrayBuffer };
}
