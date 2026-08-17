'use client';

import { useState, useEffect } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import { getClients } from '@/lib/supabase/data-service';
import type { Client } from '@/lib/mock-data';
import { useRouter } from 'next/navigation';
import { Search, UserPlus, Phone, Users, Loader2 } from 'lucide-react';

type FilterTab = 'All' | 'Active' | 'Archived';

export default function ClientsPage() {
    const router = useRouter();
    const supabase = createBrowserClient();
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<FilterTab>('All');

    useEffect(() => {
        getClients(supabase)
            .then((data) => { setClients(data || []); })
            .catch(() => { setClients([]); })
            .finally(() => setLoading(false));
    }, [supabase]);

    const filtered = clients.filter((c) => {
        const matchesFilter = filter === 'All' || c.status === filter;
        const q = search.toLowerCase();
        const matchesSearch = !search || c.name.toLowerCase().includes(q) || (c.occupation && c.occupation.toLowerCase().includes(q)) || (c.phone && c.phone.includes(q));
        return matchesFilter && matchesSearch;
    });

    const tabs: FilterTab[] = ['All', 'Active', 'Archived'];

    return (
        <div className="p-6 max-w-6xl mx-auto bg-surface-50 min-h-screen">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-surface-900">Clients</h1>
                    <p className="text-sm text-surface-400 mt-1">{loading ? 'Loading...' : `${clients.length} total clients`}</p>
                </div>
                <button
                    onClick={() => router.push('/clients/new')}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm transition-all shadow-sm"
                >
                    <UserPlus className="w-4 h-4" />
                    Add Client
                </button>
            </div>

            {/* Search */}
            <div className="relative mb-4">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                <input
                    type="text"
                    placeholder="Search clients..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                />
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-6">
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setFilter(tab)}
                        className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${filter === tab ? 'bg-primary-600 text-white shadow-sm' : 'bg-white text-surface-500 hover:bg-surface-100 border border-surface-200'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Client Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {loading ? (
                    <div className="col-span-2 flex items-center justify-center py-16">
                        <Loader2 className="w-6 h-6 text-surface-400 animate-spin" />
                    </div>
                ) : clients.length === 0 ? (
                    <div className="col-span-2 text-center py-16 px-4 bg-white rounded-2xl border border-surface-100 shadow-sm">
                        <div className="w-14 h-14 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto mb-4">
                            <Users className="w-7 h-7" />
                        </div>
                        <h3 className="text-base font-bold text-surface-900">No clients yet</h3>
                        <p className="text-xs text-surface-400 mt-1 mb-6 max-w-sm mx-auto">
                            Add your first client consultation to start recording fact-finds, financial analysis, and personalized reports.
                        </p>
                        <button
                            onClick={() => router.push('/clients/new')}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm shadow-sm transition-all"
                        >
                            <UserPlus className="w-4 h-4" /> Add Your First Client
                        </button>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="col-span-2 text-center py-12 text-surface-400 text-sm bg-white rounded-2xl border border-surface-100">
                        No clients match &ldquo;{search}&rdquo; in {filter.toLowerCase()} consultations.
                    </div>
                ) : (
                    filtered.map((c) => (
                        <div
                            key={c.id}
                            onClick={() => router.push(`/clients/${c.id}`)}
                            className="bg-white rounded-2xl shadow-sm border border-surface-100 p-5 hover:shadow-md hover:border-surface-200 transition-all cursor-pointer"
                        >
                            <div className="flex items-start gap-3">
                                <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
                                    {c.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="text-sm font-bold text-surface-900 truncate">{c.name}</h3>
                                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${c.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-surface-100 text-surface-500'}`}>
                                            {c.status}
                                        </span>
                                    </div>
                                    <p className="text-xs text-surface-400 mt-0.5 truncate">{c.occupation || 'No occupation listed'}</p>
                                    {c.phone && (
                                        <div className="flex items-center gap-1 mt-2 text-xs text-surface-500">
                                            <Phone className="w-3 h-3" />
                                            {c.phone}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
