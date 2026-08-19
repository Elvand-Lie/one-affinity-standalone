'use client';

import { useState, useEffect, useCallback } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import { getClient, getSnapshot, getAnalysis, getFactFind, updateClient, updateSnapshot, updateAnalysis, updateFactFind, deleteClient } from '@/lib/supabase/data-service';
import { emptySnapshot, emptyFactFind, type Client, type FinancialSnapshot, type NeedsAnalysis, type FactFind } from '@/lib/mock-data';
import { ArrowLeft, Loader2, AlertCircle, User, ClipboardList, FileInput, FileText, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ProfileTab from '@/components/consultation/ProfileTab';
import FactFindTab from '@/components/consultation/FactFindTab';
import ReportInputTab from '@/components/consultation/ReportInputTab';
import ReportTab from '@/components/consultation/ReportTab';

const defaultSnapshot: FinancialSnapshot = emptySnapshot();

const defaultAnalysis: NeedsAnalysis = {
    protection: { annualIncome: 0, replacementYears: 10, inflationRate: 4, finalExpenses: 20000, otherExpenses: 0 },
    retirement: { targetRetirementAge: 65, monthlyRetirementIncome: 3000, retirementDuration: 20, inflationRate: 3, roiRate: 5 },
};

const defaultFactFind: FactFind = emptyFactFind();

type Tab = 'profile' | 'factfind' | 'input' | 'report';

export default function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const supabase = createBrowserClient();
    const router = useRouter();

    const [client, setClient] = useState<Client | null>(null);
    const [snapshot, setSnapshot] = useState<FinancialSnapshot>(defaultSnapshot);
    const [analysis, setAnalysis] = useState<NeedsAnalysis>(defaultAnalysis);
    const [factFind, setFactFind] = useState<FactFind>(defaultFactFind);
    const [notes, setNotes] = useState('');
    const [tab, setTab] = useState<Tab>('profile');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [consultantName, setConsultantName] = useState('Consultant');
    const [deleteConfirm, setDeleteConfirm] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleDelete = async () => {
        if (!client) return;
        setDeleting(true);
        try {
            await deleteClient(supabase, client.id);
            router.push('/clients');
        } catch {
            setDeleting(false);
            setDeleteConfirm(false);
        }
    };

    useEffect(() => {
        // Resolve the logged-in consultant's display name from canonical advisor_profiles
        (async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    // Priority 1: advisor_profiles.full_name
                    const { data: prof } = await supabase
                        .from('advisor_profiles')
                        .select('full_name, preferred_name')
                        .eq('user_id', user.id)
                        .single();

                    if (prof?.full_name?.trim()) {
                        setConsultantName(prof.full_name.trim());
                        return;
                    }

                    // Priority 2: user_metadata full_name
                    const meta = (user.user_metadata || {}) as Record<string, unknown>;
                    const metaName = (meta.full_name || meta.name || meta.display_name) as string | undefined;
                    if (metaName?.trim()) {
                        setConsultantName(metaName.trim());
                        return;
                    }

                    // Priority 3: advisor_profiles.preferred_name
                    if (prof?.preferred_name?.trim()) {
                        setConsultantName(prof.preferred_name.trim());
                        return;
                    }

                    // Priority 4: Readable derived name from email
                    if (user.email) {
                        const derivedName = user.email.split('@')[0]
                            .replace(/[._-]+/g, ' ')
                            .replace(/\b\w/g, (ch) => ch.toUpperCase())
                            .trim();
                        if (derivedName) {
                            setConsultantName(derivedName);
                            return;
                        }
                    }
                }
            } catch { /* keep default */ }
        })();

        params.then(({ id }) => {
            (async () => {
                try {
                    const c = await getClient(supabase, id);
                    if (!c) {
                        setError('Client not found');
                        setLoading(false);
                        return;
                    }
                    setClient(c);
                    const [snap, an, ff] = await Promise.all([
                        getSnapshot(supabase, id).catch(() => defaultSnapshot),
                        getAnalysis(supabase, id).catch(() => defaultAnalysis),
                        getFactFind(supabase, id).catch(() => defaultFactFind),
                    ]);
                    setSnapshot(snap);
                    setAnalysis(an);
                    setFactFind(ff);
                } catch {
                    setError('Failed to load client');
                } finally {
                    setLoading(false);
                }
            })();
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleClientUpdate = useCallback(async (updates: Partial<Client>) => {
        if (!client) return;
        await updateClient(supabase, client.id, updates);
        setClient((prev) => prev ? { ...prev, ...updates } : prev);
    }, [client, supabase]);

    const handleSaveData = useCallback(async () => {
        if (!client) return;
        await Promise.all([
            updateSnapshot(supabase, client.id, snapshot),
            updateAnalysis(supabase, client.id, analysis),
            updateFactFind(supabase, client.id, factFind),
        ]);
    }, [client, snapshot, analysis, factFind, supabase]);

    if (loading) {
        return (
            <div className="p-6 max-w-6xl mx-auto bg-surface-50 min-h-screen flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-surface-400 animate-spin" />
            </div>
        );
    }

    if (error || !client) {
        return (
            <div className="p-6 max-w-6xl mx-auto bg-surface-50 min-h-screen">
                <div className="flex items-center gap-2 p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {error || 'Client not found'}
                </div>
                <Link href="/clients" className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary-600 font-semibold">
                    <ArrowLeft className="w-3.5 h-3.5" /> Back to clients
                </Link>
            </div>
        );
    }

    const tabs: { id: Tab; label: string; icon: typeof User }[] = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'factfind', label: 'Fact Find', icon: ClipboardList },
        { id: 'input', label: 'Report Input', icon: FileInput },
        { id: 'report', label: 'Report', icon: FileText },
    ];

    return (
        <div className="p-6 max-w-6xl mx-auto bg-surface-50 min-h-screen">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <Link href="/clients" className="p-2 rounded-lg hover:bg-surface-100 transition-colors">
                    <ArrowLeft className="w-4 h-4 text-surface-400" />
                </Link>
                <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold">
                    {client.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1">
                    <h1 className="text-2xl font-bold text-surface-900">{client.name}</h1>
                    <p className="text-sm text-surface-400">{client.occupation || 'Client'} · {client.status}</p>
                </div>
                <button
                    onClick={() => setDeleteConfirm(true)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-danger-600 hover:bg-danger-50 border border-danger-200 transition-all"
                >
                    <Trash2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Delete</span>
                </button>
            </div>

            {/* Delete confirmation modal */}
            {deleteConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => !deleting && setDeleteConfirm(false)}>
                    <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6" onClick={(e) => e.stopPropagation()}>
                        <div className="w-12 h-12 rounded-full bg-danger-50 flex items-center justify-center mb-4">
                            <Trash2 className="w-6 h-6 text-danger-600" />
                        </div>
                        <h3 className="text-lg font-bold text-surface-900 mb-1">Delete this client?</h3>
                        <p className="text-sm text-surface-500 mb-5">
                            This will permanently delete <span className="font-semibold text-surface-700">{client.name}</span> and all associated data (fact find, financial snapshot, and reports). This cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setDeleteConfirm(false)}
                                disabled={deleting}
                                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-surface-600 bg-surface-100 hover:bg-surface-200 transition-all disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={deleting}
                                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-danger-600 hover:bg-danger-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                                {deleting ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 mb-6">
                {tabs.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => {
                            if (id !== 'profile') handleSaveData();
                            setTab(id);
                        }}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === id ? 'bg-primary-600 text-white shadow-sm' : 'bg-white text-surface-500 hover:bg-surface-100 border border-surface-200'}`}
                    >
                        <Icon className="w-4 h-4" />
                        {label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            {tab === 'profile' && (
                <ProfileTab
                    client={client}
                    onClientUpdate={handleClientUpdate}
                    onNext={() => { handleSaveData(); setTab('factfind'); }}
                    consultantName={consultantName}
                />
            )}
            {tab === 'factfind' && (
                <FactFindTab
                    factFind={factFind}
                    onChange={setFactFind}
                    onNext={() => { handleSaveData(); setTab('input'); }}
                />
            )}
            {tab === 'input' && (
                <ReportInputTab
                    snapshot={snapshot}
                    analysis={analysis}
                    clientDob={client.dob}
                    notes={notes}
                    onSnapshotChange={setSnapshot}
                    onAnalysisChange={setAnalysis}
                    onNotesChange={setNotes}
                    onNext={() => { handleSaveData(); setTab('report'); }}
                />
            )}
            {tab === 'report' && (
                <ReportTab
                    client={client}
                    snapshot={snapshot}
                    analysis={analysis}
                    consultantNotes={notes}
                    consultantName={consultantName}
                />
            )}
        </div>
    );
}
