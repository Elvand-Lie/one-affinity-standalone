'use client';

import { useMemo, useState } from 'react';
import { Client, FinancialSnapshot, NeedsAnalysis } from '@/lib/mock-data';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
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
    totalAssets as sumAssets,
    totalLiabilities as sumLiabilities,
    formatCurrency,
    getAge,
} from '@/lib/calculations';
import { generatePDFReport } from '@/lib/generate-pdf';
import {
    Shield,
    Landmark,
    TrendingUp,
    AlertTriangle,
    CheckCircle,
    MessageCircle,
    FileDown,
    PiggyBank,
    Target,
    Calendar,
    Wallet,
    HeartPulse,
    ArrowDownRight,
    ArrowUpRight,
    Scale,
    Receipt,
    Info,
    Sparkles,
    Send,
    Loader2,
} from 'lucide-react';

interface ReportTabProps {
    client: Client;
    snapshot: FinancialSnapshot;
    analysis: NeedsAnalysis;
    consultantNotes: string;
    consultantName?: string;
}

/* ─── Cash Flow Donut ─────────────────────────────────────────────────────── */
function CashFlowDonut({ expensesPercent, surplusPercent }: { expensesPercent: number; surplusPercent: number }) {
    const clampedExpenses = Math.max(0, Math.min(100, expensesPercent));
    const clampedSurplus = Math.max(0, Math.min(100, surplusPercent));
    const size = 160;
    const strokeWidth = 28;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    const expensesDash = (clampedExpenses / 100) * circumference;
    const surplusDash = (clampedSurplus / 100) * circumference;

    return (
        <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#f1f5f9" strokeWidth={strokeWidth} />
                <circle
                    cx={size / 2} cy={size / 2} r={radius}
                    fill="none" strokeWidth={strokeWidth}
                    stroke="url(#expensesGrad)"
                    strokeDasharray={`${expensesDash} ${circumference - expensesDash}`}
                    strokeDashoffset={0}
                    strokeLinecap="round"
                    className="transition-all duration-700"
                />
                <circle
                    cx={size / 2} cy={size / 2} r={radius}
                    fill="none" strokeWidth={strokeWidth}
                    stroke="url(#surplusGrad)"
                    strokeDasharray={`${surplusDash} ${circumference - surplusDash}`}
                    strokeDashoffset={-expensesDash}
                    strokeLinecap="round"
                    className="transition-all duration-700"
                />
                <defs>
                    <linearGradient id="expensesGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#f97316" />
                        <stop offset="100%" stopColor="#ef4444" />
                    </linearGradient>
                    <linearGradient id="surplusGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-surface-900">{Math.round(clampedSurplus)}%</span>
                <span className="text-[10px] font-medium text-surface-400 uppercase tracking-wider">Surplus</span>
            </div>
        </div>
    );
}

/* ─── Progress Bar Helper ─────────────────────────────────────────────────── */
function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
    const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
    return (
        <div className="w-full h-2.5 bg-surface-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
        </div>
    );
}

/* ─── Breakdown row list (label + amount, sorted desc, non-zero) ──────────── */
function BreakdownList({ items, max, barColor }: { items: { label: string; value: number }[]; max: number; barColor: string }) {
    const rows = items.filter((i) => i.value > 0).sort((a, b) => b.value - a.value);
    if (rows.length === 0) {
        return <p className="text-sm text-surface-400 italic">No entries recorded.</p>;
    }
    return (
        <div className="space-y-3">
            {rows.map((item) => (
                <div key={item.label}>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="text-surface-500">{item.label}</span>
                        <span className="font-semibold text-surface-700">{formatCurrency(item.value)}</span>
                    </div>
                    <ProgressBar value={item.value} max={max} color={barColor} />
                </div>
            ))}
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
export default function ReportTab({ client, snapshot, analysis, consultantNotes, consultantName = 'Consultant' }: ReportTabProps) {
    const [editableConsultantName, setEditableConsultantName] = useState(consultantName);
    const [remarks, setRemarks] = useState('');
    const currentAge = getAge(client.dob);
    const gaps = useMemo(() => calculateGaps(snapshot, analysis, currentAge), [snapshot, analysis, currentAge]);
    const netWorth = useMemo(() => calculateNetWorth(snapshot), [snapshot]);
    const cashFlow = useMemo(() => calculateCashFlow(snapshot), [snapshot]);
    const cpfStatus = useMemo(() => calculateCPFRetirementStatus(snapshot), [snapshot]);
    const recommendedBudget = useMemo(
        () => calculateRecommendedBudget(
            Math.max(0, gaps.retirementGap),
            gaps.retirementBreakdown.yearsToRetirement,
            analysis.retirement.roiRate
        ),
        [gaps, analysis.retirement.roiRate]
    );
    const roiScenarios = useMemo(
        () => calculateRecommendedBudgetAtRates(
            Math.max(0, gaps.retirementGap),
            gaps.retirementBreakdown.yearsToRetirement
        ),
        [gaps]
    );

    // Asset / liability / income / expense breakdowns for display
    const assetItems = [
        { label: 'Savings (Cash)', value: snapshot.assets.cashSavings },
        { label: 'Property', value: snapshot.assets.propertyValue },
        { label: 'CPF (OA)', value: snapshot.assets.cpfOA },
        { label: 'CPF (SA)', value: snapshot.assets.cpfSA },
        { label: 'CPF (RA)', value: snapshot.assets.cpfRA },
        { label: 'CPF (Medisave)', value: snapshot.assets.cpfMA },
        { label: 'SRS', value: snapshot.assets.srs },
        { label: 'Business', value: snapshot.assets.business },
        { label: 'Life Insurance Cash Value', value: snapshot.assets.lifeInsuranceCashValue },
        { label: 'Unit Trust', value: snapshot.assets.unitTrust },
        { label: 'Stock', value: snapshot.assets.stock },
        { label: 'Others', value: snapshot.assets.others },
    ];
    const liabilityItems = [
        { label: 'Mortgage Loan', value: snapshot.liabilities.mortgage },
        { label: 'Automobile Loan', value: snapshot.liabilities.automobileLoan },
        { label: 'Education Loan', value: snapshot.liabilities.educationLoan },
        { label: 'Credit Loan', value: snapshot.liabilities.creditLoan },
        { label: 'Others', value: snapshot.liabilities.others },
    ];
    const incomeItems = [
        { label: 'Employment (less CPF)', value: snapshot.income.employment },
        { label: 'Business', value: snapshot.income.business },
        { label: 'Investment Income', value: snapshot.income.investmentIncome },
        { label: 'Dividends', value: snapshot.income.dividends },
        { label: 'Rental', value: snapshot.income.rental },
        { label: 'Others', value: snapshot.income.others },
    ];
    const expenseItems = [
        { label: 'Liabilities', value: snapshot.expenses.liabilities },
        { label: 'Insurance Premiums', value: snapshot.expenses.insurancePremiums },
        { label: 'CPF Contribution', value: snapshot.expenses.cpf },
        { label: 'Debt Repayment', value: snapshot.expenses.debtRepayment },
        { label: 'Rental', value: snapshot.expenses.rental },
        { label: 'Personal', value: snapshot.expenses.personal },
        { label: 'Dependent', value: snapshot.expenses.dependent },
        { label: 'Income Tax', value: snapshot.expenses.incomeTax },
        { label: 'Others', value: snapshot.expenses.others },
    ];

    const phoneClean = client.phone.replace(/\s/g, '').replace('+', '');
    const whatsappText = encodeURIComponent(
        `📊 Financial Report Summary for ${client.name}\n\n` +
        `🏦 Net Worth: ${formatCurrency(netWorth.netWorth)}\n` +
        `   • Total Assets: ${formatCurrency(netWorth.totalAssets)}\n` +
        `   • Total Liabilities: ${formatCurrency(netWorth.totalLiabilities)}\n\n` +
        `💰 Annual Cash Flow: ${formatCurrency(cashFlow.netCashFlow)}\n` +
        `   • Income: ${formatCurrency(cashFlow.totalIncome)}/yr\n` +
        `   • Expenses: ${formatCurrency(cashFlow.totalExpenses)}/yr\n\n` +
        `🎯 Retirement Gap: ${formatCurrency(gaps.retirementGap)}\n` +
        `🛡️ Protection Gap: ${formatCurrency(gaps.protectionGap)}\n` +
        `💡 Recommended Monthly Savings: ${formatCurrency(Math.round(recommendedBudget))}\n` +
        (remarks.trim() ? `\n📝 Remarks: ${remarks.trim()}\n` : ``) +
        (editableConsultantName.trim() ? `\n— ${editableConsultantName.trim()}\n` : `\n`) +
        `Let me know if you'd like to discuss this further! 🙏`
    );
    const whatsappUrl = `https://wa.me/${phoneClean}?text=${whatsappText}`;

    // WhatsApp PDF Sharing state
    const [sharing, setSharing] = useState(false);
    const [shareStatus, setShareStatus] = useState<string | null>(null);

    const handleShareViaWhatsApp = async () => {
        setSharing(true);
        setShareStatus(null);
        try {
            const result = generatePDFReport(
                client,
                snapshot,
                analysis,
                { overview: consultantNotes || '', protection: '', retirement: '', action: '' },
                editableConsultantName.trim() || 'Consultant',
                remarks.trim()
            );

            if (!result?.blob) {
                throw new Error('Failed to generate report PDF');
            }

            const filename = result.filename || `Report_${client.name.replace(/\s+/g, '_')}.pdf`;
            const file = new File([result.blob], filename, { type: 'application/pdf' });
            const shareMessage = `Hi ${client.name}, here is your Financial Report from ${editableConsultantName.trim() || 'One Affinity'}.`;

            // Check if Web Share API with file support is available
            if (
                typeof navigator !== 'undefined' &&
                typeof navigator.share === 'function' &&
                typeof navigator.canShare === 'function' &&
                navigator.canShare({ files: [file] })
            ) {
                try {
                    await navigator.share({
                        files: [file],
                        title: `Financial Report - ${client.name}`,
                        text: shareMessage,
                    });
                    setShareStatus('Report shared successfully via native share.');
                    setTimeout(() => setShareStatus(null), 3000);
                    return;
                } catch (shareErr) {
                    if (shareErr instanceof Error && shareErr.name === 'AbortError') {
                        return; // User dismissed share sheet
                    }
                    console.warn('Native share failed, falling back to download + WhatsApp:', shareErr);
                }
            }

            // Fallback: download PDF locally and open WhatsApp with attachment reminder
            const blobUrl = URL.createObjectURL(result.blob);
            try {
                sessionStorage.setItem('lastReportBlobUrl', blobUrl);
                sessionStorage.setItem('lastReportName', filename);
                sessionStorage.setItem('lastReportDate', new Date().toISOString());
            } catch {}

            const a = document.createElement('a');
            a.href = blobUrl;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            const fallbackText = encodeURIComponent(
                `Hi ${client.name},\n\n` +
                `Here is your Financial Report summary:\n\n` +
                `🏦 Net Worth: ${formatCurrency(netWorth.netWorth)}\n` +
                `💰 Annual Cash Flow: ${formatCurrency(cashFlow.netCashFlow)}\n` +
                `🎯 Retirement Gap: ${formatCurrency(gaps.retirementGap)}\n` +
                `🛡️ Protection Gap: ${formatCurrency(gaps.protectionGap)}\n` +
                `💡 Recommended Monthly Savings: ${formatCurrency(Math.round(recommendedBudget))}\n` +
                (remarks.trim() ? `\n📝 Remarks: ${remarks.trim()}\n` : ``) +
                (editableConsultantName.trim() ? `\n— ${editableConsultantName.trim()}\n\n` : `\n`) +
                `📎 (PDF report has been downloaded to your device — please attach ${filename} here to view the complete breakdown).`
            );
            const fallbackWhatsappUrl = `https://wa.me/${phoneClean}?text=${fallbackText}`;
            window.open(fallbackWhatsappUrl, '_blank', 'noopener,noreferrer');
            setShareStatus(`PDF downloaded (${filename}). WhatsApp opened — please attach the PDF in chat.`);
            setTimeout(() => setShareStatus(null), 5000);
        } catch (err) {
            console.error('Share via WhatsApp error:', err);
            setShareStatus('Failed to generate or share report.');
        } finally {
            setSharing(false);
        }
    };

    // AI Follow-up state
    const [followUpMessages, setFollowUpMessages] = useState<{ tone: string; message: string }[]>([]);
    const [followUpLoading, setFollowUpLoading] = useState(false);
    const [followUpError, setFollowUpError] = useState<string | null>(null);

    // Sub-tab navigation
    type ReportSubTab = 'networth' | 'cashflow' | 'retirement' | 'protection';
    const [activeSubTab, setActiveSubTab] = useState<ReportSubTab>('networth');

    const handleGenerateFollowUps = async () => {
        setFollowUpLoading(true);
        setFollowUpError(null);
        try {
            const res = await fetch('/api/generate-followup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    netWorth: netWorth.netWorth,
                    totalAssets: netWorth.totalAssets,
                    totalLiabilities: netWorth.totalLiabilities,
                    annualIncome: cashFlow.totalIncome,
                    annualExpenses: cashFlow.totalExpenses,
                    netCashFlow: cashFlow.netCashFlow,
                    protectionGap: gaps.protectionGap,
                    retirementGap: gaps.retirementGap,
                    recommendedMonthlySavings: Math.round(recommendedBudget),
                }),
            });
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            setFollowUpMessages(data.messages || []);
        } catch (err) {
            console.error('Failed to generate follow-ups:', err);
            setFollowUpError('Failed to generate messages. Please try again.');
        } finally {
            setFollowUpLoading(false);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">

            {/* ═══ SUB-TAB NAVIGATION ═══ */}
            <div className="flex items-center gap-1 p-1 bg-surface-100 rounded-xl">
                {([
                    { key: 'networth' as ReportSubTab, label: 'Net Worth', icon: Scale },
                    { key: 'cashflow' as ReportSubTab, label: 'Cash Flow', icon: Wallet },
                    { key: 'retirement' as ReportSubTab, label: 'Retirement', icon: Landmark },
                    { key: 'protection' as ReportSubTab, label: 'Protection', icon: Shield },
                ]).map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveSubTab(tab.key)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all duration-200 ${
                            activeSubTab === tab.key
                                ? 'bg-white text-primary-700 shadow-sm'
                                : 'text-surface-500 hover:text-surface-700'
                        }`}
                    >
                        <tab.icon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* ═══ TAB: NET WORTH ═══ */}
            {activeSubTab === 'networth' && snapshot.includeNetWorth && (<>

            {/* Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    { label: 'Total Assets', value: formatCurrency(netWorth.totalAssets), icon: Landmark, color: 'text-teal-600 bg-teal-50' },
                    { label: 'Total Liabilities', value: formatCurrency(netWorth.totalLiabilities), icon: Receipt, color: 'text-red-600 bg-red-50' },
                    { label: 'Net Worth', value: formatCurrency(netWorth.netWorth), icon: Scale, color: netWorth.netWorth >= 0 ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50' },
                ].map((card) => (
                    <Card key={card.label} className="!p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.color}`}>
                                <card.icon className="w-4 h-4" />
                            </div>
                        </div>
                        <p className="text-xs text-surface-400 uppercase tracking-wider">{card.label}</p>
                        <p className="text-xl font-bold text-surface-900 mt-0.5">{card.value}</p>
                    </Card>
                ))}
            </div>

            {/* Breakdown */}
            <Card>
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center">
                        <PiggyBank className="w-5 h-5 text-teal-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-surface-900">Net Worth Breakdown</h3>
                        <p className="text-sm text-surface-400">What you own versus what you owe</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <ArrowUpRight className="w-4 h-4 text-teal-500" />
                            <h4 className="text-sm font-semibold text-surface-700">Assets</h4>
                            <span className="ml-auto text-sm font-bold text-teal-700">{formatCurrency(netWorth.totalAssets)}</span>
                        </div>
                        <BreakdownList items={assetItems} max={sumAssets(snapshot)} barColor="bg-teal-500" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <ArrowDownRight className="w-4 h-4 text-red-500" />
                            <h4 className="text-sm font-semibold text-surface-700">Liabilities</h4>
                            <span className="ml-auto text-sm font-bold text-red-600">{formatCurrency(netWorth.totalLiabilities)}</span>
                        </div>
                        <BreakdownList items={liabilityItems} max={Math.max(1, sumLiabilities(snapshot))} barColor="bg-red-400" />
                    </div>
                </div>

                <div className={`mt-6 p-4 rounded-xl flex items-center justify-between ${netWorth.netWorth >= 0 ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'}`}>
                    <span className="text-sm font-semibold text-surface-600">Net Worth (Assets − Liabilities)</span>
                    <span className={`text-2xl font-bold ${netWorth.netWorth >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>{formatCurrency(netWorth.netWorth)}</span>
                </div>
            </Card>

            </>)}

            {activeSubTab === 'networth' && !snapshot.includeNetWorth && (
                <Card>
                    <div className="text-center py-10 text-surface-400">
                        <Scale className="w-8 h-8 mx-auto mb-3 opacity-40" />
                        <p className="text-sm">Net Worth analysis is turned off for this review.</p>
                        <p className="text-xs mt-1 opacity-70">Enable it in the Report Input tab to include it here.</p>
                    </div>
                </Card>
            )}

            {/* ═══ TAB: CASH FLOW ═══ */}
            {activeSubTab === 'cashflow' && snapshot.includeCashFlow && (<>

            {/* Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    { label: 'Annual Income', value: formatCurrency(cashFlow.totalIncome), icon: ArrowUpRight, color: 'text-emerald-600 bg-emerald-50' },
                    { label: 'Annual Expenses', value: formatCurrency(cashFlow.totalExpenses), icon: ArrowDownRight, color: 'text-orange-600 bg-orange-50' },
                    { label: 'Net Cash Flow', value: formatCurrency(cashFlow.netCashFlow), icon: Wallet, color: cashFlow.netCashFlow >= 0 ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50' },
                ].map((card) => (
                    <Card key={card.label} className="!p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.color}`}>
                                <card.icon className="w-4 h-4" />
                            </div>
                        </div>
                        <p className="text-xs text-surface-400 uppercase tracking-wider">{card.label}</p>
                        <p className="text-xl font-bold text-surface-900 mt-0.5">{card.value}</p>
                    </Card>
                ))}
            </div>

            {/* Donut + breakdown */}
            <Card>
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                        <Wallet className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-surface-900">Income vs Expenses</h3>
                        <p className="text-sm text-surface-400">Annual cash flow distribution</p>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-8">
                    <CashFlowDonut
                        expensesPercent={cashFlow.totalIncome > 0 ? (cashFlow.totalExpenses / cashFlow.totalIncome) * 100 : 0}
                        surplusPercent={cashFlow.surplusPercent}
                    />
                    <div className="flex-1 space-y-4 w-full">
                        <div className="flex items-center gap-6 mb-4">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-sm bg-gradient-to-br from-orange-500 to-red-500" />
                                <span className="text-sm text-surface-500">Expenses ({Math.round(cashFlow.totalIncome > 0 ? (cashFlow.totalExpenses / cashFlow.totalIncome) * 100 : 0)}%)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-sm bg-gradient-to-br from-emerald-500 to-emerald-600" />
                                <span className="text-sm text-surface-500">Surplus ({Math.round(cashFlow.surplusPercent)}%)</span>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                            <div>
                                <h4 className="text-xs font-semibold text-surface-600 uppercase tracking-wider mb-2">Income</h4>
                                <BreakdownList items={incomeItems} max={Math.max(1, cashFlow.totalIncome)} barColor="bg-emerald-500" />
                            </div>
                            <div>
                                <h4 className="text-xs font-semibold text-surface-600 uppercase tracking-wider mb-2">Expenses</h4>
                                <BreakdownList items={expenseItems} max={Math.max(1, cashFlow.totalExpenses)} barColor="bg-orange-500" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-6 pt-5 border-t border-surface-100 grid grid-cols-3 gap-4 text-center">
                    <div>
                        <p className="text-xs text-surface-400 uppercase tracking-wider">Income</p>
                        <p className="text-lg font-bold text-surface-900 mt-1">{formatCurrency(cashFlow.totalIncome)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-surface-400 uppercase tracking-wider">Expenses</p>
                        <p className="text-lg font-bold text-orange-600 mt-1">{formatCurrency(cashFlow.totalExpenses)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-surface-400 uppercase tracking-wider">Surplus</p>
                        <p className={`text-lg font-bold mt-1 ${cashFlow.netCashFlow >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{formatCurrency(cashFlow.netCashFlow)}</p>
                    </div>
                </div>
            </Card>

            </>)}

            {activeSubTab === 'cashflow' && !snapshot.includeCashFlow && (
                <Card>
                    <div className="text-center py-10 text-surface-400">
                        <Wallet className="w-8 h-8 mx-auto mb-3 opacity-40" />
                        <p className="text-sm">Cash Flow analysis is turned off for this review.</p>
                        <p className="text-xs mt-1 opacity-70">Enable it in the Report Input tab to include it here.</p>
                    </div>
                </Card>
            )}

            {/* ═══ TAB: RETIREMENT ═══ */}
            {activeSubTab === 'retirement' && (<>

            {/* ═══ RETIREMENT GAP ANALYSIS (client's favourite) ═══ */}
            <Card className={`border-l-4 ${gaps.retirementGap > 0 ? 'border-l-amber-500' : 'border-l-emerald-500'}`}>
                <div className="flex items-center gap-3 mb-2">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${gaps.retirementGap > 0 ? 'bg-amber-50' : 'bg-emerald-50'}`}>
                        <Landmark className={`w-5 h-5 ${gaps.retirementGap > 0 ? 'text-amber-600' : 'text-emerald-600'}`} />
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                            <h3 className="text-lg font-bold text-surface-900">Retirement Gap Analysis</h3>
                            <Badge variant={gaps.retirementGap > 0 ? 'warning' : 'success'} size="sm">
                                {gaps.retirementGap > 0 ? 'Shortfall' : 'On Track'}
                            </Badge>
                        </div>
                        <p className="text-sm text-surface-400">Ensuring you have sufficient funds for retirement</p>
                    </div>
                </div>

                {/* Status banner */}
                <div className={`mt-4 p-4 rounded-xl ${gaps.retirementGap > 0 ? 'bg-amber-50 border border-amber-200' : 'bg-emerald-50 border border-emerald-200'}`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-surface-500">Retirement Gap</p>
                            <p className={`text-3xl font-bold mt-1 ${gaps.retirementGap > 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                                {gaps.retirementGap > 0 ? '-' : '+'}{formatCurrency(Math.abs(gaps.retirementGap))}
                            </p>
                        </div>
                        {gaps.retirementGap > 0 ? (
                            <AlertTriangle className="w-10 h-10 text-amber-300" />
                        ) : (
                            <CheckCircle className="w-10 h-10 text-emerald-300" />
                        )}
                    </div>
                </div>

                {/* Timeline & calculations */}
                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left: Timeline breakdown */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-surface-700 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-surface-400" />
                            Retirement Timeline
                        </h4>
                        <div className="space-y-2.5">
                            {[
                                { label: 'Current Age', value: `${currentAge} years` },
                                { label: 'Target Retirement Age', value: `${analysis.retirement.targetRetirementAge} years` },
                                { label: 'Years to Retirement', value: `${gaps.retirementBreakdown.yearsToRetirement} years` },
                                { label: 'Retirement Duration', value: `${analysis.retirement.retirementDuration} years` },
                            ].map((item) => (
                                <div key={item.label} className="flex justify-between items-center py-1.5 border-b border-surface-50">
                                    <span className="text-sm text-surface-500">{item.label}</span>
                                    <span className="text-sm font-semibold text-surface-800">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right: Financial calculations */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-surface-700 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-surface-400" />
                            Retirement Goal Calculation
                        </h4>
                        <div className="space-y-2.5">
                            {[
                                { label: 'Monthly Retirement Income (PV)', value: formatCurrency(analysis.retirement.monthlyRetirementIncome) },
                                { label: 'Inflation-Adjusted (FV)', value: formatCurrency(Math.round(gaps.retirementBreakdown.monthlyIncomeAdjusted)) },
                                { label: 'Total Retirement Amount Needed', value: formatCurrency(gaps.retirementBreakdown.totalCorpusNeeded), bold: true },
                                { label: 'Current Investable Assets', value: formatCurrency(gaps.currentInvestableAssets) },
                            ].map((item) => (
                                <div key={item.label} className={`flex justify-between items-center py-1.5 border-b border-surface-50 ${item.bold ? 'font-bold' : ''}`}>
                                    <span className={`text-sm ${item.bold ? 'text-surface-700' : 'text-surface-500'}`}>{item.label}</span>
                                    <span className={`text-sm font-semibold ${item.bold ? 'text-surface-900' : 'text-surface-800'}`}>{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Investable asset composition */}
                <div className="mt-5 p-4 rounded-xl bg-blue-50/50 border border-blue-100">
                    <h4 className="text-sm font-semibold text-blue-800 mb-3">Investable Assets (retirement-eligible)</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'Cash & Savings', value: formatCurrency(snapshot.assets.cashSavings) },
                            { label: 'CPF OA + SA + RA', value: formatCurrency(snapshot.assets.cpfOA + snapshot.assets.cpfSA + snapshot.assets.cpfRA) },
                            { label: 'SRS', value: formatCurrency(snapshot.assets.srs) },
                            { label: 'Unit Trust + Stock', value: formatCurrency(snapshot.assets.unitTrust + snapshot.assets.stock) },
                        ].map((item) => (
                            <div key={item.label}>
                                <p className="text-xs text-blue-600">{item.label}</p>
                                <p className="text-base font-bold text-blue-900">{item.value}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* CPF Retirement Readiness (BRS / FRS / ERS) */}
                <div className="mt-5 p-4 rounded-xl bg-violet-50/50 border border-violet-100">
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-semibold text-violet-800">CPF Retirement Readiness</h4>
                        <Badge
                            variant={cpfStatus.tier === 'ERS' || cpfStatus.tier === 'FRS' ? 'success' : cpfStatus.tier === 'BRS' ? 'info' : 'warning'}
                            size="sm"
                        >
                            {cpfStatus.tier}
                        </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                        <div>
                            <p className="text-xs text-violet-600">CPF RA + SA</p>
                            <p className="text-base font-bold text-violet-900">{formatCurrency(cpfStatus.cpfRetirementSavings)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-violet-600">BRS</p>
                            <p className="text-base font-bold text-violet-900">{formatCurrency(CPF_BRS)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-violet-600">FRS</p>
                            <p className="text-base font-bold text-violet-900">{formatCurrency(CPF_FRS)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-violet-600">ERS</p>
                            <p className="text-base font-bold text-violet-900">{formatCurrency(CPF_ERS)}</p>
                        </div>
                    </div>
                    {/* Progress toward FRS */}
                    <div className="mb-2">
                        <div className="flex justify-between text-xs text-violet-600 mb-1">
                            <span>Progress to FRS</span>
                            <span>{Math.round(cpfStatus.percentOfFRS)}%</span>
                        </div>
                        <div className="w-full h-2 bg-violet-100 rounded-full overflow-hidden">
                            <div
                                className="h-full rounded-full bg-violet-500 transition-all duration-700"
                                style={{ width: `${cpfStatus.percentOfFRS}%` }}
                            />
                        </div>
                    </div>
                    {cpfStatus.nextTier ? (
                        <p className="text-xs text-violet-700">
                            {formatCurrency(cpfStatus.shortfallToNext)} more to reach {cpfStatus.nextTier.label} ({formatCurrency(cpfStatus.nextTier.target)}).
                        </p>
                    ) : (
                        <p className="text-xs text-violet-700">You&apos;ve reached the Enhanced Retirement Sum — the maximum CPF retirement tier.</p>
                    )}
                </div>

                {/* ROI Scenarios */}
                {gaps.retirementGap > 0 && (
                    <div className="mt-5">
                        <h4 className="text-sm font-semibold text-surface-700 mb-3">
                            Recommended Monthly Savings (by ROI Assumption)
                        </h4>
                        <div className="grid grid-cols-3 gap-3">
                            {roiScenarios.map((s) => (
                                <div
                                    key={s.rate}
                                    className={`p-4 rounded-xl border text-center transition-all ${
                                        s.rate === analysis.retirement.roiRate
                                            ? 'bg-primary-50 border-primary-300 ring-2 ring-primary-200'
                                            : 'bg-surface-50 border-surface-200'
                                    }`}
                                >
                                    <p className="text-xs text-surface-500 mb-1">at {s.rate}% ROI</p>
                                    <p className={`text-xl font-bold ${s.rate === analysis.retirement.roiRate ? 'text-primary-700' : 'text-surface-800'}`}>
                                        {formatCurrency(Math.round(s.monthlyAmount))}
                                    </p>
                                    <p className="text-xs text-surface-400 mt-1">/month</p>
                                    {s.rate === analysis.retirement.roiRate && (
                                        <Badge variant="info" size="sm" className="mt-2">Selected</Badge>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Assumptions */}
                <div className="mt-4 p-3 rounded-lg bg-surface-50 border border-surface-100 flex items-start gap-2">
                    <Info className="w-4 h-4 text-surface-400 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-surface-400">
                        Inflation: {analysis.retirement.inflationRate}% p.a. · ROI: {analysis.retirement.roiRate}% p.a. ·
                        Desired retirement income: {formatCurrency(analysis.retirement.monthlyRetirementIncome)}/mth.
                        Retirement goal uses Present Value of Annuity formula: PV = PMT × [(1 − (1+r)⁻ⁿ) / r].
                    </p>
                </div>
            </Card>

            {/* Recommended Monthly Budget (highlight) */}
            {gaps.retirementGap > 0 && (
                <Card className="gradient-primary text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                                <Target className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold">Recommended Monthly Savings</h3>
                                <p className="text-primary-200 text-sm">To close your retirement gap at {analysis.retirement.roiRate}% ROI</p>
                            </div>
                        </div>
                        <div className="text-center py-4">
                            <p className="text-4xl font-bold tracking-tight">
                                {formatCurrency(Math.round(recommendedBudget))}
                                <span className="text-lg font-normal text-primary-200 ml-1">/mth</span>
                            </p>
                            <p className="text-sm text-primary-200 mt-2">
                                Over {gaps.retirementBreakdown.yearsToRetirement} years ({gaps.retirementBreakdown.yearsToRetirement * 12} months)
                                to close {formatCurrency(Math.round(gaps.retirementGap))} gap
                            </p>
                        </div>
                        <div className="mt-4 grid grid-cols-3 gap-3 pt-4 border-t border-white/20">
                            {roiScenarios.map((s) => (
                                <div key={s.rate} className={`text-center p-2 rounded-lg ${s.rate === analysis.retirement.roiRate ? 'bg-white/15' : 'bg-white/5'}`}>
                                    <p className="text-xs text-primary-200">{s.rate}% ROI</p>
                                    <p className="text-sm font-bold">{formatCurrency(Math.round(s.monthlyAmount))}/mth</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>
            )}

            </>)}

            {/* ═══ TAB: PROTECTION PLANNING ═══ */}
            {activeSubTab === 'protection' && (<>

            <Card className={`border-l-4 ${gaps.protectionGap > 0 ? 'border-l-red-500' : 'border-l-emerald-500'}`}>
                <div className="flex items-center gap-3 mb-2">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${gaps.protectionGap > 0 ? 'bg-red-50' : 'bg-emerald-50'}`}>
                        <Shield className={`w-5 h-5 ${gaps.protectionGap > 0 ? 'text-red-600' : 'text-emerald-600'}`} />
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                            <h3 className="text-lg font-bold text-surface-900">Protection Gap</h3>
                            <Badge variant={gaps.protectionGap > 0 ? 'danger' : 'success'} size="sm">
                                {gaps.protectionGap > 0 ? 'Shortfall' : 'Sufficient'}
                            </Badge>
                        </div>
                        <p className="text-sm text-surface-400">Protecting your family and assets from unforeseen events</p>
                    </div>
                </div>

                {/* Status banner */}
                <div className={`mt-4 p-4 rounded-xl ${gaps.protectionGap > 0 ? 'bg-red-50 border border-red-200' : 'bg-emerald-50 border border-emerald-200'}`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-surface-500">Protection Gap</p>
                            <p className={`text-3xl font-bold mt-1 ${gaps.protectionGap > 0 ? 'text-red-700' : 'text-emerald-700'}`}>
                                {gaps.protectionGap > 0 ? '-' : '+'}{formatCurrency(Math.abs(gaps.protectionGap))}
                            </p>
                        </div>
                        {gaps.protectionGap > 0 ? (
                            <AlertTriangle className="w-10 h-10 text-red-300" />
                        ) : (
                            <CheckCircle className="w-10 h-10 text-emerald-300" />
                        )}
                    </div>
                </div>

                {/* Breakdown table */}
                <div className="mt-5 space-y-2">
                    <h4 className="text-sm font-semibold text-surface-700 flex items-center gap-2">
                        <HeartPulse className="w-4 h-4 text-surface-400" />
                        Protection Needs Breakdown
                    </h4>
                    <div className="rounded-xl overflow-hidden border border-surface-100">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-surface-50">
                                    <th className="text-left py-2.5 px-4 text-surface-500 font-medium">Component</th>
                                    <th className="text-right py-2.5 px-4 text-surface-500 font-medium">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(() => {
                                    const pb = gaps.protectionBreakdown;
                                    const infl = `× ${pb.inflationMultiplier.toFixed(3)} inflation`;
                                    return [
                                        { label: 'Death / Life SA', value: pb.deathSA, desc: `${formatCurrency(pb.annualIncome)} × ${pb.replacementYears} yrs ${infl} + Final ${formatCurrency(pb.finalExpenses)} + Other ${formatCurrency(pb.otherExpenses)}` },
                                        { label: 'TPD SA', value: pb.tpdSA, desc: `${formatCurrency(pb.annualIncome)} × ${pb.replacementYears} yrs ${infl}` },
                                        { label: 'Critical Illness SA', value: pb.criticalIllnessSA, desc: `Base × 1.05 medical inflation` },
                                        { label: 'Personal Accident SA', value: pb.accidentalSA, desc: 'Same as Death SA' },
                                        { label: 'Disability Income SA', value: pb.disabilityIncomeSA, desc: 'Base × 1.05 ÷ 12 (monthly)' },
                                    ];
                                })().map((row) => (
                                    <tr key={row.label} className="border-t border-surface-50">
                                        <td className="py-2.5 px-4">
                                            <span className="text-surface-700">{row.label}</span>
                                            <p className="text-xs text-surface-400">{row.desc}</p>
                                        </td>
                                        <td className="py-2.5 px-4 text-right font-semibold text-surface-800">{formatCurrency(Math.round(row.value))}</td>
                                    </tr>
                                ))}
                                <tr className="border-t-2 border-surface-200 bg-surface-50">
                                    <td className="py-2.5 px-4 font-bold text-surface-900">Total Need</td>
                                    <td className="py-2.5 px-4 text-right font-bold text-surface-900">{formatCurrency(gaps.protectionBreakdown.totalNeed)}</td>
                                </tr>
                                <tr className="border-t border-surface-100">
                                    <td className="py-2.5 px-4 text-surface-500">Current Coverage</td>
                                    <td className="py-2.5 px-4 text-right font-semibold text-surface-800">−{formatCurrency(gaps.currentCoverage)}</td>
                                </tr>
                                <tr className={`border-t-2 ${gaps.protectionGap > 0 ? 'bg-red-50' : 'bg-emerald-50'}`}>
                                    <td className="py-3 px-4 font-bold text-surface-900">
                                        {gaps.protectionGap > 0 ? 'Shortfall' : 'Surplus'}
                                    </td>
                                    <td className={`py-3 px-4 text-right font-bold text-lg ${gaps.protectionGap > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                        {formatCurrency(Math.abs(gaps.protectionGap))}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Insurance current status */}
                <div className="mt-4 p-4 rounded-xl bg-surface-50 border border-surface-100">
                    <h4 className="text-sm font-semibold text-surface-700 mb-3">Current Insurance Coverage</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'Death/Life', value: formatCurrency(snapshot.insurance.deathCoverage) },
                            { label: 'TPD', value: formatCurrency(snapshot.insurance.tpdCoverage) },
                            { label: 'Critical Illness', value: formatCurrency(snapshot.insurance.criticalIllnessCoverage) },
                            { label: 'Hospitalisation', value: snapshot.insurance.hospitalisationPlan ? 'Covered' : 'Not covered' },
                        ].map((item) => (
                            <div key={item.label}>
                                <p className="text-xs text-surface-400">{item.label}</p>
                                <p className="text-base font-bold text-surface-800">{item.value}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </Card>

            </>)}

            {/* ═══ ALWAYS VISIBLE: RECOMMENDATIONS & ACTION PLAN ═══ */}
            <Card>
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-violet-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-surface-900">Recommendations &amp; Action Plan</h3>
                        <p className="text-sm text-surface-400">Prioritised steps to secure your financial future</p>
                    </div>
                </div>

                <div className="space-y-4">
                    {/* Priority 1: Cash Flow */}
                    <div className="flex items-start gap-4 p-4 rounded-xl bg-surface-50 border border-surface-100">
                        <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-sm flex-shrink-0">1</div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h4 className="font-semibold text-surface-900">Cash Flow Management</h4>
                                <Badge variant={cashFlow.netCashFlow >= 0 ? 'success' : 'warning'} size="sm">
                                    {cashFlow.netCashFlow >= 0 ? 'Positive' : 'Negative'}
                                </Badge>
                            </div>
                            <p className="text-sm text-surface-500 mt-1">
                                {cashFlow.netCashFlow >= 0
                                    ? `You have a positive annual cash flow of ${formatCurrency(cashFlow.netCashFlow)} (${Math.round(cashFlow.surplusPercent)}% surplus). Channel this surplus towards closing your retirement and protection gaps through regular savings and investment plans.`
                                    : `Your annual expenses of ${formatCurrency(cashFlow.totalExpenses)} exceed your income of ${formatCurrency(cashFlow.totalIncome)}, leaving a deficit of ${formatCurrency(Math.abs(cashFlow.netCashFlow))}. Review discretionary spending and debt repayments to restore a positive cash flow before committing to new plans.`
                                }
                            </p>
                        </div>
                    </div>

                    {/* Priority 2: Net Worth */}
                    <div className="flex items-start gap-4 p-4 rounded-xl bg-surface-50 border border-surface-100">
                        <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm flex-shrink-0">2</div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h4 className="font-semibold text-surface-900">Net Worth Position</h4>
                                <Badge variant={netWorth.netWorth >= 0 ? 'success' : 'danger'} size="sm">
                                    {netWorth.netWorth >= 0 ? 'Positive' : 'Negative'}
                                </Badge>
                            </div>
                            <p className="text-sm text-surface-500 mt-1">
                                Your net worth stands at {formatCurrency(netWorth.netWorth)} ({formatCurrency(netWorth.totalAssets)} assets less {formatCurrency(netWorth.totalLiabilities)} liabilities).
                                {netWorth.totalLiabilities > netWorth.totalAssets * 0.5
                                    ? ' Liabilities are a significant portion of your assets — prioritise paying down high-interest debt to strengthen your balance sheet.'
                                    : ' Continue building assets while keeping liabilities in check to grow your net worth steadily.'}
                            </p>
                        </div>
                    </div>

                    {/* Priority 3: Retirement */}
                    <div className="flex items-start gap-4 p-4 rounded-xl bg-surface-50 border border-surface-100">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm flex-shrink-0">3</div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h4 className="font-semibold text-surface-900">Retirement Planning</h4>
                                <Badge variant={gaps.retirementGap > 0 ? 'warning' : 'success'} size="sm">
                                    {gaps.retirementGap > 0 ? 'Action Needed' : 'On Track'}
                                </Badge>
                            </div>
                            <p className="text-sm text-surface-500 mt-1">
                                {gaps.retirementGap > 0
                                    ? `You need to accumulate ${formatCurrency(gaps.retirementBreakdown.totalCorpusNeeded)} for retirement but currently have ${formatCurrency(gaps.currentInvestableAssets)} in investable assets — a shortfall of ${formatCurrency(gaps.retirementGap)}. Start setting aside ${formatCurrency(Math.round(recommendedBudget))}/mth at ${analysis.retirement.roiRate}% ROI across CPF top-ups, regular savings plans, and diversified investments to retire comfortably by age ${analysis.retirement.targetRetirementAge}.`
                                    : `You're on track for retirement with ${formatCurrency(gaps.currentInvestableAssets)} against a total retirement amount needed of ${formatCurrency(gaps.retirementBreakdown.totalCorpusNeeded)}. Continue investing and review your portfolio annually.`
                                }
                            </p>
                        </div>
                    </div>

                    {/* Priority 4: Protection */}
                    <div className="flex items-start gap-4 p-4 rounded-xl bg-surface-50 border border-surface-100">
                        <div className="w-8 h-8 rounded-lg bg-red-100 text-red-700 flex items-center justify-center font-bold text-sm flex-shrink-0">4</div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h4 className="font-semibold text-surface-900">Protection Coverage</h4>
                                <Badge variant={gaps.protectionGap > 0 ? 'danger' : 'success'} size="sm">
                                    {gaps.protectionGap > 0 ? 'Action Needed' : 'Adequate'}
                                </Badge>
                            </div>
                            <p className="text-sm text-surface-500 mt-1">
                                {gaps.protectionGap > 0
                                    ? `Your total protection need is ${formatCurrency(gaps.protectionBreakdown.totalNeed)} but current coverage is only ${formatCurrency(gaps.currentCoverage)} — a shortfall of ${formatCurrency(gaps.protectionGap)}. Consider increasing coverage through term life insurance (most cost-effective) and adding critical illness riders. This ensures your dependants are financially secure in case of death, disability, or critical illness.`
                                    : `Your protection coverage of ${formatCurrency(gaps.currentCoverage)} is sufficient to cover your needs of ${formatCurrency(gaps.protectionBreakdown.totalNeed)}. Review annually to ensure it keeps up with lifestyle changes.`
                                }
                            </p>
                            {!snapshot.insurance.hospitalisationPlan && (
                                <p className="text-sm text-red-500 mt-2 font-medium">
                                    ⚠ You currently have no hospitalisation plan. Consider an Integrated Shield Plan for comprehensive medical coverage.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Priority 5: Review */}
                    <div className="flex items-start gap-4 p-4 rounded-xl bg-surface-50 border border-surface-100">
                        <div className="w-8 h-8 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center font-bold text-sm flex-shrink-0">5</div>
                        <div>
                            <h4 className="font-semibold text-surface-900">Regular Review</h4>
                            <p className="text-sm text-surface-500 mt-1">
                                Schedule a follow-up consultation in 6 months to reassess your financial position, track progress on savings targets, and adjust your plan based on any life changes.
                            </p>
                        </div>
                    </div>
                </div>
            </Card>

            {/* ═══ CALL TO ACTION ═══ */}
            <div className="rounded-2xl bg-gradient-to-r from-primary-600 to-primary-700 p-6 sm:p-8 text-white shadow-lg shadow-primary-600/20">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h3 className="text-xl font-bold">Ready to take the next step?</h3>
                        <p className="text-primary-100 text-sm mt-1.5 max-w-lg">
                            {remarks.trim()
                                ? remarks.trim()
                                : 'Schedule a complimentary review to put this plan into action and secure your financial future.'}
                        </p>
                    </div>
                    <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-primary-700 font-semibold text-sm hover:bg-primary-50 transition-all duration-200 flex-shrink-0"
                    >
                        <MessageCircle className="w-4 h-4" />
                        Book a Review
                    </a>
                </div>
            </div>

            {/* ═══ CONSULTANT NAME & REMARKS ═══ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-1.5 block">
                        Consultant name:
                    </label>
                    <input
                        type="text"
                        value={editableConsultantName}
                        onChange={(e) => setEditableConsultantName(e.target.value)}
                        placeholder="Consultant (leave blank to hide)"
                        className="w-full px-4 py-3 rounded-xl border border-surface-200 bg-surface-50 text-sm placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                    />
                </div>
                <div>
                    <label className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-1.5 block">
                        Remarks:
                    </label>
                    <input
                        type="text"
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="e.g. Review on 1 July 2027, or your contact..."
                        className="w-full px-4 py-3 rounded-xl border border-surface-200 bg-surface-50 text-sm placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                    />
                </div>
            </div>

            {/* ═══ ACTION BUTTONS ═══ */}
            {shareStatus && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2 animate-fade-in">
                    <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                    {shareStatus}
                </div>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                <button
                    type="button"
                    onClick={handleShareViaWhatsApp}
                    disabled={sharing}
                    className="flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-[#25D366]/20 hover:shadow-[#25D366]/40 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    {sharing ? <Loader2 className="w-5 h-5 animate-spin" /> : <MessageCircle className="w-5 h-5" />}
                    Share via WhatsApp
                </button>

                <button
                    onClick={() => {
                        const result = generatePDFReport(client, snapshot, analysis, { overview: '', protection: '', retirement: '', action: '' }, editableConsultantName.trim() || 'Consultant', remarks.trim());
                        if (result?.blob) {
                            const blobUrl = URL.createObjectURL(result.blob);
                            try {
                                sessionStorage.setItem('lastReportBlobUrl', blobUrl);
                                sessionStorage.setItem('lastReportName', result.filename);
                                sessionStorage.setItem('lastReportDate', new Date().toISOString());
                            } catch {}
                            const a = document.createElement('a');
                            a.href = blobUrl;
                            a.download = result.filename;
                            a.click();
                        }
                    }}
                    className="flex-1 flex items-center justify-center gap-2 py-4 px-6 rounded-xl bg-surface-100 hover:bg-surface-200 text-surface-700 font-semibold text-sm transition-all duration-200 border border-surface-200"
                >
                    <FileDown className="w-5 h-5" />
                    Export PDF
                </button>
            </div>

            {/* ═══ AI FOLLOW-UP MESSAGES ═══ */}
            <Card>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-surface-900">AI Follow-Up Messages</h3>
                            <p className="text-sm text-surface-400">Generate personalised follow-up texts powered by AI</p>
                        </div>
                    </div>
                    <button
                        onClick={handleGenerateFollowUps}
                        disabled={followUpLoading}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-violet-500/20 hover:shadow-violet-500/40 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {followUpLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Sparkles className="w-4 h-4" />
                        )}
                        {followUpLoading ? 'Generating...' : followUpMessages.length > 0 ? 'Regenerate' : 'Generate'}
                    </button>
                </div>

                {followUpError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm mb-4">
                        {followUpError}
                    </div>
                )}

                {followUpMessages.length === 0 && !followUpLoading && (
                    <div className="text-center py-8 text-surface-400">
                        <Sparkles className="w-8 h-8 mx-auto mb-3 opacity-40" />
                        <p className="text-sm">Click &quot;Generate&quot; to create 3 AI-powered follow-up messages</p>
                        <p className="text-xs mt-1 opacity-70">Messages are based on the client&apos;s financial data and your notes</p>
                    </div>
                )}

                {followUpLoading && followUpMessages.length === 0 && (
                    <div className="text-center py-8">
                        <Loader2 className="w-8 h-8 mx-auto mb-3 text-violet-500 animate-spin" />
                        <p className="text-sm text-surface-400">Crafting personalised messages...</p>
                    </div>
                )}

                {followUpMessages.length > 0 && (
                    <div className="space-y-4">
                        {followUpMessages.map((msg, i) => {
                            const toneConfig = {
                                'FRIENDLY CHECK-IN': { color: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
                                'ACTION-ORIENTED': { color: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-500' },
                                'VALUE REMINDER': { color: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
                            }[msg.tone?.toUpperCase()] || { color: 'bg-surface-50 text-surface-700 border-surface-200', dot: 'bg-surface-500' };

                            const msgWhatsappUrl = `https://wa.me/${phoneClean}?text=${encodeURIComponent(msg.message)}`;

                            return (
                                <div
                                    key={i}
                                    className="p-5 rounded-2xl border border-surface-200 bg-white hover:border-surface-300 transition-all duration-200"
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${toneConfig.color}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${toneConfig.dot}`} />
                                            {msg.tone}
                                        </span>
                                        <span className="text-xs text-surface-300">Option {i + 1}</span>
                                    </div>

                                    <p className="text-sm text-surface-700 leading-relaxed mb-4 whitespace-pre-wrap">
                                        {msg.message}
                                    </p>

                                    <a
                                        href={msgWhatsappUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-semibold text-xs transition-all duration-200 shadow-sm shadow-[#25D366]/20 hover:shadow-[#25D366]/40"
                                    >
                                        <Send className="w-3.5 h-3.5" />
                                        Send via WhatsApp
                                    </a>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Card>
        </div>
    );
}
