'use client';

import { useState, useRef } from 'react';
import Card from '@/components/ui/Card';
import SafeMarkdown from '@/components/ui/SafeMarkdown';
import {
    BookOpen,
    ChevronDown,
    ChevronUp,
    Search,
    Sparkles,
    Loader2,
    Send,
    MessageSquare,
    FileText,
    Users,
    Shield,
    Scale,
    Phone,
    AlertTriangle,
    Clock,
    CheckCircle,
} from 'lucide-react';
import { SOP_SECTIONS, type SOPSectionDefinition } from '@/lib/sop-content';

const ICON_MAP: Record<SOPSectionDefinition['iconName'], React.ElementType> = {
    Users,
    FileText,
    Scale,
    Shield,
    Phone,
    AlertTriangle,
    Clock,
};

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export default function SOPTab() {
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['client-onboarding']));
    const [searchQuery, setSearchQuery] = useState('');
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [chatLoading, setChatLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    const toggleSection = (id: string) => {
        setExpandedSections((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const filteredSections = SOP_SECTIONS.filter((section) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
            section.title.toLowerCase().includes(q) ||
            section.subsections.some(
                (sub) => sub.title.toLowerCase().includes(q) || sub.content.toLowerCase().includes(q)
            )
        );
    });

    const handleChatSubmit = async () => {
        if (!chatInput.trim() || chatLoading) return;
        const userMessage = chatInput.trim();
        setChatInput('');
        setChatMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
        setChatLoading(true);

        try {
            const res = await fetch('/api/sop-chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [...chatMessages, { role: 'user', content: userMessage }].map((m) => ({
                        role: m.role,
                        content: m.content,
                    })),
                }),
            });

            const data = await res.json();
            const reply = data.reply || data.error || 'Sorry, I couldn\'t process that. Please try again.';
            setChatMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
        } catch {
            setChatMessages((prev) => [
                ...prev,
                { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' },
            ]);
        } finally {
            setChatLoading(false);
            setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-surface-900">Standard Operating Procedures</h2>
                    <p className="text-sm text-surface-400">Advisory workflow guidelines & compliance requirements</p>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                <input
                    type="text"
                    placeholder="Search procedures..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* SOP Sections */}
            <div className="space-y-3">
                {filteredSections.map((section) => {
                    const Icon = ICON_MAP[section.iconName] || BookOpen;
                    const isExpanded = expandedSections.has(section.id);
                    return (
                        <Card key={section.id} className="!p-0 overflow-hidden">
                            <button
                                onClick={() => toggleSection(section.id)}
                                className="w-full flex items-center justify-between p-5 text-left hover:bg-surface-50/50 transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-surface-50 flex items-center justify-center">
                                        <Icon className="w-4 h-4 text-surface-600" />
                                    </div>
                                    <span className="text-sm font-bold text-surface-900">{section.title}</span>
                                </div>
                                {isExpanded ? (
                                    <ChevronUp className="w-4 h-4 text-surface-400" />
                                ) : (
                                    <ChevronDown className="w-4 h-4 text-surface-400" />
                                )}
                            </button>

                            {isExpanded && (
                                <div className="px-5 pb-5 space-y-4 border-t border-surface-100">
                                    {section.subsections.map((sub, i) => (
                                        <div key={i} className="pt-4">
                                            <h4 className="text-sm font-semibold text-surface-700 mb-2 flex items-center gap-2">
                                                <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                                {sub.title}
                                            </h4>
                                            <div className="text-sm text-surface-600 leading-relaxed whitespace-pre-wrap bg-surface-50 rounded-xl p-4">
                                                {sub.content}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>
                    );
                })}
            </div>

            {/* AI SOP Assistant */}
            <Card>
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-surface-900">SOP Assistant</h3>
                        <p className="text-sm text-surface-400">Ask questions about procedures & compliance</p>
                    </div>
                </div>

                {/* Chat Messages */}
                <div className="bg-surface-50 rounded-xl p-4 mb-4 max-h-[400px] overflow-y-auto space-y-3">
                    {chatMessages.length === 0 && (
                        <div className="text-center py-6 text-surface-400">
                            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
                            <p className="text-sm">Ask me anything about the SOPs</p>
                            <p className="text-xs mt-1 opacity-70">E.g. &quot;What documents are needed for a claim?&quot;</p>
                        </div>
                    )}
                    {chatMessages.map((msg, i) => (
                        <div
                            key={i}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                                    msg.role === 'user'
                                        ? 'bg-primary-600 text-white rounded-br-md whitespace-pre-wrap'
                                        : 'bg-white border border-surface-200 text-surface-700 rounded-bl-md'
                                }`}
                            >
                                {msg.role === 'user' ? (
                                    msg.content
                                ) : (
                                    <SafeMarkdown content={msg.content} />
                                )}
                            </div>
                        </div>
                    ))}
                    {chatLoading && (
                        <div className="flex justify-start">
                            <div className="bg-white border border-surface-200 px-4 py-3 rounded-2xl rounded-bl-md">
                                <Loader2 className="w-4 h-4 text-violet-500 animate-spin" />
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>

                {/* Chat Input */}
                <div className="flex gap-2">
                    <input
                        type="text"
                        placeholder="Ask about procedures..."
                        className="flex-1 px-4 py-3 rounded-xl border border-surface-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 transition-all"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleChatSubmit()}
                    />
                    <button
                        onClick={handleChatSubmit}
                        disabled={chatLoading || !chatInput.trim()}
                        className="px-4 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </Card>
        </div>
    );
}
