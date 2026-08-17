'use client';

import React from 'react';

interface SafeMarkdownProps {
    content: string;
    className?: string;
}

/**
 * Parses inline markdown tokens (bold, italic, code) and returns safe React elements.
 * Never uses innerHTML or dangerouslySetInnerHTML.
 */
function renderInlineMarkdown(text: string): React.ReactNode[] {
    const nodes: React.ReactNode[] = [];
    // Regex matching: `code`, **bold**, *italic*, __bold__, _italic_
    const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_)/g;

    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = tokenRegex.exec(text)) !== null) {
        // Add plain text before match
        if (match.index > lastIndex) {
            nodes.push(text.slice(lastIndex, match.index));
        }

        const raw = match[0];
        const key = `${match.index}-${raw}`;

        if (raw.startsWith('`') && raw.endsWith('`')) {
            nodes.push(
                <code key={key} className="px-1 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono text-xs">
                    {raw.slice(1, -1)}
                </code>
            );
        } else if ((raw.startsWith('**') && raw.endsWith('**')) || (raw.startsWith('__') && raw.endsWith('__'))) {
            nodes.push(
                <strong key={key} className="font-semibold">
                    {renderInlineMarkdown(raw.slice(2, -2))}
                </strong>
            );
        } else if ((raw.startsWith('*') && raw.endsWith('*')) || (raw.startsWith('_') && raw.endsWith('_'))) {
            nodes.push(
                <em key={key} className="italic">
                    {renderInlineMarkdown(raw.slice(1, -1))}
                </em>
            );
        } else {
            nodes.push(raw);
        }

        lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < text.length) {
        nodes.push(text.slice(lastIndex));
    }

    return nodes.length > 0 ? nodes : [text];
}

/**
 * Safe, zero-dependency Markdown renderer for chat messages.
 * Automatically escapes any script/HTML tags via pure React elements.
 */
export default function SafeMarkdown({ content, className = '' }: SafeMarkdownProps) {
    if (!content) return null;

    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];

    let currentList: { type: 'ul' | 'ol'; items: React.ReactNode[] } | null = null;

    const flushList = () => {
        if (!currentList) return;
        const key = `list-${elements.length}`;
        if (currentList.type === 'ul') {
            elements.push(
                <ul key={key} className="list-disc list-inside space-y-1 my-1.5 pl-1">
                    {currentList.items.map((item, idx) => (
                        <li key={idx} className="text-inherit leading-relaxed">
                            {item}
                        </li>
                    ))}
                </ul>
            );
        } else {
            elements.push(
                <ol key={key} className="list-decimal list-inside space-y-1 my-1.5 pl-1">
                    {currentList.items.map((item, idx) => (
                        <li key={idx} className="text-inherit leading-relaxed">
                            {item}
                        </li>
                    ))}
                </ol>
            );
        }
        currentList = null;
    };

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();

        // Empty line
        if (!trimmed) {
            flushList();
            continue;
        }

        // Headers
        if (trimmed.startsWith('### ')) {
            flushList();
            elements.push(
                <h4 key={`h4-${i}`} className="font-bold text-sm mt-3 mb-1 text-inherit">
                    {renderInlineMarkdown(trimmed.slice(4))}
                </h4>
            );
            continue;
        }
        if (trimmed.startsWith('## ')) {
            flushList();
            elements.push(
                <h3 key={`h3-${i}`} className="font-bold text-base mt-3 mb-1 text-inherit">
                    {renderInlineMarkdown(trimmed.slice(3))}
                </h3>
            );
            continue;
        }
        if (trimmed.startsWith('# ')) {
            flushList();
            elements.push(
                <h2 key={`h2-${i}`} className="font-bold text-lg mt-3 mb-1 text-inherit">
                    {renderInlineMarkdown(trimmed.slice(2))}
                </h2>
            );
            continue;
        }

        // Bullet list item
        const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
        if (bulletMatch) {
            if (!currentList || currentList.type !== 'ul') {
                flushList();
                currentList = { type: 'ul', items: [] };
            }
            currentList.items.push(renderInlineMarkdown(bulletMatch[1]));
            continue;
        }

        // Numbered list item
        const numberedMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (numberedMatch) {
            if (!currentList || currentList.type !== 'ol') {
                flushList();
                currentList = { type: 'ol', items: [] };
            }
            currentList.items.push(renderInlineMarkdown(numberedMatch[2]));
            continue;
        }

        // Standard paragraph line
        flushList();
        elements.push(
            <p key={`p-${i}`} className="my-1 leading-relaxed text-inherit">
                {renderInlineMarkdown(line)}
            </p>
        );
    }

    flushList();

    return <div className={`space-y-1 ${className}`}>{elements}</div>;
}
