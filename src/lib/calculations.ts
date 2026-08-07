import { FinancialSnapshot, NeedsAnalysis } from './mock-data';

export interface ProtectionBreakdown {
    /** Death SA = AI × Years × (1+infl) + FinalExp + OtherExp */
    deathSA: number;
    /** TPD / total-disability SA = AI × Years × (1+infl) */
    tpdSA: number;
    /** Critical Illness SA = AI × Years × (1+infl) × 1.05 (medical inflation) */
    criticalIllnessSA: number;
    /** Disability Income SA (monthly) = AI × Years × (1+infl) × 1.05 ÷ 12 */
    disabilityIncomeSA: number;
    /** Personal Accident SA — currently equals Death SA. */
    accidentalSA: number;
    /** Aggregate protection need (Death SA is the umbrella figure). */
    totalNeed: number;
    /** Echoes of inputs for display. */
    annualIncome: number;
    replacementYears: number;
    inflationMultiplier: number;
    finalExpenses: number;
    otherExpenses: number;
}

export interface RetirementBreakdown {
    totalCorpusNeeded: number;
    monthlyIncomeAdjusted: number;
    yearsToRetirement: number;
}

export interface GapResult {
    protectionGap: number;
    retirementGap: number;
    protectionBreakdown: ProtectionBreakdown;
    retirementBreakdown: RetirementBreakdown;
    currentCoverage: number;
    currentInvestableAssets: number;
}

export interface NetWorthResult {
    totalAssets: number;
    totalLiabilities: number;
    netWorth: number;
}

export interface CashFlowResult {
    totalIncome: number;
    totalExpenses: number;
    netCashFlow: number;
    surplusPercent: number;
}

// ── Aggregation helpers (annual income/expense) ──
export function totalAnnualIncome(snapshot: FinancialSnapshot): number {
    const i = snapshot.income;
    return i.employment + (i.commission || 0) + i.business + i.investmentIncome + i.dividends + i.rental + i.others;
}

export function totalAnnualExpenses(snapshot: FinancialSnapshot): number {
    const e = snapshot.expenses;
    return e.liabilities + e.insurancePremiums + e.cpf + e.debtRepayment + e.rental +
        (e.food || 0) + (e.transport || 0) + (e.shopping || 0) + e.personal + e.dependent + e.incomeTax + e.others;
}

export function totalAssets(snapshot: FinancialSnapshot): number {
    const a = snapshot.assets;
    return a.cashSavings + a.propertyValue + a.cpfOA + a.cpfSA + a.cpfRA +
        a.cpfMA + a.srs + a.business + a.others + a.lifeInsuranceCashValue + a.unitTrust + a.stock;
}

export function totalLiabilities(snapshot: FinancialSnapshot): number {
    const l = snapshot.liabilities;
    return l.mortgage + l.automobileLoan + l.educationLoan + l.creditLoan + l.others;
}

export function calculateNetWorth(snapshot: FinancialSnapshot): NetWorthResult {
    const ta = totalAssets(snapshot);
    const tl = totalLiabilities(snapshot);
    return { totalAssets: ta, totalLiabilities: tl, netWorth: ta - tl };
}

export function calculateCashFlow(snapshot: FinancialSnapshot): CashFlowResult {
    const totalIncome = totalAnnualIncome(snapshot);
    const totalExpenses = totalAnnualExpenses(snapshot);
    const netCashFlow = totalIncome - totalExpenses;
    const surplusPercent = totalIncome > 0 ? (netCashFlow / totalIncome) * 100 : 0;
    return { totalIncome, totalExpenses, netCashFlow, surplusPercent };
}

export function calculateProtectionNeed(
    snapshot: FinancialSnapshot,
    analysis: NeedsAnalysis
): ProtectionBreakdown {
    const p = analysis.protection;
    // Fall back to snapshot's annual employment income if advisor hasn't keyed one in.
    const annualIncome = p.annualIncome || totalAnnualIncome(snapshot) || snapshot.income.employment;
    const years = p.replacementYears || 0;
    const infl = 1 + (p.inflationRate || 0) / 100;
    const base = annualIncome * years * infl;

    const deathSA = base + (p.finalExpenses || 0) + (p.otherExpenses || 0);
    const tpdSA = base;
    const criticalIllnessSA = base * 1.05;
    // Disability Income: AI × INF × Medical INF (1.05) ÷ 12  (no years multiplier)
    const disabilityIncomeSA = (annualIncome * infl * 1.05) / 12;
    const accidentalSA = deathSA;

    return {
        deathSA,
        tpdSA,
        criticalIllnessSA,
        disabilityIncomeSA,
        accidentalSA,
        totalNeed: deathSA,
        annualIncome,
        replacementYears: years,
        inflationMultiplier: infl,
        finalExpenses: p.finalExpenses || 0,
        otherExpenses: p.otherExpenses || 0,
    };
}

export function calculateRetirementCorpus(
    analysis: NeedsAnalysis,
    currentAge: number
): RetirementBreakdown {
    const yearsToRetirement = Math.max(0, analysis.retirement.targetRetirementAge - currentAge);
    const inflationFactor = Math.pow(1 + analysis.retirement.inflationRate / 100, yearsToRetirement);
    const monthlyIncomeAdjusted = analysis.retirement.monthlyRetirementIncome * inflationFactor;

    // Factor in ROI: future value of needed corpus discounted by expected returns
    const roiRate = analysis.retirement.roiRate / 100;
    const annualNeed = monthlyIncomeAdjusted * 12;

    // Present value of annuity: PV = PMT × [(1 - (1+r)^-n) / r]
    let totalCorpusNeeded: number;
    if (roiRate > 0) {
        totalCorpusNeeded = annualNeed * ((1 - Math.pow(1 + roiRate, -analysis.retirement.retirementDuration)) / roiRate);
    } else {
        totalCorpusNeeded = annualNeed * analysis.retirement.retirementDuration;
    }

    return { totalCorpusNeeded, monthlyIncomeAdjusted, yearsToRetirement };
}

// Investable / retirement-eligible assets (liquid + CPF retirement pots + SRS).
// Excludes property, automobile, medisave (locked), life-insurance cash value.
// Includes the realisable value of any individually-recorded investment plans.
export function investableAssets(snapshot: FinancialSnapshot): number {
    const a = snapshot.assets;
    const planValue = (snapshot.investmentPlans || [])
        .reduce((s, p) => s + (p.currentRealisableValue || 0), 0);
    return a.cashSavings + a.unitTrust + a.stock + a.srs + a.cpfOA + a.cpfSA + a.cpfRA + a.business + planValue;
}

// Total protection coverage = sum over recorded policies (quick-entry block removed).
export function currentCoverage(snapshot: FinancialSnapshot): number {
    const fromPolicies = (snapshot.insurancePolicies || [])
        .reduce((s, p) => s + (p.death || 0) + (p.tpd || 0) + (p.criticalIllness || 0), 0);
    // Legacy quick-entry totals kept as fallback for rows saved before the rework.
    const legacyBase =
        (snapshot.insurance?.deathCoverage || 0) +
        (snapshot.insurance?.tpdCoverage || 0) +
        (snapshot.insurance?.criticalIllnessCoverage || 0);
    return fromPolicies > 0 ? fromPolicies : legacyBase;
}

export function calculateGaps(
    snapshot: FinancialSnapshot,
    analysis: NeedsAnalysis,
    currentAge: number
): GapResult {
    const protectionBreakdown = calculateProtectionNeed(snapshot, analysis);
    const retirementBreakdown = calculateRetirementCorpus(analysis, currentAge);

    const coverage = currentCoverage(snapshot);

    const currentInvestableAssets = investableAssets(snapshot);

    const protectionGap = protectionBreakdown.totalNeed - coverage;
    const retirementGap = retirementBreakdown.totalCorpusNeeded - currentInvestableAssets;

    return {
        protectionGap,
        retirementGap,
        protectionBreakdown,
        retirementBreakdown,
        currentCoverage: coverage,
        currentInvestableAssets,
    };
}

export function calculateRecommendedBudget(
    retirementGap: number,
    yearsToRetirement: number,
    roiRate: number
): number {
    if (yearsToRetirement <= 0) return 0;
    const monthsToRetirement = yearsToRetirement * 12;
    const monthlyRate = roiRate / 100 / 12;

    // PMT = FV × r / [(1+r)^n - 1]
    if (monthlyRate > 0) {
        return (retirementGap * monthlyRate) / (Math.pow(1 + monthlyRate, monthsToRetirement) - 1);
    }
    return retirementGap / monthsToRetirement;
}

export function formatCurrency(amount: number): string {
    const absAmount = Math.abs(amount);
    if (absAmount >= 1000000) {
        return `$${(amount / 1000000).toFixed(2)}M`;
    }
    return new Intl.NumberFormat('en-SG', {
        style: 'currency',
        currency: 'SGD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export interface ROIScenario {
    rate: number;
    monthlyAmount: number;
}

export function calculateRecommendedBudgetAtRates(
    retirementGap: number,
    yearsToRetirement: number,
    rates: number[] = [0.05, 3, 8]
): ROIScenario[] {
    return rates.map((rate) => ({
        rate,
        monthlyAmount: calculateRecommendedBudget(retirementGap, yearsToRetirement, rate),
    }));
}

export function getAge(dob: string): number {
    const today = new Date();
    const birth = new Date(dob);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
}

// ─── CPF Retirement Sums (BRS / FRS / ERS) ───────────────────────────────────
// CPF retirement sum tiers for cohort turning 55 in 2025.
// Source: CPF Board (Basic/Full/Enhanced Retirement Sum).
export const CPF_BRS = 106_500;  // Basic Retirement Sum
export const CPF_FRS = 213_000;  // Full Retirement Sum (2 × BRS)
export const CPF_ERS = 426_000;  // Enhanced Retirement Sum (4 × BRS / 2 × FRS)

export interface CPFRetirementStatus {
    /** Total CPF earmarked for retirement (RA + SA). */
    cpfRetirementSavings: number;
    /** Which tier the client has reached. */
    tier: 'Below BRS' | 'BRS' | 'FRS' | 'ERS';
    /** Shortfall to the next tier (0 if at ERS). */
    shortfallToNext: number;
    /** The next tier's label + target (null if already at ERS). */
    nextTier: { label: string; target: number } | null;
    /** Progress % toward FRS (capped 100). */
    percentOfFRS: number;
}

/**
 * Assess CPF retirement readiness against BRS / FRS / ERS.
 * Uses RA + SA (the two accounts that fund retirement payouts).
 */
export function calculateCPFRetirementStatus(snapshot: FinancialSnapshot): CPFRetirementStatus {
    const total = (snapshot.assets.cpfRA || 0) + (snapshot.assets.cpfSA || 0);

    let tier: CPFRetirementStatus['tier'];
    let nextTier: CPFRetirementStatus['nextTier'];
    let shortfallToNext = 0;

    if (total >= CPF_ERS) {
        tier = 'ERS';
        nextTier = null;
    } else if (total >= CPF_FRS) {
        tier = 'FRS';
        nextTier = { label: 'ERS', target: CPF_ERS };
        shortfallToNext = CPF_ERS - total;
    } else if (total >= CPF_BRS) {
        tier = 'BRS';
        nextTier = { label: 'FRS', target: CPF_FRS };
        shortfallToNext = CPF_FRS - total;
    } else {
        tier = 'Below BRS';
        nextTier = { label: 'BRS', target: CPF_BRS };
        shortfallToNext = CPF_BRS - total;
    }

    return {
        cpfRetirementSavings: total,
        tier,
        shortfallToNext,
        nextTier,
        percentOfFRS: Math.min(100, (total / CPF_FRS) * 100),
    };
}
