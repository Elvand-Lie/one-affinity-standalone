import { ReactNode } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    trend?: 'up' | 'down' | 'neutral';
    trendValue?: string;
    icon: ReactNode;
    color?: 'blue' | 'green' | 'purple' | 'orange';
}

export default function StatCard({
    title,
    value,
    subtitle,
    trend,
    trendValue,
    icon,
    color = 'blue',
}: StatCardProps) {
    const colors = {
        blue: {
            icon: 'bg-primary-50 text-primary-600',
            gradient: 'from-primary-500/5 to-transparent',
        },
        green: {
            icon: 'bg-emerald-50 text-emerald-600',
            gradient: 'from-emerald-500/5 to-transparent',
        },
        purple: {
            icon: 'bg-violet-50 text-violet-600',
            gradient: 'from-violet-500/5 to-transparent',
        },
        orange: {
            icon: 'bg-orange-50 text-orange-600',
            gradient: 'from-orange-500/5 to-transparent',
        },
    };

    const trendColors = {
        up: 'text-emerald-600',
        down: 'text-red-500',
        neutral: 'text-surface-400',
    };

    const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;

    return (
        <div className={`bg-white rounded-2xl border border-surface-200/60 p-6 shadow-sm bg-gradient-to-br ${colors[color].gradient} hover:shadow-md transition-all duration-200`}>
            <div className="flex items-start justify-between">
                <div className="space-y-3">
                    <p className="text-sm font-medium text-surface-500">{title}</p>
                    <p className="text-3xl font-bold text-surface-900 tracking-tight">{value}</p>
                    <div className="flex items-center gap-2">
                        {trend && trendValue && (
                            <span className={`inline-flex items-center gap-1 text-xs font-semibold ${trendColors[trend]}`}>
                                <TrendIcon className="w-3 h-3" />
                                {trendValue}
                            </span>
                        )}
                        {subtitle && (
                            <span className="text-xs text-surface-400">{subtitle}</span>
                        )}
                    </div>
                </div>
                <div className={`w-12 h-12 rounded-xl ${colors[color].icon} flex items-center justify-center`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}
