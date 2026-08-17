'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    UserPlus,
    User,
    LogOut,
    ChevronLeft,
    ChevronRight,
    MessageCircle,
    BookOpen,
    Calculator,
    FolderOpen,
    Menu,
    X,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { createBrowserClient } from '@/lib/supabase/client';

const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Clients', href: '/clients', icon: Users },
    { label: 'New Client', href: '/clients/new', icon: UserPlus },
    { label: 'My Profile', href: '/profile', icon: User },
];

const toolItems = [
    { label: 'WhatsApp Templates', href: '/whatsapp-templates', icon: MessageCircle },
    { label: 'SOPs', href: '/sops', icon: BookOpen },
    { label: 'Calculators', href: '/calculators', icon: Calculator },
    { label: 'Directory', href: '/directory', icon: FolderOpen },
];

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const supabase = createBrowserClient();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [userName, setUserName] = useState<string | null>(null);

    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => {
            setUserEmail(user?.email ?? null);
            const meta = (user?.user_metadata || {}) as Record<string, unknown>;
            const metaName = (meta.full_name || meta.name || meta.display_name) as string | undefined;
            let name = metaName?.trim();
            if (!name && user?.email) {
                // Derive readable name from email local-part: "leekenji_88" -> "Leekenji 88"
                name = user.email.split('@')[0]
                    .replace(/[._-]+/g, ' ')
                    .replace(/\b\w/g, (ch) => ch.toUpperCase())
                    .trim();
            }
            setUserName(name || null);
        });
    }, [supabase.auth]);

    // Close mobile sidebar on route change
    useEffect(() => {
        queueMicrotask(() => setMobileOpen(false));
    }, [pathname]);

    // Prevent body scroll when mobile sidebar is open
    useEffect(() => {
        if (mobileOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [mobileOpen]);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/login');
        router.refresh();
    };

    const initials = userName
        ? userName.split(/\s+/).map((w) => w[0]).join('').substring(0, 2).toUpperCase()
        : 'OA';

    const sidebarContent = (
        <>
            {/* Logo */}
            <div className="flex items-center gap-3 px-5 py-6 border-b border-white/10">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/ap-logo-icon.png"
                        alt="One Affinity"
                        className="w-full h-full object-contain rounded-xl"
                    />
                </div>
                {!collapsed && (
                    <div className="animate-fade-in">
                        <h1 className="text-white font-bold text-sm tracking-tight leading-tight">
                            One Affinity
                        </h1>
                        <p className="text-surface-400 text-[10px] tracking-wider uppercase">
                            Advisory Platform
                        </p>
                    </div>
                )}
                {/* Mobile close button */}
                <button
                    onClick={() => setMobileOpen(false)}
                    className="lg:hidden ml-auto text-surface-400 hover:text-white p-1"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                    const isActive =
                        pathname === item.href || pathname.startsWith(item.href + '/');
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`touch-target flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive
                                    ? 'bg-primary-600/20 text-primary-300 shadow-lg shadow-primary-900/20'
                                    : 'text-surface-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <Icon
                                className={`w-5 h-5 flex-shrink-0 transition-colors ${isActive ? 'text-primary-400' : 'text-surface-500 group-hover:text-surface-300'
                                    }`}
                            />
                            {!collapsed && <span className="animate-fade-in">{item.label}</span>}
                        </Link>
                    );
                })}

                {/* Separator */}
                <div className="!my-3 border-t border-white/10" />
                {!collapsed && (
                    <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-surface-500 mb-1">Tools</p>
                )}

                {toolItems.map((item) => {
                    const isActive = pathname === item.href;
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`touch-target flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive
                                    ? 'bg-primary-600/20 text-primary-300 shadow-lg shadow-primary-900/20'
                                    : 'text-surface-400 hover:text-white hover:bg-white/5'
                                }`}
                        >
                            <Icon
                                className={`w-5 h-5 flex-shrink-0 transition-colors ${isActive ? 'text-primary-400' : 'text-surface-500 group-hover:text-surface-300'
                                    }`}
                            />
                            {!collapsed && <span className="animate-fade-in">{item.label}</span>}
                        </Link>
                    );
                })}
            </nav>

            {/* User info */}
            <div className="px-3 py-4 border-t border-white/10">
                {!collapsed && userEmail && (
                    <div className="flex items-center gap-3 px-3 py-2 animate-fade-in">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {initials}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-white text-sm font-medium truncate">{userName || userEmail}</p>
                            <p className="text-surface-500 text-xs truncate">Consultant</p>
                        </div>
                    </div>
                )}

                <button
                    onClick={handleSignOut}
                    className="touch-target w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-surface-500 hover:text-danger-400 hover:bg-danger-500/10 transition-all duration-200 mt-1"
                >
                    <LogOut className="w-5 h-5 flex-shrink-0" />
                    {!collapsed && <span>Sign Out</span>}
                </button>
            </div>

            {/* Collapse toggle - desktop only */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className="hidden lg:flex absolute top-1/2 -right-3 transform -translate-y-1/2 w-6 h-6 rounded-full bg-surface-800 border border-surface-600 items-center justify-center text-surface-400 hover:text-white hover:bg-surface-700 transition-all duration-200 shadow-md"
            >
                {collapsed ? (
                    <ChevronRight className="w-3 h-3" />
                ) : (
                    <ChevronLeft className="w-3 h-3" />
                )}
            </button>
        </>
    );

    return (
        <>
            {/* Mobile hamburger button */}
            <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 rounded-xl bg-surface-800 border border-surface-600 flex items-center justify-center text-white shadow-lg hover:bg-surface-700 transition-all"
                aria-label="Open menu"
            >
                <Menu className="w-5 h-5" />
            </button>

            {/* Mobile backdrop */}
            {mobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm transition-opacity"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Desktop sidebar */}
            <aside
                className={`hidden lg:flex fixed top-0 left-0 h-screen z-40 flex-col transition-all duration-300 ease-in-out ${collapsed ? 'w-[72px]' : 'w-64'
                    }`}
                style={{
                    background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
                }}
            >
                {sidebarContent}
            </aside>

            {/* Mobile sidebar */}
            <aside
                className={`lg:hidden fixed top-0 left-0 h-screen z-50 flex flex-col w-72 transition-transform duration-300 ease-in-out ${mobileOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
                style={{
                    background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
                }}
            >
                {sidebarContent}
            </aside>
        </>
    );
}
