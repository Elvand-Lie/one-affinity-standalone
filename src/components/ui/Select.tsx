'use client';

import { SelectHTMLAttributes } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    options: { value: string; label: string }[];
    error?: string;
}

export default function Select({ label, options, error, className = '', id, ...props }: SelectProps) {
    const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
        <div className="space-y-1.5">
            {label && (
                <label htmlFor={selectId} className="block text-sm font-medium text-surface-700">
                    {label}
                </label>
            )}
            <select
                id={selectId}
                className={`w-full touch-target rounded-xl border border-surface-200 bg-white px-4 py-3 text-sm text-surface-900
          focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400
          hover:border-surface-300 transition-all duration-200 appearance-none
          bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20fill%3D%22%2394a3b8%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cpath%20d%3D%22M4.646%206.646a.5.5%200%200%201%20.708%200L8%209.293l2.646-2.647a.5.5%200%200%201%20.708.708l-3%203a.5.5%200%200%201-.708%200l-3-3a.5.5%200%200%201%200-.708z%22%2F%3E%3C%2Fsvg%3E')]
          bg-[length:16px_16px] bg-[position:right_12px_center] bg-no-repeat pr-10
          ${error ? 'border-danger-400 focus:ring-danger-500/20 focus:border-danger-400' : ''}
          ${className}`}
                {...props}
            >
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            {error && <p className="text-xs text-danger-500 font-medium">{error}</p>}
        </div>
    );
}
