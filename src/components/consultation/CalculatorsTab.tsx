'use client';

import { useState, useMemo } from 'react';
import Card from '@/components/ui/Card';
import {
    Calculator,
    TrendingUp,
    Shield,
    Home,
    GraduationCap,
    PiggyBank,
    DollarSign,
    RefreshCw,
    Landmark,
    Building2,
} from 'lucide-react';

type CalculatorType = 'retirement' | 'education' | 'emergency' | 'compound' | 'loan' | 'insurance' | 'cpf' | 'hdb';

interface CalculatorConfig {
    id: CalculatorType;
    title: string;
    description: string;
    icon: React.ElementType;
    color: string;
}

const calculators: CalculatorConfig[] = [
    { id: 'retirement', title: 'Retirement Savings', description: 'Plan your retirement goal', icon: PiggyBank, color: 'from-amber-500 to-orange-600' },
    { id: 'education', title: 'Education Fund', description: 'Plan for education costs', icon: GraduationCap, color: 'from-pink-500 to-rose-600' },
    { id: 'emergency', title: 'Emergency Fund', description: 'How much buffer do you need?', icon: DollarSign, color: 'from-red-500 to-rose-600' },
    { id: 'compound', title: 'Compound Interest', description: 'See how your money grows over time', icon: TrendingUp, color: 'from-emerald-500 to-teal-600' },
    { id: 'loan', title: 'Loan Repayment', description: 'Calculate monthly payments & total interest', icon: Home, color: 'from-blue-500 to-cyan-600' },
    { id: 'insurance', title: 'Insurance Coverage', description: 'Estimate your protection needs', icon: Shield, color: 'from-violet-500 to-purple-600' },
    { id: 'cpf', title: 'CPF Projection', description: 'Project OA / SA / MA balances', icon: Landmark, color: 'from-sky-500 to-blue-600' },
    { id: 'hdb', title: 'HDB Affordability', description: 'How much HDB flat can you afford?', icon: Building2, color: 'from-teal-500 to-emerald-600' },
];

const fmt = (n: number) => n.toLocaleString('en-SG', { maximumFractionDigits: 0 });
const fmtCurrency = (n: number) => `$${fmt(n)}`;

function InputField({ label, value, onChange, prefix, suffix }: {
    label: string; value: number; onChange: (v: number) => void; prefix?: string; suffix?: string;
}) {
    return (
        <div>
            <label className="block text-xs font-semibold text-surface-500 mb-1.5">{label}</label>
            <div className="relative">
                {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-surface-400">{prefix}</span>}
                <input
                    type="number"
                    value={value || ''}
                    onChange={(e) => onChange(Number(e.target.value))}
                    className={`w-full ${prefix ? 'pl-7' : 'pl-3'} ${suffix ? 'pr-10' : 'pr-3'} py-2.5 rounded-xl border border-surface-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all`}
                />
                {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-surface-400">{suffix}</span>}
            </div>
        </div>
    );
}

function ResultRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
    return (
        <div className={`flex justify-between items-center py-2.5 ${highlight ? '' : 'border-b border-surface-100'}`}>
            <span className="text-sm text-surface-500">{label}</span>
            <span className={`text-sm font-bold ${highlight ? 'text-primary-600 text-base' : 'text-surface-900'}`}>{value}</span>
        </div>
    );
}

/* ─── Individual Calculators ───────────────────────────────────────────────── */

function CompoundInterestCalc() {
    const [principal, setPrincipal] = useState(10000);
    const [monthly, setMonthly] = useState(500);
    const [rate, setRate] = useState(6);
    const [years, setYears] = useState(20);

    const result = useMemo(() => {
        const r = rate / 100 / 12;
        const n = years * 12;
        const fvPrincipal = principal * Math.pow(1 + r, n);
        const fvMonthly = monthly * ((Math.pow(1 + r, n) - 1) / r);
        const total = fvPrincipal + fvMonthly;
        const contributed = principal + monthly * n;
        return { total, contributed, interest: total - contributed };
    }, [principal, monthly, rate, years]);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField label="Initial Amount" value={principal} onChange={setPrincipal} prefix="$" />
                <InputField label="Monthly Contribution" value={monthly} onChange={setMonthly} prefix="$" />
                <InputField label="Annual Return" value={rate} onChange={setRate} suffix="%" />
                <InputField label="Time Period" value={years} onChange={setYears} suffix="yrs" />
            </div>
            <div className="bg-surface-50 rounded-xl p-4">
                <ResultRow label="Total Contributed" value={fmtCurrency(result.contributed)} />
                <ResultRow label="Interest Earned" value={fmtCurrency(result.interest)} />
                <ResultRow label="Future Value" value={fmtCurrency(result.total)} highlight />
            </div>
        </div>
    );
}

function LoanRepaymentCalc() {
    const [loanAmount, setLoanAmount] = useState(500000);
    const [interestRate, setInterestRate] = useState(3.5);
    const [loanTerm, setLoanTerm] = useState(25);

    const result = useMemo(() => {
        const r = interestRate / 100 / 12;
        const n = loanTerm * 12;
        const monthlyPayment = loanAmount * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const totalPaid = monthlyPayment * n;
        return { monthlyPayment, totalPaid, totalInterest: totalPaid - loanAmount };
    }, [loanAmount, interestRate, loanTerm]);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField label="Loan Amount" value={loanAmount} onChange={setLoanAmount} prefix="$" />
                <InputField label="Interest Rate" value={interestRate} onChange={setInterestRate} suffix="%" />
                <InputField label="Loan Term" value={loanTerm} onChange={setLoanTerm} suffix="yrs" />
            </div>
            <div className="bg-surface-50 rounded-xl p-4">
                <ResultRow label="Monthly Payment" value={fmtCurrency(result.monthlyPayment)} />
                <ResultRow label="Total Interest" value={fmtCurrency(result.totalInterest)} />
                <ResultRow label="Total Amount Paid" value={fmtCurrency(result.totalPaid)} highlight />
            </div>
        </div>
    );
}

function InsuranceCoverageCalc() {
    const [annualIncome, setAnnualIncome] = useState(60000);
    const [yearlyExpenses, setYearlyExpenses] = useState(36000);
    const [incomeProtectionYears, setIncomeProtectionYears] = useState(10);
    const [existingCoverage, setExistingCoverage] = useState(100000);
    const [liabilities, setLiabilities] = useState(300000);
    const [finalExpenses, setFinalExpenses] = useState(20000);

    const result = useMemo(() => {
        const incomeReplacementNeed = annualIncome * incomeProtectionYears;
        const totalNeed = incomeReplacementNeed + yearlyExpenses + liabilities + finalExpenses;
        const gap = Math.max(0, totalNeed - existingCoverage);
        return { incomeReplacementNeed, totalNeed, gap };
    }, [annualIncome, yearlyExpenses, incomeProtectionYears, existingCoverage, liabilities, finalExpenses]);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField label="Annual Income" value={annualIncome} onChange={setAnnualIncome} prefix="$" />
                <InputField label="Yearly Expenses" value={yearlyExpenses} onChange={setYearlyExpenses} prefix="$" />
                <InputField label="Income Protection (years)" value={incomeProtectionYears} onChange={setIncomeProtectionYears} suffix="yrs" />
                <InputField label="Existing Coverage" value={existingCoverage} onChange={setExistingCoverage} prefix="$" />
                <InputField label="Liabilities (Mortgage etc)" value={liabilities} onChange={setLiabilities} prefix="$" />
                <InputField label="Final Expenses" value={finalExpenses} onChange={setFinalExpenses} prefix="$" />
            </div>
            <div className="bg-surface-50 rounded-xl p-4">
                <ResultRow label="Income Replacement Need" value={fmtCurrency(result.incomeReplacementNeed)} />
                <ResultRow label="Total Coverage Needed" value={fmtCurrency(result.totalNeed)} />
                <ResultRow label="Coverage Gap" value={fmtCurrency(result.gap)} highlight />
            </div>
        </div>
    );
}

function RetirementSavingsCalc() {
    const [currentAge, setCurrentAge] = useState(30);
    const [retirementAge, setRetirementAge] = useState(65);
    const [monthlyIncome, setMonthlyIncome] = useState(5000);
    const [monthlyExpenses, setMonthlyExpenses] = useState(3000);
    const [expectedRetirementIncome, setExpectedRetirementIncome] = useState(1500);
    const [returnRate, setReturnRate] = useState(5);

    const result = useMemo(() => {
        const yearsToRetire = retirementAge - currentAge;
        const retirementYears = 25;
        // Inflate current expenses to retirement age
        const inflatedMonthly = monthlyExpenses * Math.pow(1.03, yearsToRetire);
        // Monthly shortfall at retirement = inflated expenses - expected retirement income
        const monthlyShortfall = Math.max(0, inflatedMonthly - expectedRetirementIncome);
        // Total fund needed to cover the shortfall for 25 years
        const totalNeeded = monthlyShortfall * 12 * retirementYears;
        // Monthly savings capacity (income - expenses)
        const monthlySavingsCapacity = Math.max(0, monthlyIncome - monthlyExpenses);
        // Future value of savings if invested at return rate
        const r = returnRate / 100 / 12;
        const n = yearsToRetire * 12;
        const fvSavings = monthlySavingsCapacity > 0 && r > 0
            ? monthlySavingsCapacity * ((Math.pow(1 + r, n) - 1) / r)
            : monthlySavingsCapacity * n;
        // Calculate gap (negative = surplus)
        const rawGap = totalNeeded - fvSavings;
        const hasSurplus = rawGap <= 0;
        const surplus = Math.abs(rawGap);
        const gap = Math.max(0, rawGap);
        const monthlyNeeded = gap > 0 && r > 0 && n > 0
            ? gap * r / (Math.pow(1 + r, n) - 1)
            : 0;
        return { totalNeeded, fvSavings, gap, surplus, hasSurplus, monthlyNeeded, inflatedMonthly, monthlyShortfall, monthlySavingsCapacity };
    }, [currentAge, retirementAge, monthlyIncome, monthlyExpenses, expectedRetirementIncome, returnRate]);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField label="Current Age" value={currentAge} onChange={setCurrentAge} suffix="yrs" />
                <InputField label="Intended Retirement Age" value={retirementAge} onChange={setRetirementAge} suffix="yrs" />
                <InputField label="Monthly Income" value={monthlyIncome} onChange={setMonthlyIncome} prefix="$" />
                <InputField label="Monthly Expenses" value={monthlyExpenses} onChange={setMonthlyExpenses} prefix="$" />
                <InputField label="Expected Retirement Income" value={expectedRetirementIncome} onChange={setExpectedRetirementIncome} prefix="$" />
                <InputField label="Expected Annual Return" value={returnRate} onChange={setReturnRate} suffix="%" />
            </div>
            <div className="bg-surface-50 rounded-xl p-4">
                <ResultRow label="Est. Monthly Need at Retirement" value={fmtCurrency(result.inflatedMonthly)} />
                <ResultRow label="Monthly Shortfall at Retirement" value={fmtCurrency(result.monthlyShortfall)} />
                <ResultRow label="Total Retirement Fund Needed" value={fmtCurrency(result.totalNeeded)} />
                <ResultRow label="Projected Savings (at retirement)" value={fmtCurrency(result.fvSavings)} />
                {result.hasSurplus ? (
                    <>
                        <ResultRow label="Surplus" value={`+${fmtCurrency(result.surplus)}`} highlight />
                        <div className="flex justify-between items-center py-2.5">
                            <span className="text-sm text-surface-500">Additional Monthly Savings Needed</span>
                            <span className="text-sm font-bold text-emerald-600">On Track ✓</span>
                        </div>
                    </>
                ) : (
                    <>
                        <ResultRow label="Gap" value={fmtCurrency(result.gap)} />
                        <ResultRow label="Additional Monthly Savings Needed" value={fmtCurrency(result.monthlyNeeded)} highlight />
                    </>
                )}
            </div>
        </div>
    );
}

function EducationFundCalc() {
    const [yearsToUni, setYearsToUni] = useState(15);
    const [totalCost, setTotalCost] = useState(80000);
    const [currentSaved, setCurrentSaved] = useState(5000);
    const [returnRate, setReturnRate] = useState(5);

    const result = useMemo(() => {
        const inflatedCost = totalCost * Math.pow(1.05, yearsToUni);
        const r = returnRate / 100 / 12;
        const n = yearsToUni * 12;
        const fvSaved = currentSaved * Math.pow(1 + r, n);
        const gap = Math.max(0, inflatedCost - fvSaved);
        const monthlyNeeded = gap > 0 ? gap * r / (Math.pow(1 + r, n) - 1) : 0;
        return { inflatedCost, fvSaved, gap, monthlyNeeded };
    }, [yearsToUni, totalCost, currentSaved, returnRate]);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField label="Years Until University" value={yearsToUni} onChange={setYearsToUni} suffix="yrs" />
                <InputField label="Total Cost (today's value)" value={totalCost} onChange={setTotalCost} prefix="$" />
                <InputField label="Current Savings" value={currentSaved} onChange={setCurrentSaved} prefix="$" />
                <InputField label="Expected Annual Return" value={returnRate} onChange={setReturnRate} suffix="%" />
            </div>
            <div className="bg-surface-50 rounded-xl p-4">
                <ResultRow label="Projected Cost (with inflation)" value={fmtCurrency(result.inflatedCost)} />
                <ResultRow label="Future Value of Savings" value={fmtCurrency(result.fvSaved)} />
                <ResultRow label="Gap" value={fmtCurrency(result.gap)} />
                <ResultRow label="Monthly Savings Needed" value={fmtCurrency(result.monthlyNeeded)} highlight />
            </div>
        </div>
    );
}

function EmergencyFundCalc() {
    const [monthlyExpenses, setMonthlyExpenses] = useState(3000);
    const [targetMonths, setTargetMonths] = useState(6);
    const [currentEmergency, setCurrentEmergency] = useState(5000);

    const result = useMemo(() => {
        const target = monthlyExpenses * targetMonths;
        const gap = Math.max(0, target - currentEmergency);
        const currentMonths = monthlyExpenses > 0 ? currentEmergency / monthlyExpenses : 0;
        return { target, gap, currentMonths };
    }, [monthlyExpenses, targetMonths, currentEmergency]);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField label="Monthly Expenses" value={monthlyExpenses} onChange={setMonthlyExpenses} prefix="$" />
                <InputField label="Target Months" value={targetMonths} onChange={setTargetMonths} suffix="mos" />
                <InputField label="Current Emergency Fund" value={currentEmergency} onChange={setCurrentEmergency} prefix="$" />
            </div>
            <div className="bg-surface-50 rounded-xl p-4">
                <ResultRow label="Current Buffer" value={`${result.currentMonths.toFixed(1)} months`} />
                <ResultRow label="Target Fund" value={fmtCurrency(result.target)} />
                <ResultRow label="Amount to Save" value={fmtCurrency(result.gap)} highlight />
            </div>
        </div>
    );
}

function CPFProjectionCalc() {
    const [age, setAge] = useState(30);
    const [monthlyWage, setMonthlyWage] = useState(6000);
    const [oa, setOa] = useState(30000);
    const [sa, setSa] = useState(15000);
    const [ma, setMa] = useState(20000);
    const [projectYears, setProjectYears] = useState(10);

    const result = useMemo(() => {
        // CPF Ordinary Wage ceiling (2025): $7,400/month
        const OW_CEILING = 7400;
        // Interest floors: OA 2.5%, SA & MA 4.0%
        const OA_RATE = 0.025, SA_RATE = 0.04, MA_RATE = 0.04;

        // Age-banded contribution rates (total, employer + employee) and allocation.
        // Allocation fractions of TOTAL contribution to OA / SA / MA.
        function bands(a: number) {
            if (a <= 35) return { total: 0.37, oa: 0.6217, sa: 0.1621, ma: 0.2162 };
            if (a <= 45) return { total: 0.37, oa: 0.5677, sa: 0.1891, ma: 0.2432 };
            if (a <= 50) return { total: 0.37, oa: 0.5136, sa: 0.2162, ma: 0.2702 };
            if (a <= 55) return { total: 0.37, oa: 0.4055, sa: 0.3108, ma: 0.2837 };
            if (a <= 60) return { total: 0.325, oa: 0.3694, sa: 0.3077, ma: 0.3229 };
            if (a <= 65) return { total: 0.235, oa: 0.149, sa: 0.4043, ma: 0.4468 };
            if (a <= 70) return { total: 0.165, oa: 0.0607, sa: 0.303, ma: 0.6363 };
            return { total: 0.125, oa: 0.08, sa: 0.08, ma: 0.84 };
        }

        let curOA = oa, curSA = sa, curMA = ma, curAge = age;
        const cappedWage = Math.min(monthlyWage, OW_CEILING);

        for (let y = 0; y < projectYears; y++) {
            const b = bands(curAge);
            const annualContribution = cappedWage * b.total * 12;
            curOA += annualContribution * b.oa;
            curSA += annualContribution * b.sa;
            curMA += annualContribution * b.ma;
            // Apply annual interest (simplified: end-of-year compounding)
            curOA *= 1 + OA_RATE;
            curSA *= 1 + SA_RATE;
            curMA *= 1 + MA_RATE;
            curAge++;
        }
        const total = curOA + curSA + curMA;
        return { curOA, curSA, curMA, total, endAge: curAge };
    }, [age, monthlyWage, oa, sa, ma, projectYears]);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField label="Current Age" value={age} onChange={setAge} suffix="yrs" />
                <InputField label="Monthly Wage" value={monthlyWage} onChange={setMonthlyWage} prefix="$" />
                <InputField label="Current OA Balance" value={oa} onChange={setOa} prefix="$" />
                <InputField label="Current SA Balance" value={sa} onChange={setSa} prefix="$" />
                <InputField label="Current MA Balance" value={ma} onChange={setMa} prefix="$" />
                <InputField label="Project Forward" value={projectYears} onChange={setProjectYears} suffix="yrs" />
            </div>
            <div className="bg-surface-50 rounded-xl p-4">
                <ResultRow label={`Ordinary Account (OA) at ${result.endAge}`} value={fmtCurrency(result.curOA)} />
                <ResultRow label={`Special Account (SA) at ${result.endAge}`} value={fmtCurrency(result.curSA)} />
                <ResultRow label={`MediSave (MA) at ${result.endAge}`} value={fmtCurrency(result.curMA)} />
                <ResultRow label="Total CPF Balance" value={fmtCurrency(result.total)} highlight />
            </div>
            <p className="text-[11px] text-surface-400 leading-relaxed">
                Estimate only. Uses CPF Ordinary Wage ceiling of $7,400/mo, age-banded contribution &amp; allocation
                rates, and floor interest rates (OA 2.5%, SA/MA 4.0%). Excludes the extra 1% on the first $60k,
                Basic Healthcare Sum cap on MA, and RA formation at 55. Verify with CPF Board for planning.
            </p>
        </div>
    );
}

function HDBAffordabilityCalc() {
    const [combinedIncome, setCombinedIncome] = useState(8000);
    const [existingDebt, setExistingDebt] = useState(500);
    const [cashCpfSavings, setCashCpfSavings] = useState(80000);
    const [interestRate, setInterestRate] = useState(2.6);
    const [loanTerm, setLoanTerm] = useState(25);

    const result = useMemo(() => {
        // HDB loan: Mortgage Servicing Ratio (MSR) cap = 30% of gross monthly income.
        // Also respect TDSR 55% (all debt) as an upper bound.
        const msrCap = combinedIncome * 0.30;
        const tdsrCap = combinedIncome * 0.55 - existingDebt;
        const maxMonthlyRepayment = Math.max(0, Math.min(msrCap, tdsrCap));

        const r = interestRate / 100 / 12;
        const n = loanTerm * 12;
        // Max loan from monthly repayment (present value of annuity)
        const maxLoan = r > 0
            ? maxMonthlyRepayment * (1 - Math.pow(1 + r, -n)) / r
            : maxMonthlyRepayment * n;

        // HDB loan LTV up to 75% (2025). Property price limited by both loan and downpayment.
        const priceFromLoan = maxLoan / 0.75;
        // Downpayment (25%) must be covered by savings; 20% can be CPF/cash, 5% cash.
        const priceFromSavings = cashCpfSavings / 0.25;
        const maxPropertyPrice = Math.min(priceFromLoan, priceFromSavings);
        const requiredDownpayment = maxPropertyPrice * 0.25;
        const loanNeeded = maxPropertyPrice - requiredDownpayment;

        return { maxMonthlyRepayment, maxLoan, maxPropertyPrice, requiredDownpayment, loanNeeded, limitedBySavings: priceFromSavings < priceFromLoan };
    }, [combinedIncome, existingDebt, cashCpfSavings, interestRate, loanTerm]);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField label="Combined Monthly Income" value={combinedIncome} onChange={setCombinedIncome} prefix="$" />
                <InputField label="Existing Monthly Debt" value={existingDebt} onChange={setExistingDebt} prefix="$" />
                <InputField label="Cash + CPF for Purchase" value={cashCpfSavings} onChange={setCashCpfSavings} prefix="$" />
                <InputField label="Loan Interest Rate" value={interestRate} onChange={setInterestRate} suffix="%" />
                <InputField label="Loan Term" value={loanTerm} onChange={setLoanTerm} suffix="yrs" />
            </div>
            <div className="bg-surface-50 rounded-xl p-4">
                <ResultRow label="Max Monthly Repayment (MSR 30%)" value={fmtCurrency(result.maxMonthlyRepayment)} />
                <ResultRow label="Max Loan Amount" value={fmtCurrency(result.loanNeeded)} />
                <ResultRow label="Required Downpayment (25%)" value={fmtCurrency(result.requiredDownpayment)} />
                <ResultRow label="Max HDB Flat Price" value={fmtCurrency(result.maxPropertyPrice)} highlight />
            </div>
            <p className="text-[11px] text-surface-400 leading-relaxed">
                {result.limitedBySavings
                    ? 'Your affordability is currently limited by available cash/CPF for the downpayment.'
                    : 'Your affordability is currently limited by the loan repayment cap.'}
                {' '}Estimate only. Uses MSR 30%, TDSR 55%, and HDB loan LTV 75%. Actual eligibility depends on HDB/bank
                assessment, income stability, and property valuation.
            </p>
        </div>
    );
}

/* ─── Main Component ───────────────────────────────────────────────────────── */

export default function CalculatorsTab() {
    const [activeCalc, setActiveCalc] = useState<CalculatorType>('retirement');

    const calcComponents: Record<CalculatorType, React.ReactNode> = {
        retirement: <RetirementSavingsCalc />,
        education: <EducationFundCalc />,
        emergency: <EmergencyFundCalc />,
        compound: <CompoundInterestCalc />,
        loan: <LoanRepaymentCalc />,
        insurance: <InsuranceCoverageCalc />,
        cpf: <CPFProjectionCalc />,
        hdb: <HDBAffordabilityCalc />,
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                    <Calculator className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                    <h2 className="text-lg sm:text-xl font-bold text-surface-900">One Affinity Financial Calculators</h2>
                    <p className="text-xs sm:text-sm text-surface-400">Quick calculations for common planning scenarios</p>
                </div>
            </div>

            {/* Calculator Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {calculators.map((calc) => {
                    const Icon = calc.icon;
                    const isActive = activeCalc === calc.id;
                    return (
                        <button
                            key={calc.id}
                            onClick={() => setActiveCalc(calc.id)}
                            className={`p-3 sm:p-4 rounded-2xl text-left transition-all duration-200 border ${
                                isActive
                                    ? 'bg-white border-primary-300 shadow-lg shadow-primary-500/10 ring-1 ring-primary-200'
                                    : 'bg-white border-surface-200 hover:border-surface-300 hover:shadow-sm'
                            }`}
                        >
                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${calc.color} flex items-center justify-center mb-2`}>
                                <Icon className="w-4 h-4 text-white" />
                            </div>
                            <h4 className="text-xs font-bold text-surface-900">{calc.title}</h4>
                            <p className="text-[10px] text-surface-400 mt-0.5 hidden sm:block">{calc.description}</p>
                        </button>
                    );
                })}
            </div>

            {/* Active Calculator */}
            <Card>
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-base sm:text-lg font-bold text-surface-900">
                        {calculators.find((c) => c.id === activeCalc)?.title}
                    </h3>
                    <button
                        onClick={() => setActiveCalc(activeCalc)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-100 hover:bg-surface-200 text-surface-500 text-xs transition-all"
                    >
                        <RefreshCw className="w-3 h-3" />
                        Reset
                    </button>
                </div>
                {calcComponents[activeCalc]}
            </Card>
        </div>
    );
}
