'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface SafeMarkdownProps {
    content: string;
    className?: string;
}

/**
 * Enterprise-grade, XSS-safe Markdown renderer with GitHub-Flavored Markdown (GFM) support.
 * Supports: tables, bold, italics, lists, headings, inline code, and code blocks.
 * Disallows raw HTML to prevent XSS / script execution.
 */
export default function SafeMarkdown({ content, className = '' }: SafeMarkdownProps) {
    if (!content) return null;

    return (
        <div className={`markdown-content text-inherit leading-relaxed ${className}`}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    table: ({ children, ...props }) => (
                        <div className="my-3 w-full overflow-x-auto rounded-lg border border-surface-200/60 dark:border-white/10">
                            <table className="min-w-full text-left text-xs sm:text-sm border-collapse" {...props}>
                                {children}
                            </table>
                        </div>
                    ),
                    thead: ({ children, ...props }) => (
                        <thead className="bg-surface-100/80 dark:bg-white/[0.08] font-semibold text-surface-900 dark:text-white border-b border-surface-200/60 dark:border-white/10" {...props}>
                            {children}
                        </thead>
                    ),
                    tbody: ({ children, ...props }) => (
                        <tbody className="divide-y divide-surface-200/40 dark:divide-white/10" {...props}>
                            {children}
                        </tbody>
                    ),
                    tr: ({ children, ...props }) => (
                        <tr className="hover:bg-surface-50/50 dark:hover:bg-white/[0.03] transition-colors" {...props}>
                            {children}
                        </tr>
                    ),
                    th: ({ children, ...props }) => (
                        <th className="px-3 py-2 sm:px-4 sm:py-2.5 font-semibold text-inherit whitespace-nowrap" {...props}>
                            {children}
                        </th>
                    ),
                    td: ({ children, ...props }) => (
                        <td className="px-3 py-2 sm:px-4 sm:py-2.5 text-inherit" {...props}>
                            {children}
                        </td>
                    ),
                    p: ({ children, ...props }) => (
                        <p className="my-1.5 leading-relaxed text-inherit last:mb-0 first:mt-0" {...props}>
                            {children}
                        </p>
                    ),
                    ul: ({ children, ...props }) => (
                        <ul className="list-disc list-outside pl-5 my-2 space-y-1 text-inherit" {...props}>
                            {children}
                        </ul>
                    ),
                    ol: ({ children, ...props }) => (
                        <ol className="list-decimal list-outside pl-5 my-2 space-y-1 text-inherit" {...props}>
                            {children}
                        </ol>
                    ),
                    li: ({ children, ...props }) => (
                        <li className="leading-relaxed text-inherit" {...props}>
                            {children}
                        </li>
                    ),
                    h1: ({ children, ...props }) => (
                        <h1 className="text-lg font-bold my-2 text-inherit" {...props}>
                            {children}
                        </h1>
                    ),
                    h2: ({ children, ...props }) => (
                        <h2 className="text-base font-bold my-2 text-inherit" {...props}>
                            {children}
                        </h2>
                    ),
                    h3: ({ children, ...props }) => (
                        <h3 className="text-sm font-bold my-1.5 text-inherit" {...props}>
                            {children}
                        </h3>
                    ),
                    h4: ({ children, ...props }) => (
                        <h4 className="text-xs font-bold uppercase tracking-wider my-1 text-inherit" {...props}>
                            {children}
                        </h4>
                    ),
                    code: ({ children, className: codeClassName, ...props }) => {
                        const isInline = !codeClassName && typeof children === 'string' && !children.includes('\n');
                        if (isInline) {
                            return (
                                <code className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono text-xs text-inherit" {...props}>
                                    {children}
                                </code>
                            );
                        }
                        return (
                            <div className="my-2 overflow-x-auto rounded-lg bg-black/10 dark:bg-black/40 p-3 border border-surface-200/40 dark:border-white/10">
                                <code className="font-mono text-xs text-inherit block whitespace-pre" {...props}>
                                    {children}
                                </code>
                            </div>
                        );
                    },
                    a: ({ children, href, ...props }) => (
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline font-medium hover:opacity-80 transition-opacity text-primary-500"
                            {...props}
                        >
                            {children}
                        </a>
                    ),
                    blockquote: ({ children, ...props }) => (
                        <blockquote className="border-l-2 border-primary-500/50 pl-3 my-2 italic text-inherit opacity-90" {...props}>
                            {children}
                        </blockquote>
                    ),
                    hr: (props) => <hr className="my-3 border-surface-200/50 dark:border-white/10" {...props} />,
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}
