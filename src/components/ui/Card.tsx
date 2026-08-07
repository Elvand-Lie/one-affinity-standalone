import { ReactNode } from 'react';

interface CardProps {
    children: ReactNode;
    className?: string;
    hover?: boolean;
    padding?: 'sm' | 'md' | 'lg';
}

export default function Card({ children, className = '', hover = false, padding = 'md' }: CardProps) {
    const paddings = { sm: 'p-4', md: 'p-6', lg: 'p-8' };
    return (
        <div
            className={`bg-white rounded-2xl border border-surface-200/60 shadow-sm ${paddings[padding]
                } ${hover ? 'hover:shadow-md hover:border-surface-300 transition-all duration-200 cursor-pointer' : ''} ${className}`}
        >
            {children}
        </div>
    );
}
