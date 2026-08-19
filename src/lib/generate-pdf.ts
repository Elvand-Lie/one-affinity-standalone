const AP_LOGO_WHITE_BASE64 = 'data:image/png;base64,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';

import jsPDF from 'jspdf';
import { Client, FinancialSnapshot, NeedsAnalysis } from './mock-data';
import {
    calculateGaps,
    calculateNetWorth,
    calculateCashFlow,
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

function drawPageHeader(doc: jsPDF, clientName: string, dateStr: string, consultantName: string, pw: number, m: number) {
    doc.setFillColor(C.primary[0], C.primary[1], C.primary[2]);
    doc.rect(0, 0, pw, 38, 'F');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    doc.setGState(new (doc as any).GState({ opacity: 0.12 }));
    doc.setFillColor(59, 130, 246);
    doc.circle(pw - 10, 5, 35, 'F');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    doc.setGState(new (doc as any).GState({ opacity: 1 }));

    // Render canonical logo
    try {
        doc.addImage(AP_LOGO_WHITE_BASE64, 'PNG', m, 7, 24, 24);
    } catch { /* fallback if image add fails */ }

    const textLeft = m + 28;
    font(doc, 'bold', 18, C.white);
    doc.text('Financial Consultation Report', textLeft, 15);
    font(doc, 'normal', 9.5, [170, 200, 255]);
    doc.text(`Prepared for ${clientName}  ·  ${dateStr}`, textLeft, 24);
    font(doc, 'normal', 8, [130, 170, 240]);
    const advisorText = consultantName.trim() ? `Advisor: ${consultantName.trim()}  ·  ` : '';
    doc.text(`${advisorText}One Affinity Advisory Platform  ·  Confidential`, textLeft, 31);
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
    // PAGE 1: CLIENT OVERVIEW & EXECUTIVE SUMMARY
    // ═══════════════════════════════════════════════════════════════════════════
    drawPageHeader(doc, client.name, dateStr, consultantName, pw, m);
    y = 46;

    // ── Client Overview
    y = sectionTitle(doc, 'CLIENT OVERVIEW & PROFILE', y, m, pw);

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
    doc.text(client.occupation || 'N/A', c2, y + 6);

    font(doc, 'normal', 9, C.muted);
    doc.text('Marital Status', c3, y);
    font(doc, 'bold', 10, C.dark);
    doc.text(`${client.maritalStatus} · ${client.dependants} dep`, c3, y + 6);

    y += 18;

    // -- Financial Overview -- 4 mini-cards
    y = sectionTitle(doc, 'EXECUTIVE FINANCIAL SUMMARY', y, m, pw);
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
    y += cardH + 16;

    // Executive overview note box
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(m, y, cw, 36, 2, 2, 'F');
    doc.setFillColor(C.primary[0], C.primary[1], C.primary[2]);
    doc.roundedRect(m, y, 3, 36, 1, 1, 'F');
    font(doc, 'bold', 10, C.primary);
    doc.text('Consultation Purpose & Objectives', m + 8, y + 8);
    font(doc, 'normal', 9, C.body);
    const overviewMsg = consultantNotes.overview.trim()
        ? consultantNotes.overview.trim()
        : 'Comprehensive review of current balance sheet, protection coverage, retirement readiness, and CPF allocations to establish strategic financial goals.';
    const ovLines = doc.splitTextToSize(overviewMsg, cw - 16);
    doc.text(ovLines, m + 8, y + 16);

    // ═══════════════════════════════════════════════════════════════════════════
    // PAGE 2: BALANCE SHEET & NET WORTH BREAKDOWN
    // ═══════════════════════════════════════════════════════════════════════════
    doc.addPage();
    drawPageHeader(doc, client.name, dateStr, consultantName, pw, m);
    y = 46;

    y = sectionTitle(doc, 'NET WORTH & BALANCE SHEET', y, m, pw);

    const nwHalf = (cw - 8) / 2;
    const nwLeftX = m;
    const nwRightX = m + nwHalf + 8;

    // Left: Assets
    let nwLy = y;
    const nwLxs = [nwLeftX + 3, nwLeftX + nwHalf - 3];
    font(doc, 'bold', 10, C.accent);
    doc.text('Assets (Current & Liquid)', nwLeftX, nwLy);
    nwLy += 6;
    nwLy = tRow(doc, ['Asset Category', 'Amount'], nwLxs, nwLy, true, false, nwLeftX, nwLeftX + nwHalf);
    const nwAssetRows: [string, number][] = [
        ['Savings (Cash)', snapshot.assets.cashSavings],
        ['Property Value', snapshot.assets.propertyValue],
        ['CPF (OA/SA/RA/MA)', snapshot.assets.cpfOA + snapshot.assets.cpfSA + snapshot.assets.cpfRA + snapshot.assets.cpfMA],
        ['SRS Account', snapshot.assets.srs],
        ['Business Equity', snapshot.assets.business],
        ['Unit Trust Portfolios', snapshot.assets.unitTrust],
        ['Stock & Securities', snapshot.assets.stock],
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
    doc.text('Liabilities (Current & Mortgages)', nwRightX, nwRy);
    nwRy += 6;
    nwRy = tRow(doc, ['Liability Type', 'Amount'], nwRxs, nwRy, true, false, nwRightX, pw - m);
    const nwLiabRows: [string, number][] = [
        ['Mortgage Loan', snapshot.liabilities.mortgage],
        ['Automobile Loan', snapshot.liabilities.automobileLoan],
        ['Education Loan', snapshot.liabilities.educationLoan],
        ['Credit Loan', snapshot.liabilities.creditLoan],
        ['Others', snapshot.liabilities.others],
    ].filter(([, v]) => (v as number) > 0) as [string, number][];
    if (nwLiabRows.length === 0) {
        nwRy = tRow(doc, ['No liabilities recorded', '$0'], nwRxs, nwRy, false, false, nwRightX, pw - m);
    }
    nwLiabRows.forEach(([label, val]) => {
        nwRy = tRow(doc, [label, formatCurrency(val)], nwRxs, nwRy, false, false, nwRightX, pw - m);
    });
    nwRy = tRow(doc, ['Total Liabilities', formatCurrency(totalDebt)], nwRxs, nwRy, false, true, nwRightX, pw - m);

    y = Math.max(nwLy, nwRy) + 12;

    // Net worth callout
    const nwPositive = netWorth.netWorth >= 0;
    doc.setFillColor(nwPositive ? 240 : 254, nwPositive ? 253 : 242, nwPositive ? 244 : 242);
    doc.roundedRect(m, y, cw, 22, 2, 2, 'F');
    doc.setFillColor((nwPositive ? C.green : C.red)[0], (nwPositive ? C.green : C.red)[1], (nwPositive ? C.green : C.red)[2]);
    doc.roundedRect(m, y, 3, 22, 1, 1, 'F');
    font(doc, 'normal', 8, C.muted);
    doc.text('NET WORTH POSITION (TOTAL ASSETS − TOTAL LIABILITIES)', m + 8, y + 7);
    font(doc, 'bold', 14, (nwPositive ? C.green : C.red) as unknown as RGB);
    doc.text(formatCurrency(netWorth.netWorth), m + 8, y + 16);

    // ═══════════════════════════════════════════════════════════════════════════
    // PAGE 3: CASH FLOW & BUDGET ANALYSIS
    // ═══════════════════════════════════════════════════════════════════════════
    doc.addPage();
    drawPageHeader(doc, client.name, dateStr, consultantName, pw, m);
    y = 46;

    y = sectionTitle(doc, 'CASH FLOW & BUDGET ANALYSIS', y, m, pw);

    // Donut chart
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

    font(doc, 'bold', 12, C.dark);
    doc.text(`${Math.round(savPct)}%`, donutCx, donutCy + 1, { align: 'center' });
    font(doc, 'normal', 7, C.muted);
    doc.text('Surplus', donutCx, donutCy + 6, { align: 'center' });

    const legendY = donutCy + donutR + 7;
    doc.setFillColor(C.green[0], C.green[1], C.green[2]);
    doc.circle(m + 10, legendY - 1, 2, 'F');
    font(doc, 'normal', 8, C.body);
    doc.text(`Surplus ${Math.round(savPct)}%`, m + 14, legendY);

    doc.setFillColor(C.amber[0], C.amber[1], C.amber[2]);
    doc.circle(m + 42, legendY - 1, 2, 'F');
    font(doc, 'normal', 8, C.body);
    doc.text(`Expenses ${Math.round(expPct)}%`, m + 46, legendY);

    // Right side expense categories
    const barX = m + 78;
    const barW = cw - 82;
    let barY = y + 2;

    font(doc, 'bold', 10, C.accent);
    doc.text('Top Monthly Expense Categories', barX, barY);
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

    y += 65;

    // Cash flow summary table
    const cfXs = [m + 3, pw - m - 3];
    y = tRow(doc, ['Cash Flow Item', 'Monthly Amount'], cfXs, y, true, false, m, pw - m);
    y = tRow(doc, ['Total Monthly Income', `${formatCurrency(Math.round(income / 12))}/mth`], cfXs, y, false, false, m, pw - m);
    y = tRow(doc, ['Total Monthly Expenses', `${formatCurrency(Math.round(expenses / 12))}/mth`], cfXs, y, false, false, m, pw - m);
    y = tRow(doc, ['Net Monthly Cash Flow', `${formatCurrency(Math.round(netSavings / 12))}/mth`], cfXs, y, false, true, m, pw - m);

    // ═══════════════════════════════════════════════════════════════════════════
    // PAGE 4: PROTECTION & RISK MANAGEMENT
    // ═══════════════════════════════════════════════════════════════════════════
    doc.addPage();
    drawPageHeader(doc, client.name, dateStr, consultantName, pw, m);
    y = 46;

    y = sectionTitle(doc, 'PROTECTION & RISK MANAGEMENT', y, m, pw);

    const isProtShort = gaps.protectionGap > 0;
    const protC = isProtShort ? C.red : C.green;

    doc.setFillColor(isProtShort ? 254 : 240, isProtShort ? 242 : 253, isProtShort ? 242 : 244);
    doc.roundedRect(m, y, cw, 16, 2, 2, 'F');
    doc.setFillColor(protC[0], protC[1], protC[2]);
    doc.roundedRect(m, y, 3, 16, 1, 1, 'F');
    font(doc, 'normal', 8, C.muted);
    doc.text('PROTECTION OVERALL STATUS', m + 8, y + 6);
    font(doc, 'bold', 13, protC as unknown as RGB);
    doc.text(`${isProtShort ? 'SHORTFALL' : 'SURPLUS'}: ${formatCurrency(Math.abs(gaps.protectionGap))}`, m + 8, y + 13);
    y += 22;

    // Protection breakdown table
    const pb = gaps.protectionBreakdown;
    const pxs = [m + 4, pw - m - 4];
    y = tRow(doc, ['Protection Pillar', 'Coverage Amount'], pxs, y, true, false, m, pw - m);
    y = tRow(doc, ['Death / Life Sum Assured', formatCurrency(Math.round(pb.deathSA))], pxs, y, false, false, m, pw - m);
    y = tRow(doc, ['Total Permanent Disability (TPD)', formatCurrency(Math.round(pb.tpdSA))], pxs, y, false, false, m, pw - m);
    y = tRow(doc, ['Critical Illness (CI)', formatCurrency(Math.round(pb.criticalIllnessSA))], pxs, y, false, false, m, pw - m);
    y = tRow(doc, ['Personal Accident (PA)', formatCurrency(Math.round(pb.accidentalSA))], pxs, y, false, false, m, pw - m);
    y = tRow(doc, ['Disability Income (Monthly)', formatCurrency(Math.round(pb.disabilityIncomeSA))], pxs, y, false, false, m, pw - m);
    y = tRow(doc, ['Total Coverage Needed', formatCurrency(Math.round(pb.totalNeed))], pxs, y, false, true, m, pw - m);
    y = tRow(doc, ['Current Insurance Coverage', formatCurrency(gaps.currentCoverage)], pxs, y, false, false, m, pw - m);
    y = tRow(doc, [isProtShort ? 'Net Protection Shortfall' : 'Protection Surplus', formatCurrency(Math.abs(gaps.protectionGap))], pxs, y, false, true, m, pw - m);

    // Current Insurance Cards
    y += 8;
    font(doc, 'bold', 10, C.accent);
    doc.text('Current Medical & Accident Policy Status', m, y);
    y += 6;

    const hasHospital = snapshot.insurance.hospitalisationPlan || analysis.protection.hasISP === 'yes';
    const hasPA = analysis.protection.hasPA === 'yes';

    const insW = (cw - 8) / 2;
    // Hospital card
    doc.setFillColor(hasHospital ? 240 : 254, hasHospital ? 253 : 242, hasHospital ? 244 : 242);
    doc.roundedRect(m, y, insW, 18, 1.5, 1.5, 'F');
    font(doc, 'normal', 8, C.muted);
    doc.text('Integrated Shield Plan (Hospitalisation)', m + 4, y + 6);
    font(doc, 'bold', 10, (hasHospital ? C.green : C.red) as unknown as RGB);
    doc.text(hasHospital ? 'Covered' : 'Not Covered (Action Recommended)', m + 4, y + 14);

    // PA card
    const paX = m + insW + 8;
    doc.setFillColor(hasPA ? 240 : 254, hasPA ? 253 : 242, hasPA ? 244 : 242);
    doc.roundedRect(paX, y, insW, 18, 1.5, 1.5, 'F');
    font(doc, 'normal', 8, C.muted);
    doc.text('Personal Accident Coverage', paX + 4, y + 6);
    font(doc, 'bold', 10, (hasPA ? C.green : C.amber) as unknown as RGB);
    doc.text(hasPA ? 'Covered' : 'Not Covered', paX + 4, y + 14);

    // ═══════════════════════════════════════════════════════════════════════════
    // PAGE 5: RETIREMENT PLANNING & RECOMMENDATIONS
    // ═══════════════════════════════════════════════════════════════════════════
    doc.addPage();
    drawPageHeader(doc, client.name, dateStr, consultantName, pw, m);
    y = 46;

    y = sectionTitle(doc, 'RETIREMENT PLANNING & RECOMMENDATIONS', y, m, pw);

    const isRetShort = gaps.retirementGap > 0;
    const retC = isRetShort ? C.red : C.green;

    // Status card
    doc.setFillColor(isRetShort ? 254 : 240, isRetShort ? 242 : 253, isRetShort ? 242 : 244);
    doc.roundedRect(m, y, cw, 16, 2, 2, 'F');
    doc.setFillColor(retC[0], retC[1], retC[2]);
    doc.roundedRect(m, y, 3, 16, 1, 1, 'F');
    font(doc, 'normal', 8, C.muted);
    doc.text('RETIREMENT READINESS STATUS', m + 8, y + 6);
    font(doc, 'bold', 13, retC as unknown as RGB);
    doc.text(`${isRetShort ? 'SHORTFALL' : 'SURPLUS'}: ${formatCurrency(Math.abs(gaps.retirementGap))}`, m + 8, y + 13);
    y += 20;

    // Retirement calculations table
    const rtxs = [m + 3, pw - m - 3];
    y = tRow(doc, ['Retirement Metric / Component', 'Value'], rtxs, y, true, false, m, pw - m);
    y = tRow(doc, ['Target Retirement Age', `${analysis.retirement.targetRetirementAge || 65} years old (${gaps.retirementBreakdown.yearsToRetirement} yrs left)`], rtxs, y, false, false, m, pw - m);
    y = tRow(doc, ['Desired Monthly Income (PV)', formatCurrency(analysis.retirement.monthlyRetirementIncome)], rtxs, y, false, false, m, pw - m);
    y = tRow(doc, ['Inflation-Adjusted Monthly Income (FV)', formatCurrency(Math.round(gaps.retirementBreakdown.monthlyIncomeAdjusted))], rtxs, y, false, false, m, pw - m);
    y = tRow(doc, ['Total Retirement Amount Needed', formatCurrency(gaps.retirementBreakdown.totalCorpusNeeded)], rtxs, y, false, true, m, pw - m);
    y = tRow(doc, ['Current Investable Assets', formatCurrency(gaps.currentInvestableAssets)], rtxs, y, false, false, m, pw - m);
    y = tRow(doc, [isRetShort ? 'Retirement Shortfall' : 'Retirement Surplus', formatCurrency(Math.abs(gaps.retirementGap))], rtxs, y, false, true, m, pw - m);

    y += 8;

    // CPF Retirement Readiness
    const cpfStatus = calculateCPFRetirementStatus(snapshot);
    font(doc, 'bold', 10, C.accent);
    doc.text('CPF Retirement Readiness Benchmarks', m, y);
    y += 6;
    const cpfTier = cpfStatus.tier;
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(m, y, cw, 14, 2, 2, 'F');
    font(doc, 'normal', 9, C.body);
    const totalCPF = snapshot.assets.cpfOA + snapshot.assets.cpfSA + snapshot.assets.cpfRA + snapshot.assets.cpfMA;
    doc.text(`Total CPF Balances (OA+SA+RA+MA): ${formatCurrency(totalCPF)}  ·  Achieved Benchmark: `, m + 6, y + 9);
    font(doc, 'bold', 9, (cpfTier !== 'Below BRS' ? C.green : C.amber) as unknown as RGB);
    doc.text(cpfTier, m + 130, y + 9);

    y += 20;

    // Recommended Monthly Savings Box
    const roiScenariosArr = calculateRecommendedBudgetAtRates(
        Math.max(0, gaps.retirementGap),
        gaps.retirementBreakdown.yearsToRetirement,
        [0.05, 4, 8]
    );
    const consAmt = roiScenariosArr[0]?.monthlyAmount || 0;
    const modAmt = roiScenariosArr[1]?.monthlyAmount || 0;
    const aggAmt = roiScenariosArr[2]?.monthlyAmount || 0;

    doc.setFillColor(239, 246, 255);
    doc.setDrawColor(C.primary[0], C.primary[1], C.primary[2]);
    doc.setLineWidth(0.6);
    doc.roundedRect(m, y, cw, 22, 2, 2, 'FD');
    font(doc, 'bold', 10, C.primary);
    doc.text('Recommended Monthly Savings to Close Gap', m + 6, y + 7);
    font(doc, 'normal', 9, C.body);
    doc.text(`Conservative (0.05%): ${formatCurrency(Math.round(consAmt))}/mth   ·   Moderate (4%): ${formatCurrency(Math.round(modAmt))}/mth   ·   Aggressive (8%): ${formatCurrency(Math.round(aggAmt))}/mth`, m + 6, y + 16);

    y += 28;

    // Advisor Notes & Action Items
    if (consultantNotes.retirement || consultantNotes.action) {
        font(doc, 'bold', 10, C.accent);
        doc.text('Advisor Action Plan Notes', m, y);
        y += 6;
        font(doc, 'normal', 9, C.body);
        const notesText = consultantNotes.action.trim() || consultantNotes.retirement.trim() || 'Review portfolio performance annually and adjust regular savings contributions.';
        const nLines = doc.splitTextToSize(notesText, cw - 6);
        doc.text(nLines, m + 3, y);
        y += nLines.length * 5 + 8;
    }

    // Advisor Sign-off Block
    font(doc, 'bold', 9, C.muted);
    doc.text(`Prepared by: ${consultantName.trim() || 'Financial Advisor'}`, m, y);
    doc.text(`One Affinity Advisory Platform  ·  Date: ${dateStr}`, pw - m, y, { align: 'right' });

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
            ? `Advisor: ${consultantName.trim()}  ·  Page ${i} of ${totalPages}`
            : `Page ${i} of ${totalPages}`;
        doc.text(footerRight, pw - m, fY, { align: 'right' });
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // SAVE
    const filename = `AP_Report_${client.name.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`;
    const blob = doc.output('blob');
    return { blob, filename };
}
