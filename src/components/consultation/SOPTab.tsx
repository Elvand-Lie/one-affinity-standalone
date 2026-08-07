'use client';

import { useState, useRef } from 'react';
import Card from '@/components/ui/Card';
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

interface SOPSection {
    id: string;
    title: string;
    icon: React.ElementType;
    subsections: {
        title: string;
        content: string;
    }[];
}

const sopSections: SOPSection[] = [
    {
        id: 'client-onboarding',
        title: '1. Client Onboarding',
        icon: Users,
        subsections: [
            {
                title: '1.1 Initial Contact',
                content: `• Respond to all new leads within 24 hours via phone or WhatsApp
• Introduce yourself and the firm's advisory services
• Schedule an initial consultation (in-person preferred, virtual acceptable)
• Send a pre-meeting questionnaire and data collection form
• Confirm the meeting 24 hours in advance`,
            },
            {
                title: '1.2 First Meeting Preparation',
                content: `• Review the client's pre-meeting questionnaire responses
• Prepare an agenda covering: goals discovery, current finances, risk profiling
• Ensure all compliance documents are ready (KYC, PDPA consent, advisory agreement)
• Set up the client profile in the system before the meeting
• Have brochures & presentation materials ready`,
            },
            {
                title: '1.3 Data Collection',
                content: `• Collect and verify NRIC / identification documents
• Record personal details: DOB, marital status, dependants, occupation
• Gather financial data: income, expenses, assets, liabilities
• Document existing insurance policies with coverage amounts
• Record investment holdings and CPF balances
• Obtain signed consent forms (PDPA, advisory agreement)`,
            },
        ],
    },
    {
        id: 'needs-analysis',
        title: '2. Financial Needs Analysis',
        icon: FileText,
        subsections: [
            {
                title: '2.1 Protection Needs',
                content: `• Calculate income replacement needs (10x annual income as baseline)
• Assess dependant support requirements (monthly amount × years needed)
• Include final expenses and outstanding liabilities
• Review existing coverage and identify gaps
• Consider Critical Illness coverage (3-5x annual income)
• Ensure adequate hospitalisation plan (minimum private ward)`,
            },
            {
                title: '2.2 Retirement Planning',
                content: `• Determine target retirement age and lifestyle expectations
• Calculate monthly retirement income needed (70-80% of current expenses)
• Factor in inflation (3-4% p.a.) and expected investment returns
• Analyse CPF LIFE projections and shortfall
• Compute required monthly savings to bridge the gap
• Consider phased retirement scenarios`,
            },
            {
                title: '2.3 Other Planning Areas',
                content: `• Education planning: estimate costs (local vs overseas), timeline
• Emergency fund: ensure 6-12 months expenses in liquid assets
• Estate planning: will, CPF nomination, insurance nomination
• Tax optimisation: SRS contributions, CPF top-ups
• Debt management: prioritise high-interest debt repayment`,
            },
        ],
    },
    {
        id: 'recommendations',
        title: '3. Recommendation & Presentation',
        icon: Scale,
        subsections: [
            {
                title: '3.1 Report Preparation',
                content: `• Generate the financial report using the system
• Review all calculations for accuracy
• Prepare 2-3 product recommendations per gap area
• Include comparison tables with premiums and coverage
• Ensure recommendations are suitable for the client's risk profile
• Have the report reviewed by a senior advisor if needed`,
            },
            {
                title: '3.2 Presentation Meeting',
                content: `• Walk through the executive summary first
• Explain each gap area and its implications
• Present recommendations and explain the rationale
• Discuss affordability and prioritisation
• Address client questions and concerns
• Document the client's decisions and any changes requested
• Share the report via WhatsApp or email`,
            },
        ],
    },
    {
        id: 'compliance',
        title: '4. Compliance & Documentation',
        icon: Shield,
        subsections: [
            {
                title: '4.1 Regulatory Requirements',
                content: `• Complete the Balanced Scorecard for every recommendation
• Ensure Product Suitability assessment is documented
• Provide the Product Summary and Bundled Product Disclosure
• Issue the Benefit Illustration for all insurance products
• Obtain client's signed acknowledgment of recommendations
• File all documents within 5 business days`,
            },
            {
                title: '4.2 Record Keeping',
                content: `• Maintain all client records for minimum 5 years after relationship ends
• Store signed documents digitally with backup
• Log all client interactions (meetings, calls, messages)
• Update the CRM after every client meeting
• Document any complaints and resolution steps taken`,
            },
        ],
    },
    {
        id: 'post-sale',
        title: '5. Post-Sale Servicing',
        icon: Phone,
        subsections: [
            {
                title: '5.1 Policy Delivery',
                content: `• Follow up on application status within 3 business days
• Contact client immediately if additional requirements are needed
• Upon policy issuance, schedule a delivery meeting
• Walk through policy documents and key terms
• Ensure client understands the free-look period (14 days)
• Confirm all contact details and payment arrangements`,
            },
            {
                title: '5.2 Ongoing Service',
                content: `• Conduct annual reviews for all active clients
• Send birthday greetings and policy anniversary reminders
• Proactively reach out during major life events
• Assist with all claims processing and documentation
• Keep clients informed of relevant regulatory changes
• Provide market updates and educational content quarterly`,
            },
        ],
    },
    {
        id: 'claims',
        title: '6. Claims Management',
        icon: AlertTriangle,
        subsections: [
            {
                title: '6.1 Claims Process',
                content: `• Respond to claims notifications within 4 hours
• Guide the client through required documentation
• Required documents typically include:
  - Medical report / discharge summary
  - Original receipts and invoices
  - Claim form (completed and signed)
  - Copy of IC / identification
  - Bank details for payment
• Submit claim to insurer within 2 business days
• Track claim status and update client weekly`,
            },
            {
                title: '6.2 Claims Follow-Up',
                content: `• If claim is pending > 14 days, escalate to insurer relationship manager
• Document all communication with the insurer
• If claim is rejected, review grounds and advise client on appeal options
• Maintain a claims log with dates, amounts, and outcomes
• Conduct a post-claims review to assess if coverage is still adequate`,
            },
        ],
    },
    {
        id: 'timelines',
        title: '7. Service Level Timelines',
        icon: Clock,
        subsections: [
            {
                title: '7.1 Response Times',
                content: `⏱️ New lead response: Within 24 hours
⏱️ Meeting confirmation: 24 hours before
⏱️ Financial report delivery: Within 5 business days
⏱️ Application submission: Within 2 business days of sign-off
⏱️ Claims notification response: Within 4 hours
⏱️ Claims submission: Within 2 business days
⏱️ Annual review scheduling: 1 month before anniversary
⏱️ Complaint response: Within 1 business day
⏱️ Document filing: Within 5 business days`,
            },
        ],
    },
];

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

    const filteredSections = sopSections.filter((section) => {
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
            // Build SOP context
            const sopContext = sopSections
                .map((s) => `${s.title}\n${s.subsections.map((sub) => `${sub.title}\n${sub.content}`).join('\n')}`)
                .join('\n\n');

            const res = await fetch('/api/sop-chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sopContext,
                    messages: [...chatMessages, { role: 'user', content: userMessage }].map((m) => ({
                        role: m.role,
                        content: m.content,
                    })),
                }),
            });

            const data = await res.json();
            const reply = data.reply || 'Sorry, I couldn\'t process that. Please try again.';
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
                    const Icon = section.icon;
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
                                className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                                    msg.role === 'user'
                                        ? 'bg-primary-600 text-white rounded-br-md'
                                        : 'bg-white border border-surface-200 text-surface-700 rounded-bl-md'
                                }`}
                            >
                                {msg.content}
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
