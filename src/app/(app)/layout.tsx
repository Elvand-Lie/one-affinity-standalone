import Sidebar from '@/components/Sidebar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 w-full lg:ml-64 transition-all duration-300 pt-2">
                {/* Mobile top spacer for hamburger button */}
                <div className="lg:hidden h-16" />
                {children}
            </main>
        </div>
    );
}
