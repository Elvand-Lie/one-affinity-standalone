'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import {
    Copy,
    Check,
    MessageCircle,
    Users,
    TrendingUp,
    Shield,
    Calendar,
    Heart,
    Briefcase,
    GraduationCap,
    Baby,
} from 'lucide-react';

interface Template {
    id: string;
    title: string;
    category: string;
    icon: React.ElementType;
    categoryColor: string;
    message: string;
}

const templates: Template[] = [
    {
        id: 'new-client-intro',
        title: 'New Client Introduction',
        category: 'Onboarding',
        icon: Users,
        categoryColor: 'bg-blue-50 text-blue-700 border-blue-200',
        message: `Hi [Name]! 👋

Thanks for meeting with me today. I really enjoyed learning about your financial goals and aspirations.

As discussed, I'll be preparing a comprehensive financial report for you. This will cover:
📊 Your current financial snapshot
🛡️ Insurance & protection analysis
🏦 Retirement planning projections

I'll have it ready within the next few days. In the meantime, feel free to reach out if you have any questions!

Looking forward to our journey together 🙏`,
    },
    {
        id: 'young-professional',
        title: 'Young Professional (25-35)',
        category: 'Client Type',
        icon: Briefcase,
        categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        message: `Hi [Name]! 💪

Great to connect with you earlier! Starting your financial planning early is one of the smartest moves you can make.

Here are a few quick wins we discussed:
✅ Build an emergency fund (3-6 months expenses)
✅ Make sure your hospitalisation coverage is solid
✅ Start growing your CPF SA through voluntary top-ups
✅ Consider a simple investment plan to beat inflation

I'll work on the detailed numbers and share them with you soon. Let me know if you'd like to grab a coffee and go through everything! ☕`,
    },
    {
        id: 'new-parents',
        title: 'New Parents',
        category: 'Life Stage',
        icon: Baby,
        categoryColor: 'bg-pink-50 text-pink-700 border-pink-200',
        message: `Hi [Name]! 👶

Congratulations again on the new addition to your family! It's a wonderful time, and I'm glad we could sit down to look at your financial plan.

Key areas we'll focus on:
🛡️ Increasing your life & CI coverage for your growing family
📚 Education planning for your little one
💰 Adjusting your budget for new expenses
🏥 Ensuring adequate hospitalisation coverage

I know things can be hectic with a newborn, so take your time reviewing the report. I'm always here if you need me! 🙏`,
    },
    {
        id: 'mid-career',
        title: 'Mid-Career Review (35-50)',
        category: 'Client Type',
        icon: TrendingUp,
        categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        message: `Hi [Name]! 📈

Thank you for the productive session today. At this stage, you're in a great position to really accelerate your wealth building.

Here's what we'll be looking at:
💰 Optimising your savings rate & investments
🏠 Property portfolio & mortgage strategy
🛡️ Review existing coverage vs actual needs
🏦 Retirement gap analysis & projections

I'll have the full analysis ready for you shortly. Shall we schedule a follow-up next week to go through everything in detail?`,
    },
    {
        id: 'pre-retirement',
        title: 'Pre-Retirement (50-65)',
        category: 'Life Stage',
        icon: Calendar,
        categoryColor: 'bg-pink-50 text-pink-700 border-pink-200',
        message: `Hi [Name]! 🌅

It was great chatting about your retirement plans today. You've done well to build up your assets over the years!

Key things we'll address:
📊 Retirement income projections
💵 CPF LIFE vs lump sum analysis
🏥 Healthcare & long-term care planning
📋 Estate planning considerations
💰 Drawdown strategy for your investments

Let me prepare the detailed numbers so we can see exactly where you stand. I'll reach out once the report is ready! 🙏`,
    },
    {
        id: 'protection-review',
        title: 'Insurance Review',
        category: 'Topic',
        icon: Shield,
        categoryColor: 'bg-violet-50 text-violet-700 border-violet-200',
        message: `Hi [Name]! 🛡️

Thanks for letting me review your insurance portfolio today. It's always good to make sure your coverage is up to date.

Here's a summary of what we looked at:
✅ Life coverage: [adequate/needs top-up]
✅ CI coverage: [adequate/needs top-up]
✅ Hospitalisation: [adequate/needs upgrade]
✅ Disability income: [adequate/not covered]

I'll put together the detailed comparison and recommendations for you. This will include any gaps and the most cost-effective options to address them.

Let me know a good time to catch up! 😊`,
    },
    {
        id: 'annual-review',
        title: 'Annual Review Reminder',
        category: 'Follow-Up',
        icon: Calendar,
        categoryColor: 'bg-amber-50 text-amber-700 border-amber-200',
        message: `Hi [Name]! 📅

Hope you're doing well! It's been about a year since our last financial review, and I wanted to check in.

A lot can change in a year:
💼 Career changes or salary adjustments?
👨‍👩‍👧 Any family changes?
🏠 Property plans?
📈 How are your investments doing?

It's always a good idea to review your plan annually to make sure you're on track. Would you like to schedule a catch-up session? I can prepare an updated analysis before we meet.

Looking forward to hearing from you! 🙏`,
    },
    {
        id: 'education-planning',
        title: 'Education Planning',
        category: 'Topic',
        icon: GraduationCap,
        categoryColor: 'bg-violet-50 text-violet-700 border-violet-200',
        message: `Hi [Name]! 📚

Great discussion today about planning for your children's education! It's one of the most important financial goals for parents.

Here's what we'll be working on:
🎓 University cost projections (local vs overseas)
💰 Monthly savings needed to meet your target
📊 Investment options for education fund
🏦 CPF OA usage considerations

Education costs are rising about 5-7% per year, so starting early really makes a difference. I'll have the projections ready for you to review soon!

Shall we meet again next week to finalise the plan? 😊`,
    },
    {
        id: 'claim-support',
        title: 'Claim Support',
        category: 'Service',
        icon: Heart,
        categoryColor: 'bg-red-50 text-red-700 border-red-200',
        message: `Hi [Name] 🙏

I'm here to help you through this. Please don't worry about the paperwork — I'll handle everything for you.

Here's what I need from you:
📋 Medical report / discharge summary
📄 Original receipts (if applicable)
🆔 Copy of your IC
💳 Bank account details for payment

Once you have these ready, just send them over and I'll submit the claim immediately. If you have any questions about what's covered, don't hesitate to call me anytime.

Take care and wishing you a speedy recovery! ❤️`,
    },
];

const categories = ['All', 'Onboarding', 'Client Type', 'Life Stage', 'Topic', 'Follow-Up', 'Service'];

export default function WhatsAppTemplatesTab() {
    const [activeCategory, setActiveCategory] = useState('All');
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredTemplates = templates.filter((t) => {
        const matchesCategory = activeCategory === 'All' || t.category === activeCategory;
        const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.message.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const handleCopy = async (template: Template) => {
        try {
            await navigator.clipboard.writeText(template.message);
            setCopiedId(template.id);
            setTimeout(() => setCopiedId(null), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#25D366]/10 flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-[#25D366]" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-surface-900">WhatsApp Templates</h2>
                    <p className="text-sm text-surface-400">Pre-written messages for various client scenarios</p>
                </div>
            </div>

            {/* Search */}
            <input
                type="text"
                placeholder="Search templates..."
                className="w-full px-4 py-3 rounded-xl border border-surface-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />

            {/* Category Filter */}
            <div className="flex gap-2 overflow-x-auto pb-1">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                            activeCategory === cat
                                ? 'bg-primary-600 text-white shadow-sm'
                                : 'bg-surface-100 text-surface-500 hover:bg-surface-200'
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Template Cards */}
            <div className="space-y-4">
                {filteredTemplates.map((template) => {
                    const Icon = template.icon;
                    const isCopied = copiedId === template.id;
                    return (
                        <Card key={template.id} className="!p-0 overflow-hidden">
                            <div className="p-5">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-lg bg-surface-50 flex items-center justify-center">
                                            <Icon className="w-4 h-4 text-surface-600" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold text-surface-900">{template.title}</h3>
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border mt-0.5 ${template.categoryColor}`}>
                                                {template.category}
                                            </span>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleCopy(template)}
                                        className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                                            isCopied
                                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                                : 'bg-surface-100 text-surface-600 hover:bg-surface-200 border border-surface-200'
                                        }`}
                                    >
                                        {isCopied ? (
                                            <>
                                                <Check className="w-3.5 h-3.5" />
                                                Copied!
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="w-3.5 h-3.5" />
                                                Copy
                                            </>
                                        )}
                                    </button>
                                </div>
                                <div className="bg-surface-50 rounded-xl p-4 text-sm text-surface-600 leading-relaxed whitespace-pre-wrap font-mono text-[13px]">
                                    {template.message}
                                </div>
                            </div>
                        </Card>
                    );
                })}

                {filteredTemplates.length === 0 && (
                    <div className="text-center py-12 text-surface-400">
                        <MessageCircle className="w-8 h-8 mx-auto mb-3 opacity-40" />
                        <p className="text-sm">No templates found matching your search</p>
                    </div>
                )}
            </div>
        </div>
    );
}
