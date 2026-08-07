'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
    FinancialSnapshot,
    InsurancePolicy,
    InvestmentPlan,
} from '@/lib/mock-data';
import Card from '@/components/ui/Card';
import { formatCurrency } from '@/lib/calculations';
import { Plus, Trash2, ShieldCheck, TrendingUp, X, Pencil } from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════════════════
   Shared small inputs
   ═══════════════════════════════════════════════════════════════════════════ */
const labelCls = 'text-[11px] font-medium text-surface-500 mb-1 block';
const inputCls =
    'w-full px-2.5 py-1.5 rounded-lg border border-surface-200 bg-surface-50 text-xs text-surface-800 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all';

function TextField({ label, value, onChange, placeholder, required }: {
    label: string; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean;
}) {
    return (
        <div>
            <label className={labelCls}>{label}{required && <span className="text-red-500"> *</span>}</label>
            <input type="text" className={inputCls} value={value} placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)} />
        </div>
    );
}

function NumField({ label, value, onChange, required }: {
    label: string; value: number; onChange: (v: number) => void; required?: boolean;
}) {
    return (
        <div>
            <label className={labelCls}>{label}{required && <span className="text-red-500"> *</span>}</label>
            <input type="number" className={inputCls} value={value || ''}
                onChange={(e) => onChange(e.target.value === '' ? 0 : parseFloat(e.target.value))} />
        </div>
    );
}

function SelectField({ label, value, onChange, options, required }: {
    label: string; value: string; onChange: (v: string) => void; options: string[]; required?: boolean;
}) {
    return (
        <div>
            <label className={labelCls}>{label}{required && <span className="text-red-500"> *</span>}</label>
            <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
                <option value="">Select...</option>
                {options.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
        </div>
    );
}

function PillToggle({ label, value, onChange, options, required }: {
    label: string; value: string; onChange: (v: string) => void; options: string[]; required?: boolean;
}) {
    return (
        <div>
            <label className={labelCls}>{label}{required && <span className="text-red-500"> *</span>}</label>
            <div className="flex gap-1.5">
                {options.map((o) => (
                    <button key={o} type="button" onClick={() => onChange(o)}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                            value === o
                                ? 'bg-primary-600 text-white shadow-sm'
                                : 'bg-surface-100 text-surface-500 hover:bg-surface-200'
                        }`}>
                        {o}
                    </button>
                ))}
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Generic modal shell
   ═══════════════════════════════════════════════════════════════════════════ */
function Modal({ title, onClose, children, onSubmit, submitLabel }: {
    title: string; onClose: () => void; children: React.ReactNode; onSubmit: () => void; submitLabel: string;
}) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        queueMicrotask(() => setMounted(true));
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = '';
        };
    }, []);

    if (!mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-start justify-center p-4 pt-24 bg-black/60 backdrop-blur-sm overflow-y-auto"
            onClick={onClose}>
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 sticky top-0 bg-white rounded-t-xl z-10">
                    <h3 className="text-sm font-bold text-gray-900">{title}</h3>
                    <button type="button" onClick={onClose}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>
                <div className="p-4">{children}</div>
                <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-gray-200 sticky bottom-0 bg-white rounded-b-xl">
                    <button type="button" onClick={onClose}
                        className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-900 text-white text-xs font-semibold transition-colors">
                        Cancel
                    </button>
                    <button type="button" onClick={onSubmit}
                        className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors">
                        {submitLabel}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Insurance Policy form state
   ═══════════════════════════════════════════════════════════════════════════ */
const POLICY_TYPES = ['Term Life', 'Whole Life', 'ILP', 'Endowment', 'Health / Shield', 'Critical Illness', 'Personal Accident', 'Other'];
const INSURERS = ['AIA', 'Aviva', 'AXA', 'Great Eastern', 'HSBC Life', 'Manulife', 'NTUC Income', 'Prudential', 'Singlife', 'Tokio Marine', 'Other'];
const PERSONS = ['Self', 'Spouse', 'Child', 'Parent', 'Other'];
const PAYMENT_MODES = ['Cash', 'CPF', 'SRS'] as const;

function emptyPolicy(): InsurancePolicy {
    return {
        id: `pol_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        policyName: '', policyType: '', insuranceCompany: '', annualPremium: 0,
        death: 0, tpd: 0, criticalIllness: 0, personalAccident: 0,
        maturityAge: 0, maturityBenefit: 0, policyTerm: '', policyOwner: '',
        lifeAssured: '', paymentMode: 'Cash',
    };
}

const PLAN_TYPES = ['Unit Trust', 'Shares / Stocks', 'ILP', 'ETF', 'Bonds', 'Robo-advisor', 'Other'];
const PLATFORMS = ['POEMS', 'FSMOne', 'Endowus', 'StashAway', 'Syfe', 'Tiger Brokers', 'moomoo', 'IBKR', 'CPFIS', 'SRS', 'Other'];

function emptyPlan(): InvestmentPlan {
    return {
        id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        planHolder: '', planName: '', planType: '', platform: '',
        investmentAmount: 0, investmentAmountRSP: 0, currentRealisableValue: 0,
        sourceOfFund: 'Cash',
    };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Main component
   ═══════════════════════════════════════════════════════════════════════════ */
interface Props {
    snapshot: FinancialSnapshot;
    onSnapshotChange: (s: FinancialSnapshot) => void;
}

export default function CurrentPlansSection({ snapshot, onSnapshotChange }: Props) {
    const [showPolicyModal, setShowPolicyModal] = useState(false);
    const [showPlanModal, setShowPlanModal] = useState(false);
    const [draft, setDraft] = useState<InsurancePolicy>(emptyPolicy());
    const [planDraft, setPlanDraft] = useState<InvestmentPlan>(emptyPlan());
    /** When set, the modal is editing an existing row instead of adding a new one. */
    const [editingPolicyId, setEditingPolicyId] = useState<string | null>(null);
    const [editingPlanId, setEditingPlanId] = useState<string | null>(null);

    /* Auto-scroll to top when modal opens */
    useEffect(() => {
        if (showPolicyModal || showPlanModal) {
            window.scrollTo({ top: 0, behavior: 'instant' });
        }
    }, [showPolicyModal, showPlanModal]);

    const policies = snapshot.insurancePolicies || [];
    const plans = snapshot.investmentPlans || [];

    /* ── insurance policy handlers ── */
    const setP = (patch: Partial<InsurancePolicy>) => setDraft((d) => ({ ...d, ...patch }));
    const openAddPolicy = () => {
        setEditingPolicyId(null);
        setDraft(emptyPolicy());
        setShowPolicyModal(true);
    };
    const openEditPolicy = (p: InsurancePolicy) => {
        setEditingPolicyId(p.id);
        setDraft({ ...p });
        setShowPolicyModal(true);
    };
    const savePolicy = () => {
        if (editingPolicyId) {
            onSnapshotChange({
                ...snapshot,
                insurancePolicies: policies.map((p) => (p.id === editingPolicyId ? draft : p)),
            });
        } else {
            onSnapshotChange({ ...snapshot, insurancePolicies: [...policies, draft] });
        }
        setDraft(emptyPolicy());
        setEditingPolicyId(null);
        setShowPolicyModal(false);
    };
    const removePolicy = (id: string) =>
        onSnapshotChange({ ...snapshot, insurancePolicies: policies.filter((p) => p.id !== id) });

    /* ── investment plan handlers ── */
    const setI = (patch: Partial<InvestmentPlan>) => setPlanDraft((d) => ({ ...d, ...patch }));
    const openAddPlan = () => {
        setEditingPlanId(null);
        setPlanDraft(emptyPlan());
        setShowPlanModal(true);
    };
    const openEditPlan = (p: InvestmentPlan) => {
        setEditingPlanId(p.id);
        setPlanDraft({ ...p });
        setShowPlanModal(true);
    };
    const savePlan = () => {
        if (editingPlanId) {
            onSnapshotChange({
                ...snapshot,
                investmentPlans: plans.map((p) => (p.id === editingPlanId ? planDraft : p)),
            });
        } else {
            onSnapshotChange({ ...snapshot, investmentPlans: [...plans, planDraft] });
        }
        setPlanDraft(emptyPlan());
        setEditingPlanId(null);
        setShowPlanModal(false);
    };
    const removePlan = (id: string) =>
        onSnapshotChange({ ...snapshot, investmentPlans: plans.filter((p) => p.id !== id) });

    const totalPremium = policies.reduce((s, p) => s + (p.annualPremium || 0), 0);
    const totalInvestValue = plans.reduce((s, p) => s + (p.currentRealisableValue || 0), 0);

    return (
        <div className="space-y-6">
            {/* ═══════════ CURRENT INSURANCE ═══════════ */}
            <Card>
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                            <ShieldCheck className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-surface-900">Current Insurance</h3>
                            <p className="text-sm text-surface-400">Existing insurance policies held by the client</p>
                        </div>
                    </div>
                    <button type="button" onClick={openAddPolicy}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-700 hover:bg-primary-800 text-white text-sm font-semibold transition-colors">
                        <Plus className="w-4 h-4" /> Add Plan
                    </button>
                </div>

                {policies.length === 0 ? (
                    <p className="text-sm text-surface-400 italic py-4 text-center border border-dashed border-surface-200 rounded-xl">
                        No insurance plans added yet. Click &quot;Add Plan&quot; to record the client&apos;s existing policies.
                    </p>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-xs text-surface-400 uppercase tracking-wider border-b border-surface-100">
                                        <th className="pb-2 pr-3 font-medium">Policy</th>
                                        <th className="pb-2 pr-3 font-medium">Type</th>
                                        <th className="pb-2 pr-3 font-medium">Insurer</th>
                                        <th className="pb-2 pr-3 font-medium text-right">Premium/yr</th>
                                        <th className="pb-2 pr-3 font-medium text-right">Death</th>
                                        <th className="pb-2 pr-3 font-medium text-right">CI</th>
                                        <th className="pb-2 font-medium"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {policies.map((p) => (
                                        <tr key={p.id} className="border-b border-surface-50 last:border-0">
                                            <td className="py-2.5 pr-3 font-semibold text-surface-800">{p.policyName || '—'}</td>
                                            <td className="py-2.5 pr-3 text-surface-600">{p.policyType || '—'}</td>
                                            <td className="py-2.5 pr-3 text-surface-600">{p.insuranceCompany || '—'}</td>
                                            <td className="py-2.5 pr-3 text-right text-surface-700">{formatCurrency(p.annualPremium)}</td>
                                            <td className="py-2.5 pr-3 text-right text-surface-700">{formatCurrency(p.death)}</td>
                                            <td className="py-2.5 pr-3 text-right text-surface-700">{formatCurrency(p.criticalIllness)}</td>
                                            <td className="py-2.5 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button type="button" onClick={() => openEditPolicy(p)}
                                                        className="text-surface-300 hover:text-primary-600 transition-colors" aria-label="Edit">
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button type="button" onClick={() => removePolicy(p.id)}
                                                        className="text-surface-300 hover:text-red-500 transition-colors" aria-label="Remove">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="mt-3 pt-3 border-t border-surface-100 flex justify-between text-sm">
                            <span className="font-medium text-surface-500">Total Annual Premium</span>
                            <span className="font-bold text-blue-700">{formatCurrency(totalPremium)}</span>
                        </div>
                    </>
                )}
            </Card>

            {/* ═══════════ CURRENT INVESTMENTS ═══════════ */}
            <Card>
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-surface-900">Current Investments</h3>
                            <p className="text-sm text-surface-400">Existing investment plans held by the client</p>
                        </div>
                    </div>
                    <button type="button" onClick={openAddPlan}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-700 hover:bg-primary-800 text-white text-sm font-semibold transition-colors">
                        <Plus className="w-4 h-4" /> Add Plan
                    </button>
                </div>

                {plans.length === 0 ? (
                    <p className="text-sm text-surface-400 italic py-4 text-center border border-dashed border-surface-200 rounded-xl">
                        No investment plans added yet. Click &quot;Add Plan&quot; to record the client&apos;s existing investments.
                    </p>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-xs text-surface-400 uppercase tracking-wider border-b border-surface-100">
                                        <th className="pb-2 pr-3 font-medium">Plan</th>
                                        <th className="pb-2 pr-3 font-medium">Type</th>
                                        <th className="pb-2 pr-3 font-medium">Platform</th>
                                        <th className="pb-2 pr-3 font-medium text-right">Invested</th>
                                        <th className="pb-2 pr-3 font-medium text-right">RSP/mth</th>
                                        <th className="pb-2 pr-3 font-medium text-right">Value</th>
                                        <th className="pb-2 font-medium"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {plans.map((p) => (
                                        <tr key={p.id} className="border-b border-surface-50 last:border-0">
                                            <td className="py-2.5 pr-3 font-semibold text-surface-800">{p.planName || '—'}</td>
                                            <td className="py-2.5 pr-3 text-surface-600">{p.planType || '—'}</td>
                                            <td className="py-2.5 pr-3 text-surface-600">{p.platform || '—'}</td>
                                            <td className="py-2.5 pr-3 text-right text-surface-700">{formatCurrency(p.investmentAmount)}</td>
                                            <td className="py-2.5 pr-3 text-right text-surface-700">{formatCurrency(p.investmentAmountRSP)}</td>
                                            <td className="py-2.5 pr-3 text-right text-surface-700">{formatCurrency(p.currentRealisableValue)}</td>
                                            <td className="py-2.5 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button type="button" onClick={() => openEditPlan(p)}
                                                        className="text-surface-300 hover:text-primary-600 transition-colors" aria-label="Edit">
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button type="button" onClick={() => removePlan(p.id)}
                                                        className="text-surface-300 hover:text-red-500 transition-colors" aria-label="Remove">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="mt-3 pt-3 border-t border-surface-100 flex justify-between text-sm">
                            <span className="font-medium text-surface-500">Total Current Value</span>
                            <span className="font-bold text-emerald-700">{formatCurrency(totalInvestValue)}</span>
                        </div>
                    </>
                )}
            </Card>

            {/* ═══════════ MODAL: Add / Edit Insurance Plan ═══════════ */}
            {showPolicyModal && (
                <Modal title={editingPolicyId ? 'Edit Insurance Plan' : 'Add New Insurance Plan'} onClose={() => { setShowPolicyModal(false); setEditingPolicyId(null); }}
                    onSubmit={savePolicy} submitLabel={editingPolicyId ? 'Save Changes' : 'Add'}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <TextField label="Policy Name" required value={draft.policyName} onChange={(v) => setP({ policyName: v })} placeholder="e.g. AIA Secure Life" />
                        <SelectField label="Policy Owner (PO)" required value={draft.policyOwner} onChange={(v) => setP({ policyOwner: v })} options={PERSONS} />
                        <SelectField label="Policy Type" required value={draft.policyType} onChange={(v) => setP({ policyType: v })} options={POLICY_TYPES} />
                        <TextField label="Policy Term" required value={draft.policyTerm} onChange={(v) => setP({ policyTerm: v })} placeholder="e.g. 20 years / Whole life" />
                        <SelectField label="Insurance Company" required value={draft.insuranceCompany} onChange={(v) => setP({ insuranceCompany: v })} options={INSURERS} />
                        <SelectField label="Life Assured" required value={draft.lifeAssured} onChange={(v) => setP({ lifeAssured: v })} options={PERSONS} />
                        <NumField label="Annual Premium (SG$)" required value={draft.annualPremium} onChange={(v) => setP({ annualPremium: v })} />
                        <PillToggle label="Payment Mode" required value={draft.paymentMode} onChange={(v) => setP({ paymentMode: v as InsurancePolicy['paymentMode'] })} options={[...PAYMENT_MODES]} />
                        <NumField label="Death (SG$)" value={draft.death} onChange={(v) => setP({ death: v })} />
                        <NumField label="Total Permanent Disability (SG$)" value={draft.tpd} onChange={(v) => setP({ tpd: v })} />
                        <NumField label="Critical Illness (SG$)" value={draft.criticalIllness} onChange={(v) => setP({ criticalIllness: v })} />
                        <NumField label="Personal Accident (SG$)" value={draft.personalAccident} onChange={(v) => setP({ personalAccident: v })} />
                        <NumField label="Maturity Age" required value={draft.maturityAge} onChange={(v) => setP({ maturityAge: v })} />
                        <NumField label="Maturity Benefit (SG$)" required value={draft.maturityBenefit} onChange={(v) => setP({ maturityBenefit: v })} />
                    </div>
                </Modal>
            )}

            {/* ═══════════ MODAL: Add / Edit Investment Plan ═══════════ */}
            {showPlanModal && (
                <Modal title={editingPlanId ? 'Edit Investment Plan' : 'Add New Investment Plan'} onClose={() => { setShowPlanModal(false); setEditingPlanId(null); }}
                    onSubmit={savePlan} submitLabel={editingPlanId ? 'Save Changes' : 'Add'}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <SelectField label="Plan holder" required value={planDraft.planHolder} onChange={(v) => setI({ planHolder: v })} options={PERSONS} />
                        <TextField label="Plan Name" required value={planDraft.planName} onChange={(v) => setI({ planName: v })} placeholder="e.g. FSMOne UT Portfolio" />
                        <SelectField label="Plan Type" required value={planDraft.planType} onChange={(v) => setI({ planType: v })} options={PLAN_TYPES} />
                        <SelectField label="Platform" required value={planDraft.platform} onChange={(v) => setI({ platform: v })} options={PLATFORMS} />
                        <NumField label="Investment Amount (SG$)" required value={planDraft.investmentAmount} onChange={(v) => setI({ investmentAmount: v })} />
                        <PillToggle label="Source of Fund" required value={planDraft.sourceOfFund} onChange={(v) => setI({ sourceOfFund: v as InvestmentPlan['sourceOfFund'] })} options={[...PAYMENT_MODES]} />
                        <NumField label="Investment Amount RSP (SG$/mth)" required value={planDraft.investmentAmountRSP} onChange={(v) => setI({ investmentAmountRSP: v })} />
                        <NumField label="Current Realisable Value (SG$)" required value={planDraft.currentRealisableValue} onChange={(v) => setI({ currentRealisableValue: v })} />
                    </div>
                </Modal>
            )}
        </div>
    );
}
