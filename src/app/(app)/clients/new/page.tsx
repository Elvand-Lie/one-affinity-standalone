'use client';

import { useState } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import { createClient } from '@/lib/supabase/data-service';
import { isValidNRIC } from '@/lib/mock-data';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';

type FormState = {
    name: string;
    nric: string;
    dob: string;
    phone: string;
    email: string;
    gender: 'Male' | 'Female';
    maritalStatus: 'Single' | 'Married' | 'Divorced' | 'Widowed';
    dependants: number;
    occupation: string;
    employmentType: 'Employed' | 'Self-Employed' | 'Others';
    smoker: boolean;
};

const initial: FormState = {
    name: '',
    nric: '',
    dob: '',
    phone: '',
    email: '',
    gender: 'Male',
    maritalStatus: 'Single',
    dependants: 0,
    occupation: '',
    employmentType: 'Employed',
    smoker: false,
};

const inputClass = 'w-full pl-4 pr-4 py-3 rounded-xl border border-surface-200 bg-surface-50 text-sm placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all';
const labelClass = 'text-xs font-medium text-surface-400 uppercase tracking-wider mb-1.5 block';

export default function NewClientPage() {
    const router = useRouter();
    const supabase = createBrowserClient();
    const [form, setForm] = useState<FormState>(initial);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const set = <K extends keyof FormState>(key: K, val: FormState[K]) =>
        setForm((f) => ({ ...f, [key]: val }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // NRIC is optional, but if provided it must be a valid SG NRIC/FIN format
        if (form.nric && !isValidNRIC(form.nric)) {
            setError('Invalid NRIC/FIN format (e.g. S1234567A).');
            setLoading(false);
            return;
        }

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');

            await createClient(
                supabase,
                {
                    name: form.name,
                    nric: form.nric.trim().toUpperCase(),
                    dob: form.dob,
                    phone: form.phone,
                    email: form.email,
                    gender: form.gender,
                    maritalStatus: form.maritalStatus,
                    dependants: Number(form.dependants),
                    occupation: form.occupation,
                    employmentType: form.employmentType,
                    smoker: form.smoker,
                    status: 'Active',
                },
                user.id
            );
            router.push('/clients');
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create client');
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-2xl mx-auto bg-surface-50 min-h-screen">
            <Link href="/clients" className="inline-flex items-center gap-1.5 text-sm text-surface-400 hover:text-surface-600 transition-colors mb-4">
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to clients
            </Link>

            <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-8">
                <h1 className="text-xl font-bold text-surface-900 mb-1">Add New Client</h1>
                <p className="text-sm text-surface-400 mb-6">Enter the client&apos;s details to create their profile.</p>

                {error && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm mb-4">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className={labelClass}>Full Name</label>
                        <input type="text" required value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="John Doe" className={inputClass} />
                    </div>

                    <div>
                        <label className={labelClass}>NRIC / FIN</label>
                        <input type="text" value={form.nric} onChange={(e) => set('nric', e.target.value.toUpperCase())} placeholder="S1234567A" maxLength={9} className={inputClass} />
                        <p className="text-[11px] text-surface-400 mt-1">Stored securely and masked (e.g. S****567A) after saving, per PDPA.</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>Date of Birth</label>
                            <input type="date" required value={form.dob} onChange={(e) => set('dob', e.target.value)} className={inputClass} />
                        </div>
                        <div>
                            <label className={labelClass}>Phone</label>
                            <input type="tel" required value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+65 9123 4567" className={inputClass} />
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>Email</label>
                        <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="john@example.com" className={inputClass} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>Gender</label>
                            <select value={form.gender} onChange={(e) => set('gender', e.target.value as FormState['gender'])} className={inputClass}>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Marital Status</label>
                            <select value={form.maritalStatus} onChange={(e) => set('maritalStatus', e.target.value as FormState['maritalStatus'])} className={inputClass}>
                                <option value="Single">Single</option>
                                <option value="Married">Married</option>
                                <option value="Divorced">Divorced</option>
                                <option value="Widowed">Widowed</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>Dependants</label>
                            <input type="number" min={0} value={form.dependants} onChange={(e) => set('dependants', Number(e.target.value))} className={inputClass} />
                        </div>
                        <div>
                            <label className={labelClass}>Employment Type</label>
                            <select value={form.employmentType} onChange={(e) => set('employmentType', e.target.value as FormState['employmentType'])} className={inputClass}>
                                <option value="Employed">Employed</option>
                                <option value="Self-Employed">Self-Employed</option>
                                <option value="Others">Others</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>Occupation</label>
                        <input type="text" value={form.occupation} onChange={(e) => set('occupation', e.target.value)} placeholder="Software Engineer" className={inputClass} />
                    </div>

                    <label className="flex items-center gap-3 pt-2">
                        <input type="checkbox" checked={form.smoker} onChange={(e) => set('smoker', e.target.checked)} className="w-4 h-4 rounded border-surface-300 text-primary-600 focus:ring-primary-500/20" />
                        <span className="text-sm text-surface-700">Smoker</span>
                    </label>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl gradient-primary text-white font-semibold text-sm shadow-lg shadow-primary-500/20 hover:shadow-primary-500/40 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        {loading ? 'Creating...' : 'Create Client'}
                    </button>
                </form>
            </div>
        </div>
    );
}
