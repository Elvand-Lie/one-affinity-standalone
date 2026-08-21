'use client';

import { useState } from 'react';
import { FinancialSnapshot, NeedsAnalysis } from '@/lib/mock-data';
import Card from '@/components/ui/Card';
import { getAge, totalAssets, totalLiabilities, totalAnnualIncome, totalAnnualExpenses, formatCurrency } from '@/lib/calculations';
import {
    CalendarClock,
    Wallet,
    Landmark,
    TrendingUp,
    ArrowRight,
    StickyNote,
    Shield,
    PiggyBank,
    Receipt,
    ChevronDown,
    ChevronUp,
    ShieldCheck,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import CurrentPlansSection from '@/components/consultation/CurrentPlansSection';

function ToggleSwitch({ on, onClick }: { on: boolean; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`relative w-11 h-6 rounded-full transition-colors ${on ? 'bg-primary-600' : 'bg-surface-300'}`}
            aria-pressed={on}
        >
            <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : ''}`} />
        </button>
    );
}

function ModeToggleBtn({ mode, onModeChange }: { mode: 'basic' | 'detailed'; onModeChange: (m: 'basic' | 'detailed') => void }) {
    return (
        <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-100 border border-surface-200">
            {(['basic', 'detailed'] as const).map((m) => (
                <button
                    key={m}
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onModeChange(m);
                    }}
                    className={`px-3 py-1 rounded-md text-xs font-semibold capitalize transition-all ${
                        mode === m
                            ? 'bg-white text-primary-700 shadow-sm'
                            : 'text-surface-500 hover:text-surface-700'
                    }`}
                >
                    {m}
                </button>
            ))}
        </div>
    );
}

interface ReportInputTabProps {
    snapshot: FinancialSnapshot;
    analysis: NeedsAnalysis;
    clientDob: string;
    notes: string;
    onSnapshotChange: (snapshot: FinancialSnapshot) => void;
    onAnalysisChange: (analysis: NeedsAnalysis) => void;
    onNotesChange: (notes: string) => void;
    onNext?: () => void;
}

// ── Field definitions (label + key) ──
const ASSET_FIELDS: { key: keyof FinancialSnapshot['assets']; label: string }[] = [
    { key: 'cashSavings', label: 'Savings (Cash)' },
    { key: 'propertyValue', label: 'Property' },
    { key: 'cpfOA', label: 'CPF (OA)' },
    { key: 'cpfSA', label: 'CPF (SA)' },
    { key: 'cpfRA', label: 'CPF (RA)' },
    { key: 'cpfMA', label: 'CPF (Medisave)' },
    { key: 'srs', label: 'SRS' },
    { key: 'business', label: 'Business' },
    { key: 'lifeInsuranceCashValue', label: 'Life Insurance Cash Value' },
    { key: 'unitTrust', label: 'Unit Trust' },
    { key: 'stock', label: 'Stock' },
    { key: 'others', label: 'Others' },
];

const LIABILITY_FIELDS: { key: keyof FinancialSnapshot['liabilities']; label: string }[] = [
    { key: 'mortgage', label: 'Mortgage Loan' },
    { key: 'automobileLoan', label: 'Automobile Loan' },
    { key: 'educationLoan', label: 'Education Loan' },
    { key: 'creditLoan', label: 'Credit Loan' },
    { key: 'others', label: 'Others' },
];

const INCOME_FIELDS: { key: keyof FinancialSnapshot['income']; label: string }[] = [
    { key: 'employment', label: 'Employment (less CPF)' },
    { key: 'commission', label: 'Commission' },
    { key: 'business', label: 'Business' },
    { key: 'investmentIncome', label: 'Investment Income' },
    { key: 'dividends', label: 'Dividends' },
    { key: 'rental', label: 'Rental' },
    { key: 'others', label: 'Others' },
];

const EXPENSE_FIELDS: { key: keyof FinancialSnapshot['expenses']; label: string }[] = [
    { key: 'liabilities', label: 'Liabilities' },
    { key: 'insurancePremiums', label: 'Insurance Premiums' },
    { key: 'cpf', label: 'CPF Contribution' },
    { key: 'debtRepayment', label: 'Debt Repayment' },
    { key: 'rental', label: 'Rental' },
    { key: 'food', label: 'Food' },
    { key: 'transport', label: 'Transport' },
    { key: 'shopping', label: 'Shopping' },
    { key: 'personal', label: 'Personal needs' },
    { key: 'dependent', label: 'Dependent' },
    { key: 'incomeTax', label: 'Income Tax' },
    { key: 'others', label: 'Others' },
];

/** Basic mode — only the essential rows across the whole fact-find. */
const BASIC_ASSET_KEYS: (keyof FinancialSnapshot['assets'])[] = ['cashSavings'];
const BASIC_LIABILITY_KEYS: (keyof FinancialSnapshot['liabilities'])[] = ['mortgage', 'others'];
const BASIC_INCOME_KEYS: (keyof FinancialSnapshot['income'])[] = ['employment', 'commission'];
/** Basic expenses = day-to-day spending, split into 4 columns. */
const BASIC_EXPENSE_KEYS: (keyof FinancialSnapshot['expenses'])[] = ['food', 'transport', 'shopping', 'personal'];

const inputClass =
    'w-full touch-target pl-8 pr-4 py-2.5 rounded-xl border border-surface-200 bg-surface-50 text-sm font-semibold text-surface-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all';
const labelClass = 'text-xs font-medium text-surface-500 mb-1.5 block';

export default function ReportInputTab({
    snapshot,
    analysis,
    clientDob,
    notes,
    onSnapshotChange,
    onAnalysisChange,
    onNotesChange,
    onNext,
}: ReportInputTabProps) {
    const currentAge = getAge(clientDob);
    const yearsToRetirement = Math.max(0, analysis.retirement.targetRetirementAge - currentAge);

    // Section accordion state: first section open by default
    const [openSections, setOpenSections] = useState<Record<string, boolean>>({
        cashflow: true,
        networth: false,
        retirement: false,
        protection: false,
        currentplans: false,
        notes: false,
    });

    const toggleSection = (sectionKey: string) => {
        setOpenSections((prev) => ({ ...prev, [sectionKey]: !prev[sectionKey] }));
    };

    const expandAll = () => {
        setOpenSections({
            cashflow: true,
            networth: true,
            retirement: true,
            protection: true,
            currentplans: true,
            notes: true,
        });
    };

    const collapseAll = () => {
        setOpenSections({
            cashflow: false,
            networth: false,
            retirement: false,
            protection: false,
            currentplans: false,
            notes: false,
        });
    };

    const updateRetirement = (field: string, value: number) =>
        onAnalysisChange({ ...analysis, retirement: { ...analysis.retirement, [field]: value } });

    const updateProtection = (field: string, value: number) =>
        onAnalysisChange({ ...analysis, protection: { ...analysis.protection, [field]: value } });

    const updateIncome = (field: string, value: number) =>
        onSnapshotChange({ ...snapshot, income: { ...snapshot.income, [field]: value } });

    const updateExpense = (field: string, value: number) =>
        onSnapshotChange({ ...snapshot, expenses: { ...snapshot.expenses, [field]: value } });

    const updateAssets = (field: string, value: number) =>
        onSnapshotChange({ ...snapshot, assets: { ...snapshot.assets, [field]: value } });

    const updateLiabilities = (field: string, value: number) =>
        onSnapshotChange({ ...snapshot, liabilities: { ...snapshot.liabilities, [field]: value } });

    const updateAssetNote = (field: string, note: string) =>
        onSnapshotChange({ ...snapshot, assetNotes: { ...(snapshot.assetNotes || {}), [field]: note } });

    const updateLiabilityNote = (field: string, note: string) =>
        onSnapshotChange({ ...snapshot, liabilityNotes: { ...(snapshot.liabilityNotes || {}), [field]: note } });

    const updateExpenseNote = (field: string, note: string) =>
        onSnapshotChange({ ...snapshot, expenseNotes: { ...(snapshot.expenseNotes || {}), [field]: note } });

    const setInputMode = (mode: 'basic' | 'detailed') =>
        onSnapshotChange({ ...snapshot, inputMode: mode });

    const setToggle = (field: 'includeNetWorth' | 'includeCashFlow', value: boolean) =>
        onSnapshotChange({ ...snapshot, [field]: value });

    const roiOptions = [0.05, 4, 8];

    const money = (value: number, onChange: (v: number) => void, key: string, label: string) => (
        <div key={key}>
            <label className={labelClass}>{label}</label>
            <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-surface-400 font-medium">$</span>
                <input
                    type="number"
                    className={inputClass}
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value === '' ? 0 : parseInt(e.target.value))}
                />
            </div>
        </div>
    );

    const moneyWithNote = (
        value: number,
        onChange: (v: number) => void,
        key: string,
        label: string,
        note: string,
        onNoteChange: (n: string) => void
    ) => (
        <div key={key} className="sm:col-span-1">
            <label className={labelClass}>{label}</label>
            <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-surface-400 font-medium">$</span>
                <input
                    type="number"
                    className={inputClass}
                    value={value || ''}
                    onChange={(e) => onChange(e.target.value === '' ? 0 : parseInt(e.target.value))}
                />
            </div>
            <input
                type="text"
                className="mt-1.5 w-full px-3 py-1.5 rounded-lg border border-surface-200 bg-surface-50 text-xs text-surface-600 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                value={note}
                onChange={(e) => onNoteChange(e.target.value)}
                placeholder="Note (optional)"
            />
        </div>
    );

    const toMonthly = (annual: number) => (annual ? Math.round(annual / 12) : 0);
    const fromMonthly = (monthly: number) => Math.round(monthly * 12);

    const moneyMonthly = (annualValue: number, onAnnualChange: (v: number) => void, key: string, label: string) => (
        <div key={key}>
            <label className={labelClass}>{label}</label>
            <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-surface-400 font-medium">$</span>
                <input
                    type="number"
                    className={inputClass}
                    value={toMonthly(annualValue) || ''}
                    onChange={(e) => onAnnualChange(e.target.value === '' ? 0 : fromMonthly(parseInt(e.target.value)))}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] text-surface-400 font-medium">/mth</span>
            </div>
        </div>
    );

    const moneyMonthlyWithNote = (
        annualValue: number,
        onAnnualChange: (v: number) => void,
        key: string,
        label: string,
        note: string,
        onNoteChange: (n: string) => void
    ) => (
        <div key={key} className="sm:col-span-1">
            <label className={labelClass}>{label}</label>
            <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-surface-400 font-medium">$</span>
                <input
                    type="number"
                    className={inputClass}
                    value={toMonthly(annualValue) || ''}
                    onChange={(e) => onAnnualChange(e.target.value === '' ? 0 : fromMonthly(parseInt(e.target.value)))}
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] text-surface-400 font-medium">/mth</span>
            </div>
            <input
                type="text"
                className="mt-1.5 w-full px-3 py-1.5 rounded-lg border border-surface-200 bg-surface-50 text-xs text-surface-600 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                value={note}
                onChange={(e) => onNoteChange(e.target.value)}
                placeholder="Note (optional)"
            />
        </div>
    );

    const netWorth = totalAssets(snapshot) - totalLiabilities(snapshot);
    const netCashFlow = totalAnnualIncome(snapshot) - totalAnnualExpenses(snapshot);

    const mode = snapshot.inputMode || 'detailed';
    const assetFields = mode === 'basic' ? ASSET_FIELDS.filter((f) => BASIC_ASSET_KEYS.includes(f.key)) : ASSET_FIELDS;
    const liabilityFields = mode === 'basic' ? LIABILITY_FIELDS.filter((f) => BASIC_LIABILITY_KEYS.includes(f.key)) : LIABILITY_FIELDS;
    const incomeFields = mode === 'basic' ? INCOME_FIELDS.filter((f) => BASIC_INCOME_KEYS.includes(f.key)) : INCOME_FIELDS;
    const expenseFields = mode === 'basic' ? EXPENSE_FIELDS.filter((f) => BASIC_EXPENSE_KEYS.includes(f.key)) : EXPENSE_FIELDS;

    const numPolicies = (snapshot.insurancePolicies || []).length;
    const numPlans = (snapshot.investmentPlans || []).length;

    return (
        <div className="space-y-4 animate-fade-in">
            {/* Top Toolbar */}
            <div className="flex items-center justify-between px-1 py-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-surface-500">
                    <span className="text-surface-700">Financial Input Sections</span>
                    <span className="text-surface-300">•</span>
                    <span className="text-surface-400">Click section header to expand/collapse</span>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={expandAll}
                        className="text-xs font-semibold text-primary-600 hover:text-primary-700 hover:underline transition-all"
                    >
                        Expand All
                    </button>
                    <span className="text-surface-300">|</span>
                    <button
                        type="button"
                        onClick={collapseAll}
                        className="text-xs font-semibold text-surface-500 hover:text-surface-700 hover:underline transition-all"
                    >
                        Collapse All
                    </button>
                </div>
            </div>

            {/* ═══ 1. CASH FLOW ═══ */}
            <Card className={`transition-all duration-200 ${openSections.cashflow ? 'ring-2 ring-primary-500/20 border-primary-300 shadow-md' : 'hover:border-surface-300'}`}>
                <div
                    onClick={() => toggleSection('cashflow')}
                    className="flex items-center justify-between cursor-pointer select-none py-1"
                >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                            <Wallet className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-lg font-bold text-surface-900">Cash Flow</h3>
                                {!openSections.cashflow && (
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${netCashFlow >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                                            Net: {formatCurrency(Math.round(netCashFlow / 12))}/mth
                                        </span>
                                        <span className="text-xs text-surface-400">
                                            (In: {formatCurrency(Math.round(totalAnnualIncome(snapshot) / 12))} · Out: {formatCurrency(Math.round(totalAnnualExpenses(snapshot) / 12))})
                                        </span>
                                    </div>
                                )}
                            </div>
                            <p className="text-xs text-surface-400">Monthly income minus monthly expenses</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 ml-3" onClick={(e) => e.stopPropagation()}>
                        {openSections.cashflow && (
                            <>
                                <ModeToggleBtn mode={mode} onModeChange={setInputMode} />
                                <div className="hidden sm:flex items-center gap-2">
                                    <span className="text-xs font-medium text-surface-400">Include</span>
                                    <ToggleSwitch on={snapshot.includeCashFlow} onClick={() => setToggle('includeCashFlow', !snapshot.includeCashFlow)} />
                                </div>
                            </>
                        )}
                        <button
                            type="button"
                            onClick={() => toggleSection('cashflow')}
                            className="p-1.5 rounded-lg text-surface-400 hover:text-surface-700 hover:bg-surface-100 transition-all"
                            aria-label={openSections.cashflow ? 'Collapse section' : 'Expand section'}
                        >
                            {openSections.cashflow ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {openSections.cashflow && (
                    <div className="mt-6 pt-6 border-t border-surface-100 animate-fade-in">
                        <div className={snapshot.includeCashFlow ? '' : 'opacity-40 pointer-events-none'}>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {/* Income */}
                                <div>
                                    <h4 className="text-sm font-semibold text-surface-700 mb-4">Monthly Income</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {incomeFields.map((f) =>
                                            moneyMonthly(snapshot.income[f.key], (v) => updateIncome(f.key, v), `i-${f.key}`, f.label)
                                        )}
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-surface-100 flex items-center justify-between">
                                        <span className="text-sm font-medium text-surface-500">Total Income</span>
                                        <span className="text-lg font-bold text-emerald-700">
                                            {formatCurrency(Math.round(totalAnnualIncome(snapshot) / 12))}
                                            <span className="text-xs text-surface-400 font-normal ml-1">/mth</span>
                                            <span className="block text-[10px] text-surface-400 font-normal text-right">{formatCurrency(totalAnnualIncome(snapshot))}/yr</span>
                                        </span>
                                    </div>
                                </div>

                                {/* Expenses */}
                                <div>
                                    <h4 className="text-sm font-semibold text-surface-700 mb-4">Monthly Expenses</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {expenseFields.map((f) =>
                                            moneyMonthlyWithNote(
                                                snapshot.expenses[f.key],
                                                (v) => updateExpense(f.key, v),
                                                `e-${f.key}`,
                                                f.label,
                                                (snapshot.expenseNotes || {})[f.key] || '',
                                                (n) => updateExpenseNote(f.key, n)
                                            )
                                        )}
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-surface-100 flex items-center justify-between">
                                        <span className="text-sm font-medium text-surface-500">Total Expenses</span>
                                        <span className="text-lg font-bold text-amber-600">
                                            {formatCurrency(Math.round(totalAnnualExpenses(snapshot) / 12))}
                                            <span className="text-xs text-surface-400 font-normal ml-1">/mth</span>
                                            <span className="block text-[10px] text-surface-400 font-normal text-right">{formatCurrency(totalAnnualExpenses(snapshot))}/yr</span>
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 p-4 rounded-xl bg-emerald-50/60 border border-emerald-100 flex items-center justify-between">
                                <span className="text-sm font-semibold text-emerald-800">Net Cash Flow (Monthly)</span>
                                <span className={`text-2xl font-bold ${netCashFlow >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                                    {formatCurrency(Math.round(netCashFlow / 12))}
                                    <span className="text-sm font-medium text-surface-400 ml-1">/mth</span>
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </Card>

            {/* ═══ 2. NET WORTH ═══ */}
            <Card className={`transition-all duration-200 ${openSections.networth ? 'ring-2 ring-primary-500/20 border-primary-300 shadow-md' : 'hover:border-surface-300'}`}>
                <div
                    onClick={() => toggleSection('networth')}
                    className="flex items-center justify-between cursor-pointer select-none py-1"
                >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center shrink-0">
                            <PiggyBank className="w-5 h-5 text-teal-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-lg font-bold text-surface-900">Net Worth</h3>
                                {!openSections.networth && (
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${netWorth >= 0 ? 'bg-teal-100 text-teal-800' : 'bg-red-100 text-red-800'}`}>
                                            Net Worth: {formatCurrency(netWorth)}
                                        </span>
                                        <span className="text-xs text-surface-400">
                                            (Assets: {formatCurrency(totalAssets(snapshot))} · Liabilities: {formatCurrency(totalLiabilities(snapshot))})
                                        </span>
                                    </div>
                                )}
                            </div>
                            <p className="text-xs text-surface-400">Assets minus liabilities</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 ml-3" onClick={(e) => e.stopPropagation()}>
                        {openSections.networth && (
                            <>
                                <ModeToggleBtn mode={mode} onModeChange={setInputMode} />
                                <div className="hidden sm:flex items-center gap-2">
                                    <span className="text-xs font-medium text-surface-400">Include</span>
                                    <ToggleSwitch on={snapshot.includeNetWorth} onClick={() => setToggle('includeNetWorth', !snapshot.includeNetWorth)} />
                                </div>
                            </>
                        )}
                        <button
                            type="button"
                            onClick={() => toggleSection('networth')}
                            className="p-1.5 rounded-lg text-surface-400 hover:text-surface-700 hover:bg-surface-100 transition-all"
                            aria-label={openSections.networth ? 'Collapse section' : 'Expand section'}
                        >
                            {openSections.networth ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {openSections.networth && (
                    <div className="mt-6 pt-6 border-t border-surface-100 animate-fade-in">
                        <div className={snapshot.includeNetWorth ? '' : 'opacity-40 pointer-events-none'}>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {/* Assets */}
                                <div>
                                    <h4 className="text-sm font-semibold text-surface-700 mb-4 flex items-center gap-2">
                                        <Landmark className="w-4 h-4 text-surface-400" /> Assets
                                    </h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {assetFields.map((f) =>
                                            moneyWithNote(
                                                snapshot.assets[f.key],
                                                (v) => updateAssets(f.key, v),
                                                `a-${f.key}`,
                                                f.label,
                                                (snapshot.assetNotes || {})[f.key] || '',
                                                (n) => updateAssetNote(f.key, n)
                                            )
                                        )}
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-surface-100 flex items-center justify-between">
                                        <span className="text-sm font-medium text-surface-500">Total Assets</span>
                                        <span className="text-lg font-bold text-teal-700">{formatCurrency(totalAssets(snapshot))}</span>
                                    </div>
                                </div>

                                {/* Liabilities */}
                                <div>
                                    <h4 className="text-sm font-semibold text-surface-700 mb-4 flex items-center gap-2">
                                        <Receipt className="w-4 h-4 text-surface-400" /> Liabilities
                                    </h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {liabilityFields.map((f) =>
                                            moneyWithNote(
                                                snapshot.liabilities[f.key],
                                                (v) => updateLiabilities(f.key, v),
                                                `l-${f.key}`,
                                                f.label,
                                                (snapshot.liabilityNotes || {})[f.key] || '',
                                                (n) => updateLiabilityNote(f.key, n)
                                            )
                                        )}
                                    </div>
                                    <div className="mt-4 pt-4 border-t border-surface-100 flex items-center justify-between">
                                        <span className="text-sm font-medium text-surface-500">Total Liabilities</span>
                                        <span className="text-lg font-bold text-red-600">{formatCurrency(totalLiabilities(snapshot))}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 p-4 rounded-xl bg-teal-50/60 border border-teal-100 flex items-center justify-between">
                                <span className="text-sm font-semibold text-teal-800">Net Worth</span>
                                <span className={`text-2xl font-bold ${netWorth >= 0 ? 'text-teal-700' : 'text-red-600'}`}>{formatCurrency(netWorth)}</span>
                            </div>
                        </div>
                    </div>
                )}
            </Card>

            {/* ═══ 3. RETIREMENT PLANNING ═══ */}
            <Card className={`transition-all duration-200 ${openSections.retirement ? 'ring-2 ring-primary-500/20 border-primary-300 shadow-md' : 'hover:border-surface-300'}`}>
                <div
                    onClick={() => toggleSection('retirement')}
                    className="flex items-center justify-between cursor-pointer select-none py-1"
                >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
                            <CalendarClock className="w-5 h-5 text-primary-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-lg font-bold text-surface-900">Retirement Planning</h3>
                                {!openSections.retirement && (
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-100 text-primary-800">
                                            Target Age: {analysis.retirement.targetRetirementAge || 65} ({yearsToRetirement} yrs left)
                                        </span>
                                        <span className="text-xs text-surface-400">
                                            Desired: {formatCurrency(analysis.retirement.monthlyRetirementIncome || 0)}/mth · ROI: {analysis.retirement.roiRate}%
                                        </span>
                                    </div>
                                )}
                            </div>
                            <p className="text-xs text-surface-400">Set your retirement targets and assumptions</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 ml-3" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => toggleSection('retirement')}
                            className="p-1.5 rounded-lg text-surface-400 hover:text-surface-700 hover:bg-surface-100 transition-all"
                            aria-label={openSections.retirement ? 'Collapse section' : 'Expand section'}
                        >
                            {openSections.retirement ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {openSections.retirement && (
                    <div className="mt-6 pt-6 border-t border-surface-100 animate-fade-in">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <div>
                                <label className={labelClass}>Current Age</label>
                                <div className="w-full px-4 py-2.5 rounded-xl border border-surface-200 bg-surface-100 text-sm font-semibold text-surface-600">
                                    {currentAge} years old
                                </div>
                            </div>
                            <div>
                                <label className={labelClass}>Projected Retirement Age</label>
                                <input
                                    type="number"
                                    className="w-full px-4 py-2.5 rounded-xl border border-surface-200 bg-surface-50 text-sm font-semibold text-surface-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                                    value={analysis.retirement.targetRetirementAge || ''}
                                    onChange={(e) => updateRetirement('targetRetirementAge', e.target.value === '' ? 0 : parseInt(e.target.value))}
                                    min={currentAge + 1}
                                    max={100}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Years to Retirement</label>
                                <div className="w-full px-4 py-2.5 rounded-xl border border-surface-200 bg-surface-100 text-sm font-semibold text-surface-600">
                                    {yearsToRetirement} years
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
                            {money(analysis.retirement.monthlyRetirementIncome, (v) => updateRetirement('monthlyRetirementIncome', v), 'ret-income', 'Desired Monthly Retirement Income')}
                            <div>
                                <label className={labelClass}>Retirement Duration (years)</label>
                                <input
                                    type="number"
                                    className="w-full px-4 py-2.5 rounded-xl border border-surface-200 bg-surface-50 text-sm font-semibold text-surface-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                                    value={analysis.retirement.retirementDuration || ''}
                                    onChange={(e) => updateRetirement('retirementDuration', e.target.value === '' ? 0 : parseInt(e.target.value))}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Inflation Rate (%)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    className="w-full px-4 py-2.5 rounded-xl border border-surface-200 bg-surface-50 text-sm font-semibold text-surface-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                                    value={analysis.retirement.inflationRate || ''}
                                    onChange={(e) => updateRetirement('inflationRate', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                                />
                            </div>
                        </div>

                        {/* ROI assumption */}
                        <div className="mt-6">
                            <label className="text-sm font-semibold text-surface-700 flex items-center gap-2 mb-3">
                                <TrendingUp className="w-4 h-4 text-surface-400" /> ROI Assumption
                            </label>
                            <div className="flex gap-3">
                                {roiOptions.map((rate) => (
                                    <button
                                        key={rate}
                                        type="button"
                                        onClick={() => updateRetirement('roiRate', rate)}
                                        className={`flex-1 py-4 rounded-xl text-center font-bold text-lg transition-all duration-200 border-2 ${
                                            analysis.retirement.roiRate === rate
                                                ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-sm shadow-primary-200'
                                                : 'border-surface-200 bg-surface-50 text-surface-500 hover:border-surface-300 hover:bg-surface-100'
                                        }`}
                                    >
                                        {rate}%
                                        <span className="block text-xs font-medium mt-0.5 opacity-70">
                                            {rate === 0.05 ? 'Conservative' : rate === 4 ? 'Moderate' : 'Aggressive'}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </Card>

            {/* ═══ 4. PROTECTION & INSURANCE ═══ */}
            <Card className={`transition-all duration-200 ${openSections.protection ? 'ring-2 ring-primary-500/20 border-primary-300 shadow-md' : 'hover:border-surface-300'}`}>
                <div
                    onClick={() => toggleSection('protection')}
                    className="flex items-center justify-between cursor-pointer select-none py-1"
                >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
                            <Shield className="w-5 h-5 text-red-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-lg font-bold text-surface-900">Protection &amp; Insurance</h3>
                                {!openSections.protection && (
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-800">
                                            Replace: {analysis.protection.replacementYears || 10} yrs
                                        </span>
                                        <span className="text-xs text-surface-400">
                                            Shield Plan: {analysis.protection.hasISP?.toUpperCase() || 'UNKNOWN'} · PA Plan: {analysis.protection.hasPA?.toUpperCase() || 'UNKNOWN'}
                                        </span>
                                    </div>
                                )}
                            </div>
                            <p className="text-xs text-surface-400">Coverage needs and current policies</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 ml-3" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => toggleSection('protection')}
                            className="p-1.5 rounded-lg text-surface-400 hover:text-surface-700 hover:bg-surface-100 transition-all"
                            aria-label={openSections.protection ? 'Collapse section' : 'Expand section'}
                        >
                            {openSections.protection ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {openSections.protection && (
                    <div className="mt-6 pt-6 border-t border-surface-100 animate-fade-in">
                        <h4 className="text-sm font-semibold text-surface-700 mb-4">Protection Needs Analysis</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {money(analysis.protection.annualIncome, (v) => updateProtection('annualIncome', v), 'prot-ai', 'Annual Income')}
                            <div>
                                <label className={labelClass}>Years to Replace Income</label>
                                <input
                                    type="number"
                                    className="w-full px-4 py-2.5 rounded-xl border border-surface-200 bg-surface-50 text-sm font-semibold text-surface-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                                    value={analysis.protection.replacementYears || ''}
                                    onChange={(e) => updateProtection('replacementYears', e.target.value === '' ? 0 : parseInt(e.target.value))}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Inflation Rate (%)</label>
                                <input
                                    type="number"
                                    step="0.1"
                                    className="w-full px-4 py-2.5 rounded-xl border border-surface-200 bg-surface-50 text-sm font-semibold text-surface-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                                    value={analysis.protection.inflationRate || ''}
                                    onChange={(e) => updateProtection('inflationRate', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                                />
                            </div>
                            {money(analysis.protection.finalExpenses, (v) => updateProtection('finalExpenses', v), 'final-exp', 'Final Expenses')}
                            {money(analysis.protection.otherExpenses, (v) => updateProtection('otherExpenses', v), 'other-exp', 'Other Expenses (if any)')}
                        </div>

                        {/* ── ISP / PA Plan toggles ── */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
                            {([
                                { key: 'hasISP' as const, label: 'Integrated Shield Plan?' },
                                { key: 'hasPA' as const, label: 'Personal Accident Plan?' },
                            ] as { key: 'hasISP' | 'hasPA'; label: string }[]).map(({ key, label }) => {
                                const val = (analysis.protection[key] || 'unknown') as 'yes' | 'no' | 'unknown';
                                return (
                                    <div key={key}>
                                        <label className={labelClass}>{label}</label>
                                        <div className="flex gap-2">
                                            {(['yes', 'no', 'unknown'] as const).map((opt) => (
                                                <button
                                                    key={opt}
                                                    type="button"
                                                    onClick={() => onAnalysisChange({ ...analysis, protection: { ...analysis.protection, [key]: opt } })}
                                                    className={`flex-1 py-2 rounded-xl text-xs font-semibold border-2 transition-all ${
                                                        val === opt
                                                            ? opt === 'yes' ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                                            : opt === 'no' ? 'border-red-400 bg-red-50 text-red-700'
                                                            : 'border-surface-400 bg-surface-100 text-surface-700'
                                                            : 'border-surface-200 bg-white text-surface-500 hover:border-surface-300'
                                                    }`}
                                                >
                                                    {opt === 'unknown' ? '?' : opt.toUpperCase()}
                                                </button>
                                            ))}
                                        </div>
                                        {val === 'no' && (
                                            <p className="mt-1.5 text-[11px] text-amber-600 flex items-center gap-1">
                                                <span>⚠️</span>
                                                <span>{key === 'hasISP' ? 'No hospitalisation plan. Consider an Integrated Shield Plan for comprehensive medical coverage.' : 'No Personal Accident coverage. Consider a Personal Accident plan.'}</span>
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* ── Derived Sum Assured ── */}
                        {(() => {
                            const ai = analysis.protection.annualIncome || 0;
                            const yrs = analysis.protection.replacementYears || 0;
                            const infl = 1 + (analysis.protection.inflationRate || 0) / 100;
                            const base = ai * yrs * infl;

                            const policies = snapshot.insurancePolicies || [];
                            const curDeath = policies.reduce((s, p) => s + (p.death || 0), 0);
                            const curTPD = policies.reduce((s, p) => s + (p.tpd || 0), 0);
                            const curCI = policies.reduce((s, p) => s + (p.criticalIllness || 0), 0);
                            const curPA = policies.reduce((s, p) => s + (p.personalAccident || 0), 0);

                            const deathNeed = base + (analysis.protection.finalExpenses || 0) + (analysis.protection.otherExpenses || 0);
                            const rows: { label: string; gross: number; current: number; suffix?: string; formula: string }[] = [
                                { label: 'Death / Life', gross: deathNeed, current: curDeath, formula: 'AI × Yrs × Infl + Final + Other − Current' },
                                { label: 'TPD', gross: base, current: curTPD, formula: 'AI × Yrs × Infl − Current' },
                                { label: 'Critical Illness', gross: base * 1.05, current: curCI, formula: 'AI × Yrs × Infl × 1.05 − Current' },
                                { label: 'Personal Accident', gross: deathNeed, current: curPA, formula: 'Same as Death SA − Current' },
                                { label: 'Disability Income', gross: (ai * infl * 1.05) / 12, current: 0, suffix: '/mth', formula: 'AI × INF × Medical INF (1.05) ÷ 12' },
                            ];
                            return (
                                <div className="mt-6">
                                    <h4 className="text-sm font-semibold text-surface-700 mb-3">Sum Assured Needed <span className="text-[11px] font-normal text-surface-400">(net of current insurance)</span></h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                                        {rows.map((r) => {
                                            const net = Math.max(0, r.gross - r.current);
                                            return (
                                                <div key={r.label} className="p-3 rounded-xl bg-red-50/60 border border-red-100">
                                                    <p className="text-[11px] font-medium text-surface-500 mb-1">{r.label}</p>
                                                    <p className="text-base font-bold text-red-700">
                                                        {formatCurrency(Math.round(net))}
                                                        {r.suffix && <span className="text-xs font-medium text-surface-400 ml-0.5">{r.suffix}</span>}
                                                    </p>
                                                    {r.current > 0 && (
                                                        <p className="text-[10px] text-surface-400 mt-0.5 leading-tight">
                                                            Need {formatCurrency(Math.round(r.gross))} − Current {formatCurrency(Math.round(r.current))}
                                                        </p>
                                                    )}
                                                    <p className="text-[10px] text-surface-400 mt-1 leading-tight">{r.formula}</p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                )}
            </Card>

            {/* ═══ 5. CURRENT PLANS & POLICIES ═══ */}
            <Card className={`transition-all duration-200 ${openSections.currentplans ? 'ring-2 ring-primary-500/20 border-primary-300 shadow-md' : 'hover:border-surface-300'}`}>
                <div
                    onClick={() => toggleSection('currentplans')}
                    className="flex items-center justify-between cursor-pointer select-none py-1"
                >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-5 h-5 text-purple-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-lg font-bold text-surface-900">Current Plans &amp; Policies</h3>
                                {!openSections.currentplans && (
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
                                            {numPolicies} Insurance {numPolicies === 1 ? 'Policy' : 'Policies'}
                                        </span>
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
                                            {numPlans} Investment {numPlans === 1 ? 'Plan' : 'Plans'}
                                        </span>
                                    </div>
                                )}
                            </div>
                            <p className="text-xs text-surface-400">Recorded insurance policies and investment portfolios</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 ml-3" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => toggleSection('currentplans')}
                            className="p-1.5 rounded-lg text-surface-400 hover:text-surface-700 hover:bg-surface-100 transition-all"
                            aria-label={openSections.currentplans ? 'Collapse section' : 'Expand section'}
                        >
                            {openSections.currentplans ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {openSections.currentplans && (
                    <div className="mt-6 pt-6 border-t border-surface-100 animate-fade-in">
                        <CurrentPlansSection snapshot={snapshot} onSnapshotChange={onSnapshotChange} />
                    </div>
                )}
            </Card>

            {/* ═══ 6. CONSULTANT NOTES ═══ */}
            <Card className={`transition-all duration-200 ${openSections.notes ? 'ring-2 ring-primary-500/20 border-primary-300 shadow-md' : 'hover:border-surface-300'}`}>
                <div
                    onClick={() => toggleSection('notes')}
                    className="flex items-center justify-between cursor-pointer select-none py-1"
                >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                            <StickyNote className="w-5 h-5 text-slate-600" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-lg font-bold text-surface-900">Consultant Notes</h3>
                                {!openSections.notes && (
                                    <span className="text-xs text-surface-500 italic max-w-md truncate">
                                        {notes.trim() ? `"${notes.length > 60 ? notes.slice(0, 60) + '...' : notes}"` : 'No notes added yet'}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-surface-400">Add any observations or notes from this consultation</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 ml-3" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => toggleSection('notes')}
                            className="p-1.5 rounded-lg text-surface-400 hover:text-surface-700 hover:bg-surface-100 transition-all"
                            aria-label={openSections.notes ? 'Collapse section' : 'Expand section'}
                        >
                            {openSections.notes ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {openSections.notes && (
                    <div className="mt-6 pt-6 border-t border-surface-100 animate-fade-in">
                        <textarea
                            className="w-full px-4 py-3 rounded-xl border border-surface-200 bg-surface-50 text-sm font-semibold text-surface-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all min-h-[120px] resize-y"
                            placeholder="E.g. Client is interested in increasing CPF top-ups, considering term life insurance, wants to review again in 6 months..."
                            value={notes}
                            onChange={(e) => onNotesChange(e.target.value)}
                        />
                    </div>
                )}
            </Card>

            {/* Next button */}
            {onNext && (
                <div className="pt-2">
                    <Button
                        onClick={onNext}
                        icon={<ArrowRight className="w-4 h-4" />}
                        className="flex-row-reverse w-full sm:w-auto justify-center"
                    >
                        Next: View Report
                    </Button>
                </div>
            )}
        </div>
    );
}
