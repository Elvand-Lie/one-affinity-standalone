import { ReactNode, ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    fullWidth?: boolean;
    icon?: ReactNode;
}

export default function Button({
    children,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    icon,
    className = '',
    ...props
}: ButtonProps) {
    const variants = {
        primary:
            'gradient-primary text-white shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 active:scale-[0.98]',
        secondary:
            'bg-surface-100 text-surface-700 border border-surface-200 hover:bg-surface-200 hover:border-surface-300 active:scale-[0.98]',
        danger:
            'gradient-danger text-white shadow-lg shadow-danger-500/25 hover:shadow-xl hover:shadow-danger-500/30 active:scale-[0.98]',
        ghost:
            'bg-transparent text-surface-600 hover:bg-surface-100 hover:text-surface-800',
    };

    const sizes = {
        sm: 'px-3 py-2 text-xs rounded-lg gap-1.5',
        md: 'px-5 py-3 text-sm rounded-xl gap-2 touch-target',
        lg: 'px-7 py-4 text-base rounded-xl gap-2.5 touch-target',
    };

    return (
        <button
            className={`inline-flex items-center justify-center font-semibold transition-all duration-200 ${variants[variant]
                } ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className} disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100`}
            {...props}
        >
            {icon && <span className="flex-shrink-0">{icon}</span>}
            {children}
        </button>
    );
}
