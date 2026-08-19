'use client';

import { useState, useEffect } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import {
    UserCircle, User, Wallet, Heart, GraduationCap, ShieldCheck,
    ClipboardList, BarChart3, Package, Save, Loader2, CheckCircle,
} from 'lucide-react';

/* ── Data model ── */
interface AdvisorProfile {
    // Personal Details
    fullName: string; preferredName: string; personalEmail: string; mobile: string;
    faCode: string; rnfNumber: string; rnfDate: string; groupAgency: string; tier: string;
    representativeBranch: string; rank: string; idDocType: string; idNo: string;
    immigrationNo: string; employmentPassNo: string; withExperience: string;
    // Account Details
    bankName: string; accountHolder: string; accountNo: string; bankBranch: string; payNowId: string;
    // Spouse & Next Kin
    spouseName: string; spouseIdNo: string; spouseMobile: string;
    nextKinName: string; nextKinRelationship: string; nextKinMobile: string;
    // Education
    qualification: string; institution: string; major: string; yearGraduated: string;
    // Fit & Proper
    bankrupt: string; criminalOffence: string; civilLiability: string; fitProperConfirmed: boolean;
    // Recruitment Checklist
    chkResume: boolean; chkNric: boolean; chkRnfCert: boolean; chkEduCert: boolean;
    chkReferences: boolean; chkInterview: boolean;
    // BDM Assessment
    bdmDate: string; bdmScore: string; bdmGrade: string; bdmRemarks: string;
    // Personal Item Issued
    itemLaptop: boolean; itemNameCard: boolean; itemEmail: boolean; itemAccessCard: boolean; itemNotes: string;
}

const EMPTY: AdvisorProfile = {
    fullName: '', preferredName: '', personalEmail: '', mobile: '',
    faCode: '', rnfNumber: '', rnfDate: '', groupAgency: '', tier: '',
    representativeBranch: '', rank: '', idDocType: '', idNo: '',
    immigrationNo: '', employmentPassNo: '', withExperience: '',
    bankName: '', accountHolder: '', accountNo: '', bankBranch: '', payNowId: '',
    spouseName: '', spouseIdNo: '', spouseMobile: '',
    nextKinName: '', nextKinRelationship: '', nextKinMobile: '',
    qualification: '', institution: '', major: '', yearGraduated: '',
    bankrupt: '', criminalOffence: '', civilLiability: '', fitProperConfirmed: false,
    chkResume: false, chkNric: false, chkRnfCert: false, chkEduCert: false,
    chkReferences: false, chkInterview: false,
    bdmDate: '', bdmScore: '', bdmGrade: '', bdmRemarks: '',
    itemLaptop: false, itemNameCard: false, itemEmail: false, itemAccessCard: false, itemNotes: '',
};

const TABS = [
    { id: 'personal', label: 'Personal Details', icon: User },
    { id: 'account', label: 'Account Details', icon: Wallet },
    { id: 'spouse', label: 'Spouse & Next Kin', icon: Heart },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'fitproper', label: 'Fit & Proper Criteria', icon: ShieldCheck },
    { id: 'recruitment', label: 'Recruitment Checklist', icon: ClipboardList },
    { id: 'bdm', label: 'BDM Assessment', icon: BarChart3 },
    { id: 'items', label: 'Personal Item Issued', icon: Package },
] as const;

type TabId = (typeof TABS)[number]['id'];

const labelClass = 'text-xs font-medium text-surface-400 uppercase tracking-wider mb-1.5 block';
const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-surface-200 bg-surface-50 text-sm text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all';

/* ── Form Field Components (defined outside parent component to prevent remounting/focus loss on keystroke) ── */
interface TFProps {
    label: string;
    k: keyof AdvisorProfile;
    profile: AdvisorProfile;
    set: <K extends keyof AdvisorProfile>(key: K, value: AdvisorProfile[K]) => void;
    ph?: string;
    type?: string;
}

function TF({ label, k, profile, set, ph, type = 'text' }: TFProps) {
    return (
        <div>
            <label className={labelClass}>{label}</label>
            <input
                type={type}
                className={inputClass}
                value={(profile[k] as string) || ''}
                placeholder={ph}
                onChange={(e) => set(k, e.target.value as never)}
            />
        </div>
    );
}

interface SFProps {
    label: string;
    k: keyof AdvisorProfile;
    profile: AdvisorProfile;
    set: <K extends keyof AdvisorProfile>(key: K, value: AdvisorProfile[K]) => void;
    opts: readonly string[] | string[];
}

function SF({ label, k, profile, set, opts }: SFProps) {
    return (
        <div>
            <label className={labelClass}>{label}</label>
            <select
                className={inputClass}
                value={(profile[k] as string) || ''}
                onChange={(e) => set(k, e.target.value as never)}
            >
                <option value="">Select...</option>
                {opts.map((o) => (
                    <option key={o} value={o}>
                        {o}
                    </option>
                ))}
            </select>
        </div>
    );
}

interface YNProps {
    label: string;
    k: keyof AdvisorProfile;
    profile: AdvisorProfile;
    set: <K extends keyof AdvisorProfile>(key: K, value: AdvisorProfile[K]) => void;
}

function YN({ label, k, profile, set }: YNProps) {
    return (
        <div>
            <label className={labelClass}>{label}</label>
            <div className="flex gap-2">
                {['Yes', 'No'].map((o) => (
                    <button
                        key={o}
                        type="button"
                        onClick={() => set(k, o as never)}
                        className={`flex-1 py-2 rounded-xl text-xs font-semibold border-2 transition-all ${
                            profile[k] === o
                                ? o === 'Yes'
                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                    : 'border-red-400 bg-red-50 text-red-700'
                                : 'border-surface-200 bg-white text-surface-500 hover:border-surface-300'
                        }`}
                    >
                        {o}
                    </button>
                ))}
            </div>
        </div>
    );
}

interface CHKProps {
    label: string;
    k: keyof AdvisorProfile;
    profile: AdvisorProfile;
    set: <K extends keyof AdvisorProfile>(key: K, value: AdvisorProfile[K]) => void;
}

function CHK({ label, k, profile, set }: CHKProps) {
    return (
        <label className="flex items-center gap-3 py-1 cursor-pointer">
            <input
                type="checkbox"
                checked={!!profile[k]}
                onChange={(e) => set(k, e.target.checked as never)}
                className="w-4 h-4 rounded border-surface-300 text-primary-600 focus:ring-primary-500/20"
            />
            <span className="text-sm text-surface-700">{label}</span>
        </label>
    );
}

export default function ProfilePage() {
    const supabase = createBrowserClient();
    const [profile, setProfile] = useState<AdvisorProfile>(EMPTY);
    const [email, setEmail] = useState('');
    const [tab, setTab] = useState<TabId>('personal');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        (async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setEmail(user.email ?? '');
                // Load from advisor_profiles table
                const { data } = await supabase
                    .from('advisor_profiles')
                    .select('*')
                    .eq('user_id', user.id)
                    .single();
                if (data) {
                    // Map snake_case DB columns back to camelCase
                    const map: Partial<AdvisorProfile> = {
                        fullName: data.full_name, preferredName: data.preferred_name,
                        personalEmail: data.personal_email, mobile: data.mobile,
                        faCode: data.fa_code, rnfNumber: data.rnf_number,
                        rnfDate: data.rnf_date, groupAgency: data.group_agency,
                        tier: data.tier, representativeBranch: data.representative_branch,
                        rank: data.rank, idDocType: data.id_doc_type, idNo: data.id_no,
                        immigrationNo: data.immigration_no, employmentPassNo: data.employment_pass_no,
                        withExperience: data.with_experience,
                        bankName: data.bank_name, accountHolder: data.account_holder,
                        accountNo: data.account_no, bankBranch: data.bank_branch,
                        payNowId: data.paynow_id,
                        spouseName: data.spouse_name, spouseIdNo: data.spouse_id_no,
                        spouseMobile: data.spouse_mobile,
                        nextKinName: data.next_kin_name, nextKinRelationship: data.next_kin_relationship,
                        nextKinMobile: data.next_kin_mobile,
                        qualification: data.qualification, institution: data.institution,
                        major: data.major, yearGraduated: data.year_graduated,
                        bankrupt: data.bankrupt, criminalOffence: data.criminal_offence,
                        civilLiability: data.civil_liability, fitProperConfirmed: data.fit_proper_confirmed,
                        chkResume: data.chk_resume, chkNric: data.chk_nric,
                        chkRnfCert: data.chk_rnf_cert, chkEduCert: data.chk_edu_cert,
                        chkReferences: data.chk_references, chkInterview: data.chk_interview,
                        bdmDate: data.bdm_date, bdmScore: data.bdm_score,
                        bdmGrade: data.bdm_grade, bdmRemarks: data.bdm_remarks,
                        itemLaptop: data.item_laptop, itemNameCard: data.item_name_card,
                        itemEmail: data.item_email, itemAccessCard: data.item_access_card,
                        itemNotes: data.item_notes,
                    };
                    // Fallback to user_metadata for fullName if DB is empty
                    const meta = (user.user_metadata || {}) as Record<string, unknown>;
                    const metaName = (meta.full_name || meta.name) as string | undefined;
                    setProfile({ ...EMPTY, ...map, fullName: map.fullName || metaName || '' });
                } else {
                    // No row yet — try user_metadata fallback
                    const meta = (user.user_metadata || {}) as Record<string, unknown>;
                    const metaName = (meta.full_name || meta.name) as string | undefined;
                    if (metaName) setProfile({ ...EMPTY, fullName: metaName });
                }
            }
            setLoading(false);
        })();
    }, [supabase]);

    const set = <K extends keyof AdvisorProfile>(key: K, value: AdvisorProfile[K]) =>
        setProfile((p) => ({ ...p, [key]: value }));

    const handleSave = async () => {
        setSaving(true); setSaved(false);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            // Upsert: map camelCase → snake_case
            const row = {
                user_id: user.id,
                full_name: profile.fullName, preferred_name: profile.preferredName,
                personal_email: profile.personalEmail, mobile: profile.mobile,
                fa_code: profile.faCode, rnf_number: profile.rnfNumber,
                rnf_date: profile.rnfDate || null, group_agency: profile.groupAgency,
                tier: profile.tier, representative_branch: profile.representativeBranch,
                rank: profile.rank, id_doc_type: profile.idDocType, id_no: profile.idNo,
                immigration_no: profile.immigrationNo, employment_pass_no: profile.employmentPassNo,
                with_experience: profile.withExperience,
                bank_name: profile.bankName, account_holder: profile.accountHolder,
                account_no: profile.accountNo, bank_branch: profile.bankBranch,
                paynow_id: profile.payNowId,
                spouse_name: profile.spouseName, spouse_id_no: profile.spouseIdNo,
                spouse_mobile: profile.spouseMobile,
                next_kin_name: profile.nextKinName, next_kin_relationship: profile.nextKinRelationship,
                next_kin_mobile: profile.nextKinMobile,
                qualification: profile.qualification, institution: profile.institution,
                major: profile.major, year_graduated: profile.yearGraduated,
                bankrupt: profile.bankrupt, criminal_offence: profile.criminalOffence,
                civil_liability: profile.civilLiability, fit_proper_confirmed: profile.fitProperConfirmed,
                chk_resume: profile.chkResume, chk_nric: profile.chkNric,
                chk_rnf_cert: profile.chkRnfCert, chk_edu_cert: profile.chkEduCert,
                chk_references: profile.chkReferences, chk_interview: profile.chkInterview,
                bdm_date: profile.bdmDate || null, bdm_score: profile.bdmScore,
                bdm_grade: profile.bdmGrade, bdm_remarks: profile.bdmRemarks,
                item_laptop: profile.itemLaptop, item_name_card: profile.itemNameCard,
                item_email: profile.itemEmail, item_access_card: profile.itemAccessCard,
                item_notes: profile.itemNotes,
            };

            const { error } = await supabase
                .from('advisor_profiles')
                .upsert(row, { onConflict: 'user_id' });
            if (error) throw error;

            // Also update auth metadata full_name
            await supabase.auth.updateUser({ data: { full_name: profile.fullName || undefined } });

            setSaved(true); setTimeout(() => setSaved(false), 3000);
        } catch (e) { console.error(e); }
        finally { setSaving(false); }
    };

    if (loading) {
        return (
            <div className="p-6 max-w-4xl mx-auto flex items-center justify-center min-h-[50vh]">
                <Loader2 className="w-6 h-6 animate-spin text-surface-400" />
            </div>
        );
    }

    const initials = profile.fullName
        ? profile.fullName.split(/\s+/).map((w) => w[0]).join('').substring(0, 2).toUpperCase()
        : email.substring(0, 2).toUpperCase();

    return (
        <div className="p-6 max-w-4xl mx-auto bg-surface-50 min-h-screen">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center">
                    <UserCircle className="w-6 h-6 text-primary-600" />
                </div>
                <div className="flex-1">
                    <h1 className="text-2xl font-bold text-surface-900">My Profile</h1>
                    <p className="text-sm text-surface-400">Advisor Name: {profile.fullName || '—'} · {email}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-sm font-bold">
                    {initials}
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
                {TABS.map(({ id, label, icon: Icon }) => (
                    <button key={id} onClick={() => setTab(id)}
                        className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${tab === id
                            ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                            : 'bg-white text-surface-500 border-surface-200 hover:bg-surface-100'}`}>
                        <Icon className="w-3.5 h-3.5" />
                        {label}
                    </button>
                ))}
            </div>

            {/* ── PERSONAL DETAILS ── */}
            {tab === 'personal' && (
                <Card>
                    <h3 className="text-base font-bold text-surface-900 mb-4">Personal Details</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <TF label="Full Name (as per NRIC) *" k="fullName" profile={profile} set={set} ph="Lee Kenji" />
                        <TF label="Preferred Name" k="preferredName" profile={profile} set={set} ph="Kenji" />
                        <TF label="Personal Email *" k="personalEmail" profile={profile} set={set} ph="you@example.com" type="email" />
                        <TF label="Mobile No. *" k="mobile" profile={profile} set={set} ph="+65 9123 4567" type="tel" />
                        <TF label="FA Code" k="faCode" profile={profile} set={set} ph="AW0002" />
                        <YN label="With Experience" k="withExperience" profile={profile} set={set} />
                        <TF label="RNF Number *" k="rnfNumber" profile={profile} set={set} ph="LEK300090290" />
                        <TF label="RNF Date *" k="rnfDate" profile={profile} set={set} type="date" />
                        <SF label="Group Agency *" k="groupAgency" profile={profile} set={set} opts={['AWFA (Tied Agency Model)', 'Independent Agency', 'Other']} />
                        <SF label="Representative Branch *" k="representativeBranch" profile={profile} set={set} opts={['Affinity Partners', 'Other']} />
                        <SF label="Tier *" k="tier" profile={profile} set={set} opts={['1', '2', '3', '4', '5']} />
                        <SF label="Rank *" k="rank" profile={profile} set={set} opts={['Executive Director (ED)', 'Director', 'Associate Director', 'Senior Manager', 'Manager', 'Executive', 'Consultant']} />
                        <SF label="ID Doc. Type *" k="idDocType" profile={profile} set={set} opts={['Identity Card - Pink', 'Identity Card - Blue', 'Passport', 'Employment Pass', 'Other']} />
                        <TF label="ID No. *" k="idNo" profile={profile} set={set} ph="S1234567A" />
                        <TF label="Immigration No." k="immigrationNo" profile={profile} set={set} />
                        <TF label="Employment Pass No." k="employmentPassNo" profile={profile} set={set} />
                    </div>
                </Card>
            )}

            {/* ── ACCOUNT DETAILS ── */}
            {tab === 'account' && (
                <Card>
                    <h3 className="text-base font-bold text-surface-900 mb-4">Account Details</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <SF label="Bank Name" k="bankName" profile={profile} set={set} opts={['DBS/POSB', 'OCBC', 'UOB', 'Standard Chartered', 'HSBC', 'Citibank', 'Maybank', 'Other']} />
                        <TF label="Account Holder Name" k="accountHolder" profile={profile} set={set} />
                        <TF label="Account Number" k="accountNo" profile={profile} set={set} />
                        <TF label="Branch Code" k="bankBranch" profile={profile} set={set} />
                        <TF label="PayNow ID (Mobile/NRIC)" k="payNowId" profile={profile} set={set} />
                    </div>
                </Card>
            )}

            {/* ── SPOUSE & NEXT KIN ── */}
            {tab === 'spouse' && (
                <div className="space-y-6">
                    <Card>
                        <h3 className="text-base font-bold text-surface-900 mb-4">Spouse Details</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <TF label="Spouse Name" k="spouseName" profile={profile} set={set} />
                            <TF label="Spouse ID No." k="spouseIdNo" profile={profile} set={set} />
                            <TF label="Spouse Mobile No." k="spouseMobile" profile={profile} set={set} type="tel" />
                        </div>
                    </Card>
                    <Card>
                        <h3 className="text-base font-bold text-surface-900 mb-4">Next of Kin</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <TF label="Next of Kin Name" k="nextKinName" profile={profile} set={set} />
                            <SF label="Relationship" k="nextKinRelationship" profile={profile} set={set} opts={['Parent', 'Sibling', 'Spouse', 'Child', 'Relative', 'Friend', 'Other']} />
                            <TF label="Next of Kin Mobile No." k="nextKinMobile" profile={profile} set={set} type="tel" />
                        </div>
                    </Card>
                </div>
            )}

            {/* ── EDUCATION ── */}
            {tab === 'education' && (
                <Card>
                    <h3 className="text-base font-bold text-surface-900 mb-4">Education</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <SF label="Highest Qualification" k="qualification" profile={profile} set={set} opts={['Doctorate', 'Masters', 'Bachelor Degree', 'Diploma', 'A-Level', 'O-Level / Equivalent', 'Other']} />
                        <TF label="Institution" k="institution" profile={profile} set={set} />
                        <TF label="Major / Field of Study" k="major" profile={profile} set={set} />
                        <TF label="Year Graduated" k="yearGraduated" profile={profile} set={set} type="number" />
                    </div>
                </Card>
            )}

            {/* ── FIT & PROPER ── */}
            {tab === 'fitproper' && (
                <Card>
                    <h3 className="text-base font-bold text-surface-900 mb-1">Fit &amp; Proper Criteria</h3>
                    <p className="text-xs text-surface-400 mb-4">Declarations required under MAS FAA for representatives</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                        <YN label="Ever declared bankrupt?" k="bankrupt" profile={profile} set={set} />
                        <YN label="Any criminal offence?" k="criminalOffence" profile={profile} set={set} />
                        <YN label="Any civil liability / judgment?" k="civilLiability" profile={profile} set={set} />
                    </div>
                    <CHK label="I declare the above is true and I meet the Fit & Proper criteria under MAS guidelines" k="fitProperConfirmed" profile={profile} set={set} />
                </Card>
            )}

            {/* ── RECRUITMENT CHECKLIST ── */}
            {tab === 'recruitment' && (
                <Card>
                    <h3 className="text-base font-bold text-surface-900 mb-4">Recruitment Checklist</h3>
                    <div className="space-y-2">
                        <CHK label="Resume / CV submitted" k="chkResume" profile={profile} set={set} />
                        <CHK label="NRIC copy (front & back)" k="chkNric" profile={profile} set={set} />
                        <CHK label="RNF / CEA certificate" k="chkRnfCert" profile={profile} set={set} />
                        <CHK label="Education certificates" k="chkEduCert" profile={profile} set={set} />
                        <CHK label="References (2 referees)" k="chkReferences" profile={profile} set={set} />
                        <CHK label="Interview completed" k="chkInterview" profile={profile} set={set} />
                    </div>
                </Card>
            )}

            {/* ── BDM ASSESSMENT ── */}
            {tab === 'bdm' && (
                <Card>
                    <h3 className="text-base font-bold text-surface-900 mb-4">BDM Assessment</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <TF label="Assessment Date" k="bdmDate" profile={profile} set={set} type="date" />
                        <TF label="Score" k="bdmScore" profile={profile} set={set} type="number" />
                        <SF label="Grade" k="bdmGrade" profile={profile} set={set} opts={['A - Excellent', 'B - Good', 'C - Average', 'D - Below Average', 'E - Needs Improvement']} />
                        <div className="sm:col-span-2">
                            <label className={labelClass}>Remarks</label>
                            <textarea rows={3} className={inputClass} value={profile.bdmRemarks}
                                onChange={(e) => set('bdmRemarks', e.target.value)} placeholder="Assessment notes..." />
                        </div>
                    </div>
                </Card>
            )}

            {/* ── PERSONAL ITEM ISSUED ── */}
            {tab === 'items' && (
                <Card>
                    <h3 className="text-base font-bold text-surface-900 mb-4">Personal Item Issued</h3>
                    <div className="space-y-2 mb-4">
                        <CHK label="Laptop / Device" k="itemLaptop" profile={profile} set={set} />
                        <CHK label="Name Card" k="itemNameCard" profile={profile} set={set} />
                        <CHK label="Company Email Account" k="itemEmail" profile={profile} set={set} />
                        <CHK label="Access Card" k="itemAccessCard" profile={profile} set={set} />
                    </div>
                    <div>
                        <label className={labelClass}>Other Items / Notes</label>
                        <textarea rows={2} className={inputClass} value={profile.itemNotes}
                            onChange={(e) => set('itemNotes', e.target.value)} placeholder="e.g. Locker key, ID lanyard..." />
                    </div>
                </Card>
            )}

            {/* Save bar */}
            <div className="flex items-center gap-3 mt-6 sticky bottom-4">
                <Button onClick={handleSave} disabled={saving}
                    icon={saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}>
                    {saving ? 'Saving...' : 'Save Profile'}
                </Button>
                {saved && (
                    <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 animate-fade-in">
                        <CheckCircle className="w-4 h-4" /> Saved
                    </span>
                )}
            </div>
        </div>
    );
}
