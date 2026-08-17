'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles, ArrowRight, Brain, FileText, Shield, Send,
  TrendingUp, Users, Zap, CheckCircle2, MessageSquare, X, Loader2,
} from 'lucide-react';
import SafeMarkdown from '@/components/ui/SafeMarkdown';

/* ── Typing animation prompts ── */
const PLACEHOLDER_PROMPTS = [
  'What tools do advisors get at One Affinity?',
  'How does the AI help with client reports?',
  'What commissions can I expect?',
  'Is MAS compliance handled automatically?',
  'Tell me about the mentorship programme...',
];

/* ── Chat Message type ── */
interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function LandingPage() {
  const router = useRouter();

  /* ── Typing animation state ── */
  const [currentPrompt, setCurrentPrompt] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const charIndex = useRef(0);
  const [cursorVisible, setCursorVisible] = useState(true);

  /* ── Chatbot state ── */
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'Hi! 👋 I\'m the One Affinity AI assistant. Ask me anything about joining our team of financial advisors.' },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  /* ── Typing animation ── */
  useEffect(() => {
    if (chatOpen) return; // pause when chat is open
    const prompt = PLACEHOLDER_PROMPTS[currentPrompt];
    if (isTyping) {
      if (charIndex.current < prompt.length) {
        const timeout = setTimeout(() => {
          setDisplayText(prompt.slice(0, charIndex.current + 1));
          charIndex.current += 1;
        }, 45 + Math.random() * 30);
        return () => clearTimeout(timeout);
      } else {
        const pause = setTimeout(() => setIsTyping(false), 2000);
        return () => clearTimeout(pause);
      }
    } else {
      const eraseTimeout = setTimeout(() => {
        charIndex.current = 0;
        setDisplayText('');
        setCurrentPrompt((prev) => (prev + 1) % PLACEHOLDER_PROMPTS.length);
        setIsTyping(true);
      }, 400);
      return () => clearTimeout(eraseTimeout);
    }
  }, [currentPrompt, isTyping, displayText, chatOpen]);

  useEffect(() => {
    const interval = setInterval(() => setCursorVisible((v) => !v), 530);
    return () => clearInterval(interval);
  }, []);

  /* ── Auto-scroll chat ── */
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  /* ── Send chat message ── */
  const sendMessage = async () => {
    const text = chatInput.trim();
    if (!text || chatLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: text };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/landing-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: chatMessages.filter((m) => m !== chatMessages[0]), // skip greeting
        }),
      });
      const data = await res.json();
      setChatMessages((prev) => [...prev, { role: 'assistant', content: data.reply || 'Sorry, something went wrong.' }]);
    } catch {
      setChatMessages((prev) => [...prev, { role: 'assistant', content: 'Connection error. Please try again.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-950 text-white font-sans overflow-hidden">

      {/* ═══════════════ HERO ═══════════════ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 py-20">
        {/* Background blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-primary-900/30 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-primary-700/20 blur-[100px]" />
          <div className="absolute top-[30%] right-[20%] w-[300px] h-[300px] rounded-full bg-accent-500/10 blur-[80px]" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto text-center">
          {/* Logo */}
          <img src="/ap-logo-icon.png" alt="One Affinity" className="w-16 h-16 rounded-2xl mx-auto mb-8" />

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent-500/10 border border-accent-500/20 text-xs text-accent-400 font-semibold mb-6 backdrop-blur-sm">
            <Users className="w-3.5 h-3.5" />
            We&apos;re Hiring Financial Advisors
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight mb-4">
            Build your practice with{' '}
            <span className="bg-gradient-to-r from-primary-400 via-primary-300 to-accent-400 bg-clip-text text-transparent">
              AI on your side
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-surface-400 max-w-xl mx-auto mb-8 leading-relaxed">
            One Affinity is looking for ambitious financial advisors in Singapore.
            Get AI-powered tools, mentorship, and a modern platform — so you can focus on what matters: your clients.
          </p>

          {/* ★ Top CTA ★ */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
            <button
              onClick={() => router.push('/login')}
              id="cta-top-apply"
              className="group inline-flex items-center gap-3 px-8 py-4 rounded-2xl gradient-primary text-white font-bold text-lg shadow-2xl shadow-primary-500/30 hover:shadow-primary-500/50 hover:scale-[1.03] transition-all duration-200 cursor-pointer"
            >
              Apply Now
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => setChatOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/[0.06] border border-white/[0.12] text-surface-300 font-medium hover:bg-white/[0.1] hover:text-white transition-all cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              Ask Our AI
            </button>
          </div>

          {/* AI Chat Prompt Demo Bar */}
          <div className="max-w-2xl mx-auto">
            <div
              className="relative bg-white/[0.06] backdrop-blur-xl border border-white/[0.12] rounded-2xl p-4 sm:p-5 shadow-2xl shadow-primary-950/50 cursor-pointer hover:border-white/[0.2] transition-all"
              onClick={() => setChatOpen(true)}
            >
              <div className="flex items-center gap-3">
                <div className="flex-1 text-left">
                  <p className="text-sm text-surface-500 mb-1.5 font-medium">Ask Affinity AI anything…</p>
                  <p className="text-base sm:text-lg text-surface-200 h-7 flex items-center">
                    {displayText}
                    <span className={`inline-block w-[2px] h-5 bg-primary-400 ml-0.5 transition-opacity duration-100 ${cursorVisible ? 'opacity-100' : 'opacity-0'}`} />
                  </p>
                </div>
                <div className="flex-shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary-500/30">
                  <Send className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/[0.08]">
                {['Compensation', 'AI Tools', 'Career Growth'].map((chip) => (
                  <span key={chip} className="px-3 py-1.5 rounded-lg bg-white/[0.06] border border-white/[0.08] text-xs text-surface-400">
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-40">
          <span className="text-xs text-surface-500 tracking-wider uppercase">Scroll</span>
          <div className="w-5 h-8 rounded-full border border-surface-600 flex items-start justify-center p-1">
            <div className="w-1 h-2 rounded-full bg-surface-500 animate-bounce" />
          </div>
        </div>
      </section>

      {/* ═══════════════ WHY JOIN ═══════════════ */}
      <section className="relative py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-sm uppercase tracking-widest text-primary-400 font-semibold mb-3">
            Why Join One Affinity
          </p>
          <h2 className="text-center text-3xl sm:text-4xl font-bold tracking-tight mb-16">
            Your career,{' '}
            <span className="text-surface-500">accelerated.</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Brain,
                title: 'AI-Powered Tools',
                description: 'Generate comprehensive client reports in minutes. Our AI handles analysis, gap identification, and recommendation drafting — so you can see more clients.',
              },
              {
                icon: TrendingUp,
                title: 'Competitive Earnings',
                description: 'Attractive commission structures, performance bonuses, and a clear path to senior partnership. Your effort translates directly to income.',
              },
              {
                icon: Shield,
                title: 'Compliance Sorted',
                description: 'MAS-aligned documentation produced automatically. Audit trails, risk profiling, and suitability assessments — all handled for you.',
              },
            ].map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="group bg-white/[0.04] backdrop-blur-sm border border-white/[0.08] rounded-2xl p-7 hover:bg-white/[0.07] hover:border-white/[0.15] transition-all duration-300"
              >
                <div className="w-11 h-11 rounded-xl bg-primary-500/15 flex items-center justify-center mb-5 group-hover:bg-primary-500/25 transition-colors">
                  <Icon className="w-5 h-5 text-primary-400" />
                </div>
                <h3 className="text-lg font-bold mb-2">{title}</h3>
                <p className="text-sm text-surface-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ WHAT YOU GET ═══════════════ */}
      <section className="relative py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-center text-3xl sm:text-4xl font-bold tracking-tight mb-12">
            What you&apos;ll get
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              'AI-driven client report generation',
              'Smart consultation workflow tools',
              'Mentorship from senior partners',
              'Modern tech-enabled practice',
              'Competitive commission structure',
              'Full compliance & audit support',
              'Leads & client referral pipeline',
              'Ongoing training & development',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 px-5 py-4 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <CheckCircle2 className="w-5 h-5 text-accent-500 flex-shrink-0" />
                <span className="text-sm text-surface-300">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ WHO WE'RE LOOKING FOR ═══════════════ */}
      <section className="relative py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Who we&apos;re looking for
          </h2>
          <p className="text-surface-400 max-w-xl mx-auto mb-10">
            We welcome both experienced advisors and driven newcomers ready to build a career.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: Zap, label: 'Licensed FA Reps', sub: 'MAS RNF registered or in-progress' },
              { icon: Users, label: 'Client-Focused', sub: 'Passionate about helping people' },
              { icon: FileText, label: 'Growth Mindset', sub: 'Eager to learn & leverage AI' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
                <div className="w-12 h-12 rounded-xl bg-primary-500/15 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary-400" />
                </div>
                <p className="font-bold text-sm">{label}</p>
                <p className="text-xs text-surface-500">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ BOTTOM CTA ═══════════════ */}
      <section className="relative py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[400px] h-[200px] rounded-full bg-primary-600/20 blur-[100px]" />
          </div>
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Ready to join the team?
            </h2>
            <p className="text-surface-400 mb-10 max-w-md mx-auto">
              Take the first step towards an AI-powered advisory career.
              We&apos;re excited to hear from you.
            </p>

            <button
              onClick={() => router.push('/login')}
              id="cta-bottom-apply"
              className="group inline-flex items-center gap-3 px-8 py-4 rounded-2xl gradient-primary text-white font-bold text-lg shadow-2xl shadow-primary-500/30 hover:shadow-primary-500/50 hover:scale-[1.03] transition-all duration-200 cursor-pointer"
            >
              Apply Now
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <p className="text-xs text-surface-600 mt-6">
              No application fee · Response within 3 business days
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer className="border-t border-white/[0.06] py-8 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src="/ap-logo-icon.png" alt="AP" className="w-6 h-6 rounded opacity-50" />
            <span className="text-xs text-surface-600">
              © {new Date().getFullYear()} One Affinity Pte. Ltd. Singapore.
            </span>
          </div>
          <span className="text-xs text-surface-700">All rights reserved.</span>
        </div>
      </footer>

      {/* ═══════════════ CHAT PANEL ═══════════════ */}
      {chatOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-surface-900 border border-white/[0.1] rounded-2xl shadow-2xl flex flex-col max-h-[80vh] animate-scale-in">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold">Affinity AI</p>
                  <p className="text-xs text-surface-500">Ask about joining us</p>
                </div>
              </div>
              <button onClick={() => setChatOpen(false)} className="w-8 h-8 rounded-lg hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer">
                <X className="w-4 h-4 text-surface-400" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[200px]">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-primary-600 text-white rounded-br-md whitespace-pre-wrap'
                      : 'bg-white/[0.06] text-surface-200 rounded-bl-md'
                  }`}>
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
                  <div className="bg-white/[0.06] px-4 py-3 rounded-2xl rounded-bl-md">
                    <Loader2 className="w-4 h-4 text-surface-400 animate-spin" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-white/[0.08]">
              <form
                onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about joining One Affinity..."
                  className="flex-1 bg-white/[0.06] border border-white/[0.1] rounded-xl px-4 py-3 text-sm text-white placeholder:text-surface-500 focus:outline-none focus:border-primary-500/50 transition-colors"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary-500/20 disabled:opacity-40 hover:shadow-primary-500/40 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4 text-white" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════ FLOATING CHAT BUTTON ═══════════════ */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full gradient-primary flex items-center justify-center shadow-2xl shadow-primary-500/40 hover:scale-110 transition-all cursor-pointer"
          aria-label="Open chat"
        >
          <MessageSquare className="w-6 h-6 text-white" />
        </button>
      )}
    </div>
  );
}
