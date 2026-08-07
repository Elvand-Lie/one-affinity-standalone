import jsPDF from 'jspdf';
import { Client, FinancialSnapshot, NeedsAnalysis } from './mock-data';
import {
    calculateGaps,
    calculateNetWorth,
    calculateCashFlow,
    calculateRecommendedBudget,
    calculateRecommendedBudgetAtRates,
    calculateCPFRetirementStatus,
    CPF_BRS,
    CPF_FRS,
    CPF_ERS,
    totalAnnualIncome,
    totalAnnualExpenses,
    totalAssets as sumAssets,
    totalLiabilities as sumLiabilities,
    formatCurrency,
    getAge,
} from './calculations';

// ─── Color palette ──────────────────────────────────────────────────────────
const C = {
    primary: [30, 58, 138] as const,
    primaryLight: [59, 130, 246] as const,
    accent: [99, 102, 241] as const,
    dark: [15, 23, 42] as const,
    body: [51, 65, 85] as const,
    muted: [100, 116, 139] as const,
    light: [241, 245, 249] as const,
    white: [255, 255, 255] as const,
    red: [220, 38, 38] as const,
    green: [22, 163, 74] as const,
    amber: [217, 119, 6] as const,
    divider: [226, 232, 240] as const,
    orange: [249, 115, 22] as const,
    yellow: [245, 158, 11] as const,
    teal: [20, 184, 166] as const,
    pink: [236, 72, 153] as const,
    violet: [139, 92, 246] as const,
};
type RGB = readonly [number, number, number];

// ─── Helpers ────────────────────────────────────────────────────────────────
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

function sectionTitle(doc: jsPDF, title: string, y: number, margin: number, pw: number): number {
    doc.setFillColor(C.primary[0], C.primary[1], C.primary[2]);
    doc.roundedRect(margin, y, 3, 11, 1, 1, 'F');
    font(doc, 'bold', 13, C.primary);
    doc.text(title, margin + 7, y + 8);
    hr(doc, y + 13, margin, pw - margin);
    return y + 18;
}

function miniCard(doc: jsPDF, x: number, y: number, w: number, h: number, label: string, value: string, accent: RGB) {
    doc.setFillColor(C.light[0], C.light[1], C.light[2]);
    doc.roundedRect(x, y, w, h, 2, 2, 'F');
    doc.setFillColor(accent[0], accent[1], accent[2]);
    doc.roundedRect(x, y, w, 3, 1.5, 1.5, 'F');
    font(doc, 'normal', 8, C.muted);
    doc.text(label, x + 4, y + 11);
    font(doc, 'bold', 13, C.dark);
    doc.text(value, x + 4, y + 19);
}

function drawDonut(
    doc: jsPDF,
    cx: number,
    cy: number,
    outerR: number,
    innerR: number,
    segments: { pct: number; color: RGB; label: string; value: string }[]
) {
    let startAngle = -Math.PI / 2;

    segments.forEach((seg) => {
        if (seg.pct <= 0) return;
        const sweep = (seg.pct / 100) * 2 * Math.PI;
        const steps = Math.max(40, Math.ceil(sweep * 30));
        doc.setFillColor(seg.color[0], seg.color[1], seg.color[2]);
        doc.setDrawColor(seg.color[0], seg.color[1], seg.color[2]);
        doc.setLineWidth(0.1);

        for (let i = 0; i < steps; i++) {
            const a1 = startAngle + (i / steps) * sweep;
            const a2 = startAngle + ((i + 1) / steps) * sweep;
            const ox1 = cx + Math.cos(a1) * outerR;
            const oy1 = cy + Math.sin(a1) * outerR;
            const ox2 = cx + Math.cos(a2) * outerR;
            const oy2 = cy + Math.sin(a2) * outerR;
            const ix1 = cx + Math.cos(a1) * innerR;
            const iy1 = cy + Math.sin(a1) * innerR;
            const ix2 = cx + Math.cos(a2) * innerR;
            const iy2 = cy + Math.sin(a2) * innerR;
            doc.triangle(ox1, oy1, ox2, oy2, ix1, iy1, 'FD');
            doc.triangle(ox2, oy2, ix2, iy2, ix1, iy1, 'FD');
        }
        startAngle += sweep;
    });

    doc.setFillColor(C.white[0], C.white[1], C.white[2]);
    doc.circle(cx, cy, innerR - 0.3, 'F');
}

function drawBar(doc: jsPDF, x: number, y: number, w: number, h: number, pct: number, color: RGB) {
    doc.setFillColor(C.light[0], C.light[1], C.light[2]);
    doc.roundedRect(x, y, w, h, 1, 1, 'F');
    const fw = Math.min(pct / 100, 1) * w;
    if (fw > 0) {
        doc.setFillColor(color[0], color[1], color[2]);
        doc.roundedRect(x, y, fw, h, 1, 1, 'F');
    }
}

function kv(doc: jsPDF, label: string, value: string, x: number, y: number, rightX?: number) {
    font(doc, 'normal', 8, C.muted);
    doc.text(label, x, y);
    font(doc, 'normal', 9, C.dark);
    if (rightX) {
        doc.text(value, rightX, y, { align: 'right' });
    } else {
        doc.text(value, x + 42, y);
    }
}

// x0 = left edge of the row background, x1 = right edge (both absolute mm).
// Width is x1 - x0 so this works for full-width AND two-column layouts.
function tRow(doc: jsPDF, cells: string[], xs: number[], y: number, bold: boolean, highlight: boolean, x0: number, x1: number): number {
    const w = x1 - x0;
    if (highlight) {
        doc.setFillColor(C.light[0], C.light[1], C.light[2]);
        doc.rect(x0, y - 4.5, w, 9, 'F');
        font(doc, 'bold', 9, C.dark);
    } else if (bold) {
        doc.setFillColor(C.primary[0], C.primary[1], C.primary[2]);
        doc.roundedRect(x0, y - 4.5, w, 9, 1.5, 1.5, 'F');
        font(doc, 'bold', 9, C.white);
    } else {
        font(doc, 'normal', 9, C.body);
    }
    cells.forEach((c, i) => {
        const align = i === cells.length - 1 ? 'right' as const : 'left' as const;
        if (align === 'right') doc.text(c, xs[i], y, { align: 'right' });
        else doc.text(c, xs[i], y);
    });
    return y + 9;
}

// Reserved space at the bottom of every page for the footer band (hr + text).
const FOOTER_RESERVE = 18; // mm
// If `needed` mm of content won't fit above the footer, start a new page.
// Returns the y to continue drawing at (top margin on a fresh page, else unchanged).
function pageBreak(doc: jsPDF, y: number, needed: number, m: number, ph: number): number {
    if (y + needed > ph - FOOTER_RESERVE) {
        doc.addPage();
        return m;
    }
    return y;
}

// ─── Main export ────────────────────────────────────────────────────────────
export function generatePDFReport(
    client: Client,
    snapshot: FinancialSnapshot,
    analysis: NeedsAnalysis,
    consultantNotes: { overview: string; protection: string; retirement: string; action: string },
    consultantName: string = 'Consultant',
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
    const roiScenarios = calculateRecommendedBudgetAtRates(
        Math.max(0, gaps.retirementGap),
        gaps.retirementBreakdown.yearsToRetirement
    );
    const recBudget = calculateRecommendedBudget(
        Math.max(0, gaps.retirementGap),
        gaps.retirementBreakdown.yearsToRetirement,
        analysis.retirement.roiRate
    );
    const dateStr = new Date().toLocaleDateString('en-SG', { day: 'numeric', month: 'long', year: 'numeric' });

    // Annual cash flow figures
    const income = totalAnnualIncome(snapshot);
    const expenses = totalAnnualExpenses(snapshot);
    const netSavings = income - expenses;
    const surplusPct = cashFlow.surplusPercent;
    const expensePct = income > 0 ? (expenses / income) * 100 : 0;
    const totalDebt = sumLiabilities(snapshot);
    const totalAssets = sumAssets(snapshot);

    let y = 0;

    // ═══════════════════════════════════════════════════════════════════════════
    // PAGE 1
    // ═══════════════════════════════════════════════════════════════════════════

    // ── Header band
    doc.setFillColor(C.primary[0], C.primary[1], C.primary[2]);
    doc.rect(0, 0, pw, 38, 'F');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    doc.setGState(new (doc as any).GState({ opacity: 0.12 }));
    doc.setFillColor(59, 130, 246);
    doc.circle(pw - 10, 5, 35, 'F');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    doc.setGState(new (doc as any).GState({ opacity: 1 }));

    font(doc, 'bold', 20, C.white);
    doc.text('Financial Consultation Report', m, 16);
    font(doc, 'normal', 10, [170, 200, 255]);
    doc.text(`Prepared for ${client.name}  ·  ${dateStr}`, m, 26);
    font(doc, 'normal', 8, [130, 170, 240]);
    doc.text('One Affinity Advisory Platform  ·  Confidential', m, 33);

    y = 46;

    // ── Client Overview
    y = sectionTitle(doc, 'CLIENT OVERVIEW', y, m, pw);

    const colW = cw / 3;
    const c1 = m, c2 = m + colW, c3 = m + colW * 2;

    font(doc, 'normal', 9, C.muted);
    doc.text('Name', c1, y);
    font(doc, 'bold', 10, C.dark);
    doc.text(client.name, c1, y + 6);

    font(doc, 'normal', 9, C.muted);
    doc.text('Date of Birth', c2, y);
    font(doc, 'bold', 10, C.dark);
    doc.text(`${new Date(client.dob).toLocaleDateString('en-SG', { day: '2-digit', month: 'short', year: 'numeric' })} (${age}y)`, c2, y + 6);

    font(doc, 'normal', 9, C.muted);
    doc.text('Gender', c3, y);
    font(doc, 'bold', 10, C.dark);
    doc.text(client.gender, c3, y + 6);

    y += 14;

    font(doc, 'normal', 9, C.muted);
    doc.text('Phone', c1, y);
    font(doc, 'bold', 10, C.dark);
    doc.text(client.phone, c1, y + 6);

    font(doc, 'normal', 9, C.muted);
    doc.text('Occupation', c2, y);
    font(doc, 'bold', 10, C.dark);
    doc.text(client.occupation, c2, y + 6);

    font(doc, 'normal', 9, C.muted);
    doc.text('Status', c3, y);
    font(doc, 'bold', 10, C.dark);
    doc.text(`${client.maritalStatus} · ${client.dependants} dep · ${client.smoker ? 'Smoker' : 'Non-smoker'}`, c3, y + 6);

    y += 16;

    // -- Financial Overview -- 4 mini-cards
    y = sectionTitle(doc, 'FINANCIAL OVERVIEW', y, m, pw);
    const cardW = (cw - 12) / 4;
    const cardH = 24;
    const cards = [
        { label: 'Net Worth', value: formatCurrency(netWorth.netWorth), color: C.teal },
        { label: 'Annual Income', value: formatCurrency(income), color: C.primaryLight },
        { label: 'Annual Expenses', value: formatCurrency(expenses), color: C.amber },
        { label: 'Net Cash Flow', value: formatCurrency(netSavings), color: C.green },
    ];
    cards.forEach((card, i) => {
        miniCard(doc, m + i * (cardW + 4), y, cardW, cardH, card.label, card.value, card.color as unknown as RGB);
    });
    y += cardH + 8;

    // ── Cash Flow (donut + breakdown)
    y = sectionTitle(doc, 'CASH FLOW — INCOME vs EXPENSES (ANNUAL)', y, m, pw);

    // Left side: donut chart
    const donutCx = m + 35;
    const donutCy = y + 25;
    const donutR = 22;
    const donutInner = 13;

    const savPct = Math.max(0, surplusPct);
    const expPct = expensePct;

    drawDonut(doc, donutCx, donutCy, donutR, donutInner, [
        { pct: expPct, color: C.amber as unknown as RGB, label: 'Expenses', value: formatCurrency(expenses) },
        { pct: savPct, color: C.green as unknown as RGB, label: 'Surplus', value: formatCurrency(netSavings) },
    ]);

    // Center text in donut
    font(doc, 'bold', 12, C.dark);
    doc.text(`${Math.round(savPct)}%`, donutCx, donutCy + 1, { align: 'center' });
    font(doc, 'normal', 7, C.muted);
    doc.text('Surplus', donutCx, donutCy + 6, { align: 'center' });

    // Legend below donut
    const legendY = donutCy + donutR + 7;
    doc.setFillColor(C.green[0], C.green[1], C.green[2]);
    doc.circle(m + 10, legendY - 1, 2, 'F');
    font(doc, 'normal', 8, C.body);
    doc.text(`Surplus ${Math.round(savPct)}%`, m + 14, legendY);

    doc.setFillColor(C.amber[0], C.amber[1], C.amber[2]);
    doc.circle(m + 42, legendY - 1, 2, 'F');
    font(doc, 'normal', 8, C.body);
    doc.text(`Expenses ${Math.round(expPct)}%`, m + 46, legendY);

    // Right side: expense breakdown bars
    const barX = m + 78;
    const barW = cw - 82;
    let barY = y + 2;

    font(doc, 'bold', 10, C.accent);
    doc.text('Top Expense Categories', barX, barY);
    barY += 8;

    const barColors = [C.orange, C.yellow, C.red, C.pink] as const;
    const expenseItems = [
        { label: 'Liabilities', value: snapshot.expenses.liabilities },
        { label: 'Insurance', value: snapshot.expenses.insurancePremiums },
        { label: 'CPF', value: snapshot.expenses.cpf },
        { label: 'Debt Repay', value: snapshot.expenses.debtRepayment },
        { label: 'Rental', value: snapshot.expenses.rental },
        { label: 'Personal', value: snapshot.expenses.personal },
        { label: 'Dependent', value: snapshot.expenses.dependent },
        { label: 'Income Tax', value: snapshot.expenses.incomeTax },
        { label: 'Others', value: snapshot.expenses.others },
    ]
        .filter((i) => i.value > 0)
        .sort((a, b) => b.value - a.value)
        .slice(0, 4)
        .map((item, i) => ({ ...item, color: barColors[i] }));
    expenseItems.forEach((item) => {
        const pct = income > 0 ? (item.value / income) * 100 : 0;
        font(doc, 'normal', 9, C.body);
        doc.text(item.label, barX, barY + 2);
        font(doc, 'normal', 9, C.dark);
        doc.text(formatCurrency(item.value), barX + 28, barY + 2);
        drawBar(doc, barX + 52, barY - 1, barW - 66, 5, pct, item.color as unknown as RGB);
        font(doc, 'normal', 8, C.muted);
        doc.text(`${Math.round(pct)}%`, pw - m, barY + 2, { align: 'right' });
        barY += 10;
    });

    // Net Worth summary
    barY += 4;
    font(doc, 'bold', 10, C.accent);
    doc.text('Net Worth Summary', barX, barY);
    barY += 8;
    const assetItems = [
        { label: 'Total Assets', value: totalAssets },
        { label: 'Total Liabilities', value: totalDebt },
        { label: 'Net Worth', value: netWorth.netWorth },
    ];
    assetItems.forEach((item) => {
        font(doc, 'normal', 9, C.body);
        doc.text(item.label, barX, barY);
        font(doc, 'normal', 9, C.dark);
        doc.text(formatCurrency(item.value), pw - m, barY, { align: 'right' });
        barY += 7;
    });


    // ═══════════════════════════════════════════════════════════════════════════
    // PAGE 2
    // ═══════════════════════════════════════════════════════════════════════════
    doc.addPage();
    y = m;

    // ── Net Worth Statement (Assets & Liabilities detail)
    y = sectionTitle(doc, 'NET WORTH STATEMENT', y, m, pw);

    const nwHalf = (cw - 8) / 2;
    const nwLeftX = m;
    const nwRightX = m + nwHalf + 8;

    // Left: Assets
    let nwLy = y;
    const nwLxs = [nwLeftX + 3, nwLeftX + nwHalf - 3];
    font(doc, 'bold', 10, C.accent);
    doc.text('Assets', nwLeftX, nwLy);
    nwLy += 6;
    nwLy = tRow(doc, ['Item', 'Amount'], nwLxs, nwLy, true, false, nwLeftX, nwLeftX + nwHalf);
    const nwAssetRows: [string, number][] = [
        ['Savings (Cash)', snapshot.assets.cashSavings],
        ['Property', snapshot.assets.propertyValue],
        ['CPF (OA/SA/RA/MA)', snapshot.assets.cpfOA + snapshot.assets.cpfSA + snapshot.assets.cpfRA + snapshot.assets.cpfMA],
        ['SRS', snapshot.assets.srs],
        ['Business', snapshot.assets.business],
        ['Unit Trust', snapshot.assets.unitTrust],
        ['Stock', snapshot.assets.stock],
        ['Life Ins. Cash Value', snapshot.assets.lifeInsuranceCashValue],
        ['Others', snapshot.assets.others],
    ].filter(([, v]) => (v as number) > 0) as [string, number][];
    nwAssetRows.forEach(([label, val]) => {
        nwLy = tRow(doc, [label, formatCurrency(val)], nwLxs, nwLy, false, false, nwLeftX, nwLeftX + nwHalf);
    });
    nwLy = tRow(doc, ['Total Assets', formatCurrency(totalAssets)], nwLxs, nwLy, false, true, nwLeftX, nwLeftX + nwHalf);

    // Right: Liabilities
    let nwRy = y;
    const nwRxs = [nwRightX + 3, pw - m - 3];
    font(doc, 'bold', 10, C.accent);
    doc.text('Liabilities', nwRightX, nwRy);
    nwRy += 6;
    nwRy = tRow(doc, ['Item', 'Amount'], nwRxs, nwRy, true, false, nwRightX, pw - m);
    const nwLiabRows: [string, number][] = [
        ['Mortgage Loan', snapshot.liabilities.mortgage],
        ['Automobile Loan', snapshot.liabilities.automobileLoan],
        ['Education Loan', snapshot.liabilities.educationLoan],
        ['Credit Loan', snapshot.liabilities.creditLoan],
        ['Others', snapshot.liabilities.others],
    ].filter(([, v]) => (v as number) > 0) as [string, number][];
    if (nwLiabRows.length === 0) {
        nwRy = tRow(doc, ['No liabilities recorded', ''], nwRxs, nwRy, false, false, nwRightX, pw - m);
    }
    nwLiabRows.forEach(([label, val]) => {
        nwRy = tRow(doc, [label, formatCurrency(val)], nwRxs, nwRy, false, false, nwRightX, pw - m);
    });
    nwRy = tRow(doc, ['Total Liabilities', formatCurrency(totalDebt)], nwRxs, nwRy, false, true, nwRightX, pw - m);

    y = Math.max(nwLy, nwRy) + 4;

    // Net worth callout
    const nwPositive = netWorth.netWorth >= 0;
    doc.setFillColor(nwPositive ? 240 : 254, nwPositive ? 253 : 242, nwPositive ? 244 : 242);
    doc.roundedRect(m, y, cw, 16, 2, 2, 'F');
    doc.setFillColor((nwPositive ? C.green : C.red)[0], (nwPositive ? C.green : C.red)[1], (nwPositive ? C.green : C.red)[2]);
    doc.roundedRect(m, y, 3, 16, 1, 1, 'F');
    font(doc, 'normal', 8, C.muted);
    doc.text('NET WORTH (ASSETS - LIABILITIES)', m + 8, y + 6);
    font(doc, 'bold', 13, (nwPositive ? C.green : C.red) as unknown as RGB);
    doc.text(formatCurrency(netWorth.netWorth), m + 8, y + 13);
    y += 24;

    // ── Insurance Coverage
    y = pageBreak(doc, y, 46, m, ph); // title + card row
    y = sectionTitle(doc, 'CURRENT INSURANCE COVERAGE', y, m, pw);
    const insItems = [
        { label: 'Death/Life', value: formatCurrency(snapshot.insurance.deathCoverage) },
        { label: 'TPD', value: formatCurrency(snapshot.insurance.tpdCoverage) },
        { label: 'Critical Illness', value: formatCurrency(snapshot.insurance.criticalIllnessCoverage) },
        { label: 'Hospitalisation', value: snapshot.insurance.hospitalisationPlan ? 'Covered' : 'Not covered' },
    ];
    const insW = (cw - 12) / 4;
    insItems.forEach((item, i) => {
        const ix = m + i * (insW + 4);
        doc.setFillColor(C.light[0], C.light[1], C.light[2]);
        doc.roundedRect(ix, y, insW, 18, 1.5, 1.5, 'F');
        font(doc, 'normal', 8, C.muted);
        doc.text(item.label, ix + 4, y + 7);
        font(doc, 'bold', 10, C.dark);
        doc.text(item.value, ix + 4, y + 14);
    });
    y += 28;

    // ── Retirement Gap Analysis
    // Reserve for: title (18) + status card (20) + timeline/corpus columns (~50).
    y = pageBreak(doc, y, 88, m, ph);
    y = sectionTitle(doc, 'RETIREMENT GAP ANALYSIS', y, m, pw);

    const isRetShort = gaps.retirementGap > 0;
    const retC = isRetShort ? C.red : C.green;

    // Status card
    doc.setFillColor(isRetShort ? 254 : 240, isRetShort ? 242 : 253, isRetShort ? 242 : 244);
    doc.roundedRect(m, y, cw, 16, 2, 2, 'F');
    doc.setFillColor(retC[0], retC[1], retC[2]);
    doc.roundedRect(m, y, 3, 16, 1, 1, 'F');
    font(doc, 'normal', 8, C.muted);
    doc.text('RETIREMENT STATUS', m + 8, y + 6);
    font(doc, 'bold', 13, retC as unknown as RGB);
    doc.text(`${isRetShort ? 'SHORTFALL' : 'SURPLUS'}: ${formatCurrency(Math.abs(gaps.retirementGap))}`, m + 8, y + 13);
    y += 20;

    // Two-column layout
    const halfW = (cw - 8) / 2;
    const leftX = m;
    const rightX = m + halfW + 8;

    // Left column: Timeline
    let ly = y;
    font(doc, 'bold', 10, C.accent);
    doc.text('Retirement Timeline', leftX, ly);
    ly += 8;

    const timeline = [
        ['Current Age', `${age} yrs`],
        ['Retirement Age', `${analysis.retirement.targetRetirementAge} yrs`],
        ['Years to Retirement', `${gaps.retirementBreakdown.yearsToRetirement} yrs`],
        ['Duration', `${analysis.retirement.retirementDuration} yrs`],
        ['Monthly Income (Adj.)', formatCurrency(gaps.retirementBreakdown.monthlyIncomeAdjusted)],
        ['Inflation Rate', `${analysis.retirement.inflationRate}%`],
    ];
    timeline.forEach(([l, v]) => {
        font(doc, 'normal', 9, C.body);
        doc.text(l, leftX, ly);
        font(doc, 'normal', 9, C.dark);
        doc.text(v, leftX + 50, ly, { align: 'left' });
        ly += 7;
    });

    // Right column: Corpus calculation
    let ry = y;
    font(doc, 'bold', 10, C.accent);
    doc.text('Corpus Calculation', rightX, ry);
    ry += 8;
    const txs = [rightX + 3, pw - m - 3];
    ry = tRow(doc, ['Component', 'Amount'], txs, ry, true, false, rightX, pw - m);
    ry = tRow(doc, ['Total Corpus Needed', formatCurrency(gaps.retirementBreakdown.totalCorpusNeeded)], txs, ry, false, true, rightX, pw - m);
    ry = tRow(doc, ['CPF OA+SA+RA', formatCurrency(snapshot.assets.cpfOA + snapshot.assets.cpfSA + snapshot.assets.cpfRA)], txs, ry, false, false, rightX, pw - m);
    ry = tRow(doc, ['Cash, UT & Stock', formatCurrency(snapshot.assets.cashSavings + snapshot.assets.unitTrust + snapshot.assets.stock + snapshot.assets.srs)], txs, ry, false, false, rightX, pw - m);
    ry = tRow(doc, ['Total Available', formatCurrency(gaps.currentInvestableAssets)], txs, ry, false, true, rightX, pw - m);
    ry = tRow(doc, [isRetShort ? 'Shortfall' : 'Surplus', formatCurrency(Math.abs(gaps.retirementGap))], txs, ry, false, true, rightX, pw - m);

    y = Math.max(ly, ry) + 8;

    // CPF Retirement Readiness (BRS / FRS / ERS)
    {
        const cpfStatus = calculateCPFRetirementStatus(snapshot);
        y = pageBreak(doc, y, 30, m, ph);
        font(doc, 'bold', 10, C.accent);
        doc.text('CPF Retirement Readiness', m, y);
        y += 7;
        // Tier badges row
        const tiers = [
            { label: `BRS ${formatCurrency(CPF_BRS)}`, hit: cpfStatus.cpfRetirementSavings >= CPF_BRS },
            { label: `FRS ${formatCurrency(CPF_FRS)}`, hit: cpfStatus.cpfRetirementSavings >= CPF_FRS },
            { label: `ERS ${formatCurrency(CPF_ERS)}`, hit: cpfStatus.cpfRetirementSavings >= CPF_ERS },
        ];
        const tierW = (cw - 8) / 3;
        tiers.forEach((t, i) => {
            const tx = m + i * (tierW + 4);
            doc.setFillColor(t.hit ? 220 : 245, t.hit ? 252 : 245, t.hit ? 231 : 247);
            doc.roundedRect(tx, y, tierW, 12, 2, 2, 'F');
            font(doc, 'bold', 9, t.hit ? (C.green as unknown as RGB) : (C.muted as unknown as RGB));
            doc.text(t.label, tx + tierW / 2, y + 8, { align: 'center' });
        });
        y += 16;
        font(doc, 'normal', 9, C.body);
        const statusLine = cpfStatus.nextTier
            ? `CPF RA + SA: ${formatCurrency(cpfStatus.cpfRetirementSavings)} (${cpfStatus.tier}) — ${formatCurrency(cpfStatus.shortfallToNext)} more to reach ${cpfStatus.nextTier.label}.`
            : `CPF RA + SA: ${formatCurrency(cpfStatus.cpfRetirementSavings)} (${cpfStatus.tier}) — maximum tier reached.`;
        doc.text(statusLine, m, y);
        y += 8;
    }

    // ROI Scenarios
    if (isRetShort) {
        y = pageBreak(doc, y, 50, m, ph); // heading + cards (22) + callout (14)
        font(doc, 'bold', 10, C.accent);
        doc.text('Recommended Monthly Savings by ROI', m, y);
        y += 8;

        const scenW = (cw - 8) / 3;
        roiScenarios.forEach((s, i) => {
            const sx = m + i * (scenW + 4);
            const isSelected = s.rate === analysis.retirement.roiRate;
            const bg = isSelected ? C.primary : C.light;
            const fg = isSelected ? C.white : C.dark;
            const sub = isSelected ? [170, 200, 255] as const : C.muted;

            doc.setFillColor(bg[0], bg[1], bg[2]);
            doc.roundedRect(sx, y, scenW, 22, 2, 2, 'F');
            font(doc, 'normal', 8, sub as unknown as RGB);
            doc.text(`${s.rate}% ROI${isSelected ? ' (Selected)' : ''}`, sx + 5, y + 8);
            font(doc, 'bold', 13, fg as unknown as RGB);
            doc.text(`${formatCurrency(Math.round(s.monthlyAmount))}/mth`, sx + 5, y + 17);
        });
        y += 28;

        // Callout
        doc.setFillColor(239, 246, 255);
        doc.roundedRect(m, y, cw, 14, 2, 2, 'F');
        doc.setFillColor(C.primaryLight[0], C.primaryLight[1], C.primaryLight[2]);
        doc.roundedRect(m, y, 3, 14, 1, 1, 'F');
        font(doc, 'bold', 9, C.primary);
        doc.text(
            `Save ${formatCurrency(Math.round(recBudget))}/mth at ${analysis.retirement.roiRate}% ROI over ${gaps.retirementBreakdown.yearsToRetirement} years to close the gap`,
            m + 8, y + 9
        );
        y += 20;
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // PAGE 3
    // ═══════════════════════════════════════════════════════════════════════════
    doc.addPage();
    y = m;

    // ── Protection Gap Analysis
    y = sectionTitle(doc, 'PROTECTION GAP ANALYSIS', y, m, pw);

    const isProtShort = gaps.protectionGap > 0;
    const protC = isProtShort ? C.red : C.green;

    doc.setFillColor(isProtShort ? 254 : 240, isProtShort ? 242 : 253, isProtShort ? 242 : 244);
    doc.roundedRect(m, y, cw, 16, 2, 2, 'F');
    doc.setFillColor(protC[0], protC[1], protC[2]);
    doc.roundedRect(m, y, 3, 16, 1, 1, 'F');
    font(doc, 'normal', 8, C.muted);
    doc.text('PROTECTION STATUS', m + 8, y + 6);
    font(doc, 'bold', 13, protC as unknown as RGB);
    doc.text(`${isProtShort ? 'SHORTFALL' : 'SURPLUS'}: ${formatCurrency(Math.abs(gaps.protectionGap))}`, m + 8, y + 13);
    y += 20;

    // Protection breakdown table
    const pb = gaps.protectionBreakdown;
    const pxs = [m + 4, pw - m - 4];
    y = tRow(doc, ['Component', 'Amount'], pxs, y, true, false, m, pw - m);
    y = tRow(doc, ['Death / Life SA', formatCurrency(Math.round(pb.deathSA))], pxs, y, false, false, m, pw - m);
    y = tRow(doc, ['TPD SA', formatCurrency(Math.round(pb.tpdSA))], pxs, y, false, false, m, pw - m);
    y = tRow(doc, ['Critical Illness SA', formatCurrency(Math.round(pb.criticalIllnessSA))], pxs, y, false, false, m, pw - m);
    y = tRow(doc, ['Personal Accident SA', formatCurrency(Math.round(pb.accidentalSA))], pxs, y, false, false, m, pw - m);
    y = tRow(doc, ['Disability Income SA (monthly)', formatCurrency(Math.round(pb.disabilityIncomeSA))], pxs, y, false, false, m, pw - m);
    y = tRow(doc, ['Total Need', formatCurrency(Math.round(pb.totalNeed))], pxs, y, false, true, m, pw - m);
    y = tRow(doc, ['Current Coverage', formatCurrency(gaps.currentCoverage)], pxs, y, false, false, m, pw - m);
    y = tRow(doc, [isProtShort ? 'Shortfall' : 'Surplus', formatCurrency(Math.abs(gaps.protectionGap))], pxs, y, false, true, m, pw - m);

    if (isProtShort || !snapshot.insurance.hospitalisationPlan) {
        y += 4;
        doc.setFillColor(254, 242, 242);
        doc.roundedRect(m, y, cw, 14, 2, 2, 'F');
        doc.setFillColor(C.red[0], C.red[1], C.red[2]);
        doc.roundedRect(m, y, 3, 14, 1, 1, 'F');
        font(doc, 'bold', 9, C.red);
        const protMsg = !snapshot.insurance.hospitalisationPlan
            ? `Increase coverage by ${formatCurrency(gaps.protectionGap)} + get Integrated Shield Plan`
            : `Increase coverage by ${formatCurrency(gaps.protectionGap)} via term life insurance`;
        doc.text(protMsg, m + 8, y + 9);
        y += 20;
    }

    // ── Recommendations & Action Plan
    y += 4;
    // Reserve title (18) + a typical first action item (~34) so the heading isn't orphaned.
    y = pageBreak(doc, y, 52, m, ph);
    y = sectionTitle(doc, 'RECOMMENDATIONS & ACTION PLAN', y, m, pw);

    const actions: [string, string, RGB][] = [];

    if (netSavings < 0) {
        actions.push([
            'Cash Flow Management',
            `Annual expenses (${formatCurrency(expenses)}) exceed income (${formatCurrency(income)}) — a deficit of ${formatCurrency(Math.abs(netSavings))}. Review discretionary spending and debt repayments to restore positive cash flow.`,
            C.red as unknown as RGB,
        ]);
    } else if (surplusPct < 20) {
        actions.push([
            'Cash Flow Management',
            `Annual surplus is only ${Math.round(surplusPct)}% of income (${formatCurrency(netSavings)}). Aim to free up more cash flow to channel towards retirement and protection gaps.`,
            C.amber as unknown as RGB,
        ]);
    }
    if (isRetShort) {
        actions.push([
            'Retirement Planning',
            `Save ${formatCurrency(Math.round(recBudget))}/mth at ${analysis.retirement.roiRate}% ROI across CPF top-ups, savings plans, and diversified investments to close ${formatCurrency(gaps.retirementGap)} gap by age ${analysis.retirement.targetRetirementAge}.`,
            C.red as unknown as RGB,
        ]);
    }
    if (isProtShort) {
        actions.push([
            'Protection Coverage',
            `Increase coverage by ${formatCurrency(gaps.protectionGap)} through term life insurance and critical illness riders.${!snapshot.insurance.hospitalisationPlan ? ' Get Integrated Shield Plan.' : ''}`,
            C.red as unknown as RGB,
        ]);
    }
    actions.push([
        'Regular Review',
        'Follow-up in 6 months to reassess position, track savings targets, and adjust the plan.',
        C.primaryLight as unknown as RGB,
    ]);

    actions.forEach(([title, detail, color], i) => {
        // Keep each action item intact — break to a new page if it won't fit.
        // Measure at the SAME font the detail is rendered with (normal 9) so line counts match.
        font(doc, 'normal', 9, C.body);
        const detailLines = doc.splitTextToSize(detail, cw - 16);
        y = pageBreak(doc, y, 10 + detailLines.length * 5 + 6, m, ph);
        // Number circle
        doc.setFillColor(color[0], color[1], color[2]);
        doc.circle(m + 5, y + 1, 4, 'F');
        font(doc, 'bold', 9, C.white);
        doc.text(String(i + 1), m + 5, y + 2.5, { align: 'center' });

        // Title
        font(doc, 'bold', 11, C.dark);
        doc.text(title, m + 13, y + 2);

        // Detail text
        font(doc, 'normal', 9, C.body);
        doc.text(detailLines, m + 13, y + 9);
        y += 10 + detailLines.length * 5 + 6;
    });

    // ── Consultant Notes (only if present)
    const hasNotes = consultantNotes.overview || consultantNotes.protection || consultantNotes.retirement || consultantNotes.action;
    if (hasNotes) {
        y += 4;
        const noteEntries = [
            { h: 'Overview', t: consultantNotes.overview },
            { h: 'Protection', t: consultantNotes.protection },
            { h: 'Retirement', t: consultantNotes.retirement },
            { h: 'Action Items', t: consultantNotes.action },
        ].filter((n) => n.t.trim());
        // Keep the section title with its first entry so the heading is never orphaned.
        // Measure at the SAME font the body is rendered with (normal 9) so line counts match.
        font(doc, 'normal', 9, C.body);
        const firstNoteH = noteEntries.length
            ? 6 + doc.splitTextToSize(noteEntries[0].t, cw - 6).length * 5 + 4
            : 0;
        y = pageBreak(doc, y, 18 + firstNoteH, m, ph);
        y = sectionTitle(doc, 'CONSULTANT NOTES', y, m, pw);

        noteEntries.forEach((entry) => {
            font(doc, 'normal', 9, C.body);
            const nl = doc.splitTextToSize(entry.t, cw - 6);
            // Keep heading + note body together on one page.
            y = pageBreak(doc, y, 6 + nl.length * 5 + 4, m, ph);
            font(doc, 'bold', 9, C.accent);
            doc.text(entry.h + ':', m, y);
            font(doc, 'normal', 9, C.body);
            doc.text(nl, m + 3, y + 6);
            y += 6 + nl.length * 5 + 4;
        });
    }

    // ── Call to Action
    {
        const ctaText = remarks.trim()
            ? remarks.trim()
            : 'Schedule a complimentary review to put this plan into action and secure your financial future.';
        font(doc, 'normal', 9, C.body);
        const ctaLines = doc.splitTextToSize(ctaText, cw - 12);
        const boxH = 14 + ctaLines.length * 5 + 4;
        y += 6;
        y = pageBreak(doc, y, boxH, m, ph);
        // Highlighted box
        doc.setFillColor(239, 246, 255); // light blue bg
        doc.setDrawColor(C.primary[0], C.primary[1], C.primary[2]);
        doc.setLineWidth(0.8);
        doc.roundedRect(m, y, cw, boxH, 2, 2, 'FD');
        // Accent left bar
        doc.setFillColor(C.primary[0], C.primary[1], C.primary[2]);
        doc.rect(m, y, 2, boxH, 'F');
        // Text
        font(doc, 'bold', 10, C.primary);
        doc.text('Ready to take the next step?', m + 6, y + 7);
        font(doc, 'normal', 9, C.body);
        doc.text(ctaLines, m + 6, y + 14);
        y += boxH + 4;
    }

    // ── Consultant / Remarks (only if either present)
    if (consultantName.trim() || remarks.trim()) {
        y += 6;
        font(doc, 'normal', 9, C.body);
        const remarkLines = remarks.trim() ? doc.splitTextToSize(remarks.trim(), cw - 6) : [];
        const needed = 8 + (remarkLines.length ? 6 + remarkLines.length * 5 : 0) + 4;
        y = pageBreak(doc, y, needed, m, ph);
        if (consultantName.trim()) {
            font(doc, 'bold', 9, C.accent);
            doc.text('Consultant:', m, y);
            font(doc, 'normal', 9, C.body);
            doc.text(consultantName.trim(), m + 3, y + 6);
            y += 10;
        }
        if (remarkLines.length) {
            font(doc, 'bold', 9, C.accent);
            doc.text('Remarks:', m, y);
            font(doc, 'normal', 9, C.body);
            doc.text(remarkLines, m + 3, y + 6);
            y += 6 + remarkLines.length * 5 + 4;
        }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // FOOTER on every page
    // ═══════════════════════════════════════════════════════════════════════════
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        const fY = ph - 10;
        hr(doc, fY - 4, m, pw - m);
        font(doc, 'normal', 8, C.muted);
        doc.text('One Affinity Advisory Platform  ·  Confidential', m, fY);
        const footerRight = consultantName.trim()
            ? `Consultant: ${consultantName.trim()}  ·  Page ${i} of ${totalPages}`
            : `Page ${i} of ${totalPages}`;
        doc.text(footerRight, pw - m, fY, { align: 'right' });
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // SAVE
    const filename = `AP_Report_${client.name.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`;
    const blob = doc.output('blob');
    return { blob, filename };
}
