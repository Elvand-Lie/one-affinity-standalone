import { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    hint?: string;
    prefix?: string;
    suffix?: string;
}

export default function Input({
    label,
    error,
    hint,
    prefix,
    suffix,
    className = '',
    id,
    ...props
}: InputProps) {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
        <div className="space-y-1.5">
            {label && (
                <label htmlFor={inputId} className="block text-sm font-medium text-surface-700">
                    {label}
                </label>
            )}
            <div className="relative">
                {prefix && (
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400 text-sm pointer-events-none">
                        {prefix}
                    </span>
                )}
                <input
                    id={inputId}
                    className={`w-full touch-target rounded-xl border border-surface-200 bg-white px-4 py-3 text-sm text-surface-900 placeholder:text-surface-400 
            focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400
            hover:border-surface-300 transition-all duration-200
            ${prefix ? 'pl-8' : ''} ${suffix ? 'pr-8' : ''}
            ${error ? 'border-danger-400 focus:ring-danger-500/20 focus:border-danger-400' : ''}
            ${className}`}
                    {...props}
                />
                {suffix && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 text-sm pointer-events-none">
                        {suffix}
                    </span>
                )}
            </div>
            {hint && !error && <p className="text-xs text-surface-400">{hint}</p>}
            {error && <p className="text-xs text-danger-500 font-medium">{error}</p>}
        </div>
    );
}
