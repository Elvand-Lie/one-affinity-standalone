'use client';

import { useState, useEffect } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';
import { getClients } from '@/lib/supabase/data-service';
import type { Client } from '@/lib/mock-data';
import { useRouter } from 'next/navigation';
import { Users, MessageSquare, Archive, UserPlus, ArrowRight, Loader2 } from 'lucide-react';

export default function DashboardPage() {
    const router = useRouter();
    const supabase = createBrowserClient();
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getClients(supabase)
            .then((data) => { setClients(data || []); })
            .catch(() => { setClients([]); })
            .finally(() => setLoading(false));
    }, [supabase]);

    const [greeting] = useState(() => {
        const h = new Date().getHours();
        return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    });

    const activeCount = clients.filter((c) => c.status === 'Active').length;
    const archivedCount = clients.filter((c) => c.status === 'Archived').length;
    const recentClients = clients.slice(0, 5);

    const stats = [
        { label: 'Total Clients', value: clients.length, icon: Users, color: 'bg-primary-50 text-primary-600' },
        { label: 'Active Consultations', value: activeCount, icon: MessageSquare, color: 'bg-emerald-50 text-emerald-600' },
        { label: 'Archived', value: archivedCount, icon: Archive, color: 'bg-surface-100 text-surface-600' },
    ];

    return (
        <div className="p-6 max-w-6xl mx-auto bg-surface-50 min-h-screen">
            {/* Greeting */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-surface-900">{greeting} 👋</h1>
                <p className="text-sm text-surface-400 mt-1">Here&apos;s what&apos;s happening with your clients today.</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {stats.map((s) => {
                    const Icon = s.icon;
                    return (
                        <div key={s.label} className="bg-white rounded-2xl shadow-sm border border-surface-100 p-5">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-medium text-surface-400 uppercase tracking-wider">{s.label}</p>
                                    <p className="text-2xl font-bold text-surface-900 mt-1">{loading ? '—' : s.value}</p>
                                </div>
                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${s.color}`}>
                                    <Icon className="w-5 h-5" />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Clients */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-surface-100 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-bold text-surface-900">Recent Clients</h2>
                        <button
                            onClick={() => router.push('/clients')}
                            className="text-xs font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1"
                        >
                            View all <ArrowRight className="w-3 h-3" />
                        </button>
                    </div>
                    <div className="space-y-2">
                        {loading ? (
                            <div className="flex items-center justify-center py-8">
                                <Loader2 className="w-5 h-5 text-surface-400 animate-spin" />
                            </div>
                        ) : recentClients.length === 0 ? (
                            <div className="text-center py-8 px-4">
                                <div className="w-12 h-12 rounded-full bg-surface-100 flex items-center justify-center mx-auto mb-3 text-surface-400">
                                    <Users className="w-6 h-6" />
                                </div>
                                <p className="text-sm font-semibold text-surface-700">No clients yet</p>
                                <p className="text-xs text-surface-400 mt-1 mb-4">Start by adding your first client consultation.</p>
                                <button
                                    onClick={() => router.push('/clients/new')}
                                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary-50 text-primary-700 text-xs font-semibold hover:bg-primary-100 transition-colors"
                                >
                                    <UserPlus className="w-3.5 h-3.5" /> Add Client
                                </button>
                            </div>
                        ) : (
                            recentClients.map((c) => (
                                <div
                                    key={c.id}
                                    onClick={() => router.push(`/clients/${c.id}`)}
                                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface-50 cursor-pointer transition-colors"
                                >
                                    <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
                                        {c.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-surface-900 truncate">{c.name}</p>
                                        <p className="text-xs text-surface-400 truncate">{c.occupation || 'No occupation listed'}</p>
                                    </div>
                                    <span className={`text-[10px] font-semibold px-2 py-1 rounded-full ${c.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-surface-100 text-surface-500'}`}>
                                        {c.status}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-2xl shadow-sm border border-surface-100 p-5">
                    <h2 className="text-sm font-bold text-surface-900 mb-4">Quick Actions</h2>
                    <div className="space-y-3">
                        <button
                            onClick={() => router.push('/clients/new')}
                            className="w-full flex items-center gap-3 p-3 rounded-xl bg-primary-50 hover:bg-primary-100 text-primary-700 transition-colors"
                        >
                            <div className="w-9 h-9 rounded-lg bg-primary-600 text-white flex items-center justify-center">
                                <UserPlus className="w-4 h-4" />
                            </div>
                            <div className="text-left">
                                <p className="text-sm font-semibold">New Client</p>
                                <p className="text-xs text-primary-500">Add a new client</p>
                            </div>
                        </button>
                        <button
                            onClick={() => router.push('/clients')}
                            className="w-full flex items-center gap-3 p-3 rounded-xl bg-surface-50 hover:bg-surface-100 text-surface-700 transition-colors"
                        >
                            <div className="w-9 h-9 rounded-lg bg-surface-200 text-surface-600 flex items-center justify-center">
                                <Users className="w-4 h-4" />
                            </div>
                            <div className="text-left">
                                <p className="text-sm font-semibold">View Clients</p>
                                <p className="text-xs text-surface-400">Browse all clients</p>
                            </div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
