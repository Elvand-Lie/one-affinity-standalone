'use client';

import { useState } from 'react';
import { FactFind, RISK_OBJECTIVES } from '@/lib/mock-data';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { ClipboardList, ShieldCheck, Target, ArrowRight, Info } from 'lucide-react';

interface FactFindTabProps {
    factFind: FactFind;
    onChange: (ff: FactFind) => void;
    onNext?: () => void;
}

// Risk questionnaire — 5 questions, each 0-20 points → 0-100 score.
const RISK_QUESTIONS: { key: string; question: string; options: { label: string; points: number }[] }[] = [
    {
        key: 'q1',
        question: 'How would you react if your portfolio dropped 20% in a year?',
        options: [
            { label: 'Sell everything immediately', points: 0 },
            { label: 'Sell some to cut losses', points: 5 },
            { label: 'Do nothing and wait', points: 12 },
            { label: 'Buy more at lower prices', points: 20 },
        ],
    },
    {
        key: 'q2',
        question: 'What is your primary investment goal?',
        options: [
            { label: 'Preserve capital', points: 0 },
            { label: 'Steady income', points: 7 },
            { label: 'Balanced growth & income', points: 13 },
            { label: 'Maximum long-term growth', points: 20 },
        ],
    },
    {
        key: 'q3',
        question: 'When will you need to access this money?',
        options: [
            { label: 'Within 3 years', points: 0 },
            { label: '3 to 5 years', points: 7 },
            { label: '5 to 10 years', points: 14 },
            { label: 'More than 10 years', points: 20 },
        ],
    },
    {
        key: 'q4',
        question: 'How much investment experience do you have?',
        options: [
            { label: 'None', points: 0 },
            { label: 'Limited (deposits, bonds)', points: 7 },
            { label: 'Moderate (funds, stocks)', points: 14 },
            { label: 'Extensive (derivatives, FX)', points: 20 },
        ],
    },
    {
        key: 'q5',
        question: 'Which statement best describes you?',
        options: [
            { label: 'I cannot accept any losses', points: 0 },
            { label: 'I can accept small short-term losses', points: 7 },
            { label: 'I can accept moderate fluctuations', points: 14 },
            { label: 'I am comfortable with large swings', points: 20 },
        ],
    },
];

function scoreToProfile(score: number): FactFind['riskTolerance'] {
    if (score <= 20) return 'Conservative';
    if (score <= 40) return 'Moderate';
    if (score <= 60) return 'Balanced';
    if (score <= 80) return 'Growth';
    return 'Aggressive';
}

const labelClass = 'text-xs font-medium text-surface-400 uppercase tracking-wider mb-1.5 block';

export default function FactFindTab({ factFind, onChange, onNext }: FactFindTabProps) {
    // Per-question selections are local; only the total riskScore + derived profile persist.
    const [answers, setAnswers] = useState<Record<string, number>>({});

    const set = <K extends keyof FactFind>(key: K, value: FactFind[K]) =>
        onChange({ ...factFind, [key]: value });

    const selectAnswer = (qKey: string, points: number) => {
        const next = { ...answers, [qKey]: points };
        setAnswers(next);
        const total = RISK_QUESTIONS.reduce((sum, q) => sum + (next[q.key] ?? 0), 0);
        onChange({ ...factFind, riskScore: total, riskTolerance: scoreToProfile(total) });
    };

    const toggleObjective = (obj: string) => {
        const has = factFind.objectives.includes(obj);
        set('objectives', has ? factFind.objectives.filter((o) => o !== obj) : [...factFind.objectives, obj]);
    };

    const answeredCount = Object.keys(answers).length;

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                    <ClipboardList className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                    <h2 className="text-lg sm:text-xl font-bold text-surface-900">Fact Find (KYC / FNA)</h2>
                    <p className="text-xs sm:text-sm text-surface-400">Know-Your-Client &amp; risk profiling, required under MAS FAA before advising</p>
                </div>
            </div>

            {/* KYC */}
            <Card>
                <h3 className="text-base font-bold text-surface-900 mb-4 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-primary-600" /> Know Your Client
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select
                        label="Nationality"
                        value={factFind.nationality}
                        onChange={(e) => set('nationality', e.target.value)}
                        options={[
                            { value: '', label: 'Select nationality...' },
                            { value: 'Singaporean', label: 'Singaporean' },
                            { value: 'Malaysian', label: 'Malaysian' },
                            { value: 'Chinese', label: 'Chinese' },
                            { value: 'Indian', label: 'Indian' },
                            { value: 'Indonesian', label: 'Indonesian' },
                            { value: 'Filipino', label: 'Filipino' },
                            { value: 'Vietnamese', label: 'Vietnamese' },
                            { value: 'Thai', label: 'Thai' },
                            { value: 'Burmese', label: 'Burmese' },
                            { value: 'British', label: 'British' },
                            { value: 'Australian', label: 'Australian' },
                            { value: 'American', label: 'American' },
                            { value: 'Other', label: 'Other' },
                        ]}
                    />
                    <Select
                        label="Residency Status"
                        value={factFind.residencyStatus}
                        onChange={(e) => set('residencyStatus', e.target.value as FactFind['residencyStatus'])}
                        options={[
                            { value: 'Citizen', label: 'Citizen' },
                            { value: 'PR', label: 'Permanent Resident' },
                            { value: 'Employment Pass', label: 'Employment Pass' },
                            { value: 'Other', label: 'Other' },
                        ]}
                    />
                    <Select
                        label="Source of Wealth"
                        value={factFind.sourceOfWealth}
                        onChange={(e) => set('sourceOfWealth', e.target.value)}
                        options={[
                            { value: '', label: 'Select source of wealth...' },
                            { value: 'Employment', label: 'Employment' },
                            { value: 'Business', label: 'Business' },
                            { value: 'Inheritance', label: 'Inheritance' },
                            { value: 'Investment Returns', label: 'Investment Returns' },
                            { value: 'Property Sale', label: 'Property Sale' },
                            { value: 'Savings', label: 'Savings' },
                            { value: 'Gift', label: 'Gift' },
                            { value: 'Other', label: 'Other' },
                        ]}
                    />
                    <Select
                        label="Source of Income"
                        value={factFind.sourceOfIncome}
                        onChange={(e) => set('sourceOfIncome', e.target.value)}
                        options={[
                            { value: '', label: 'Select source of income...' },
                            { value: 'Salary', label: 'Salary' },
                            { value: 'Commission', label: 'Commission' },
                            { value: 'Business Profit', label: 'Business Profit' },
                            { value: 'Dividends', label: 'Dividends' },
                            { value: 'Rental Income', label: 'Rental Income' },
                            { value: 'Investment Returns', label: 'Investment Returns' },
                            { value: 'Pension', label: 'Pension' },
                            { value: 'Other', label: 'Other' },
                        ]}
                    />
                </div>
                <label className="flex items-center gap-3 mt-4">
                    <input
                        type="checkbox"
                        checked={factFind.isPEP}
                        onChange={(e) => set('isPEP', e.target.checked)}
                        className="w-4 h-4 rounded border-surface-300 text-primary-600 focus:ring-primary-500/20"
                    />
                    <span className="text-sm text-surface-700">Client is a Politically Exposed Person (PEP)</span>
                </label>
            </Card>

            {/* Risk questionnaire */}
            <Card>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-bold text-surface-900 flex items-center gap-2">
                        <Target className="w-4 h-4 text-primary-600" /> Risk Profile Questionnaire
                    </h3>
                    <span className="text-xs text-surface-400">{answeredCount}/{RISK_QUESTIONS.length} answered</span>
                </div>

                <div className="space-y-5">
                    {RISK_QUESTIONS.map((q, idx) => (
                        <div key={q.key}>
                            <p className="text-sm font-semibold text-surface-800 mb-2">{idx + 1}. {q.question}</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {q.options.map((opt) => {
                                    const selected = answers[q.key] === opt.points;
                                    return (
                                        <button
                                            key={opt.label}
                                            type="button"
                                            onClick={() => selectAnswer(q.key, opt.points)}
                                            className={`text-left px-3 py-2.5 rounded-xl border text-sm transition-all ${selected
                                                ? 'bg-primary-50 border-primary-300 text-primary-700 font-medium ring-1 ring-primary-200'
                                                : 'bg-white border-surface-200 text-surface-600 hover:border-surface-300'}`}
                                        >
                                            {opt.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Score summary */}
                <div className="mt-6 bg-surface-50 rounded-xl p-4 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-surface-400 uppercase tracking-wider">Risk Score</p>
                        <p className="text-2xl font-bold text-surface-900">{factFind.riskScore}<span className="text-sm text-surface-400">/100</span></p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-surface-400 uppercase tracking-wider">Investor Profile</p>
                        <p className="text-lg font-bold text-primary-600">{factFind.riskTolerance}</p>
                    </div>
                </div>

                {/* Experience + horizon */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <Select
                        label="Investment Experience"
                        value={factFind.investmentExperience}
                        onChange={(e) => set('investmentExperience', e.target.value as FactFind['investmentExperience'])}
                        options={[
                            { value: 'None', label: 'None' },
                            { value: 'Limited', label: 'Limited' },
                            { value: 'Moderate', label: 'Moderate' },
                            { value: 'Extensive', label: 'Extensive' },
                        ]}
                    />
                    <Select
                        label="Investment Horizon"
                        value={factFind.investmentHorizon}
                        onChange={(e) => set('investmentHorizon', e.target.value as FactFind['investmentHorizon'])}
                        options={[
                            { value: 'Short (<3y)', label: 'Short (< 3 years)' },
                            { value: 'Medium (3-10y)', label: 'Medium (3-10 years)' },
                            { value: 'Long (>10y)', label: 'Long (> 10 years)' },
                        ]}
                    />
                </div>
            </Card>

            {/* Objectives */}
            <Card>
                <h3 className="text-base font-bold text-surface-900 mb-4 flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary-600" /> Financial Objectives
                </h3>
                <div className="flex flex-wrap gap-2 mb-4">
                    {RISK_OBJECTIVES.map((obj) => {
                        const selected = factFind.objectives.includes(obj);
                        return (
                            <button
                                key={obj}
                                type="button"
                                onClick={() => toggleObjective(obj)}
                                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${selected
                                    ? 'bg-primary-600 text-white border-primary-600'
                                    : 'bg-white text-surface-600 border-surface-200 hover:border-surface-300'}`}
                            >
                                {obj}
                            </button>
                        );
                    })}
                </div>
                <label className={labelClass}>Additional Notes</label>
                <textarea
                    value={factFind.objectivesNotes}
                    onChange={(e) => set('objectivesNotes', e.target.value)}
                    rows={3}
                    placeholder="Any specific goals, constraints, or client remarks..."
                    className="w-full rounded-xl border border-surface-200 bg-white px-4 py-3 text-sm text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                />
            </Card>

            {/* Declarations */}
            <Card>
                <h3 className="text-base font-bold text-surface-900 mb-4 flex items-center gap-2">
                    <Info className="w-4 h-4 text-primary-600" /> Declarations
                </h3>
                <div className="space-y-3">
                    <Select
                        label="Advisory Basis"
                        value={factFind.advisoryBasis}
                        onChange={(e) => set('advisoryBasis', e.target.value as FactFind['advisoryBasis'])}
                        options={[
                            { value: 'Advised', label: 'Advised' },
                            { value: 'Execution-only', label: 'Execution-only' },
                            { value: 'Non-advised', label: 'Non-advised' },
                        ]}
                    />
                    <label className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            checked={factFind.knowledgeAssessmentPassed}
                            onChange={(e) => set('knowledgeAssessmentPassed', e.target.checked)}
                            className="w-4 h-4 rounded border-surface-300 text-primary-600 focus:ring-primary-500/20"
                        />
                        <span className="text-sm text-surface-700">Customer Knowledge Assessment (CKA/CAR) passed</span>
                    </label>
                    <label className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            checked={factFind.clientAcknowledged}
                            onChange={(e) => set('clientAcknowledged', e.target.checked)}
                            className="w-4 h-4 rounded border-surface-300 text-primary-600 focus:ring-primary-500/20"
                        />
                        <span className="text-sm text-surface-700">Client has confirmed the information above is accurate</span>
                    </label>
                </div>
            </Card>

            {onNext && (
                <div className="flex justify-end">
                    <Button onClick={onNext} icon={<ArrowRight className="w-4 h-4" />} className="flex-row-reverse w-full sm:w-auto justify-center">
                        Next: Report Input
                    </Button>
                </div>
            )}
        </div>
    );
}
