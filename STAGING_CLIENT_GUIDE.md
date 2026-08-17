# One Affinity — Staging Verification & Client Testing Guide

**Date:** August 17, 2026  
**Environment:** Staging  
**Staging URL:** [https://one-affinity-staging.vercel.app](https://one-affinity-staging.vercel.app)  
**Git Branch:** `elvand/client-feedback-aug17`  
**Repository:** [https://github.com/Elvand-Lie/one-affinity.git](https://github.com/Elvand-Lie/one-affinity.git)

---

## 1. Executive Summary

This release delivers the complete architecture overhaul for One Affinity on Vercel staging:
1. **Multi-Provider LLM Failover Engine:** Replaced legacy Anthropic vendor-lock with an autonomous, provider-neutral failover pipeline (`Groq` Primary → `Cerebras` Secondary → `OpenRouter` Tertiary) providing sub-second AI inference, 15-second per-provider timeouts, and automated 429/5xx recovery.
2. **Canonical Single Source of Truth for SOPs:** Unified all 7 Standard Operating Procedure sections into `@/lib/sop-content.ts`, ensuring 100% sync between the UI display in `SOPTab.tsx` and the AI SOP Assistant's prompt grounding.
3. **Brevo Transactional Email & Stateless HMAC OTP:** Configured Brevo transactional email delivery with verified sender credentials and signed HMAC cookie verification (`affinity-otp` with SHA-256 + `OTP_SIGNING_SECRET`) enabling reliable signup and email confirmation across serverless instances.
4. **Zero-PII AI Financial Follow-Up:** Enforced strict financial metric allowlisting on `/api/generate-followup`, completely eliminating client PII (names, NRICs, phone numbers) from LLM prompts while delivering 3 customized follow-up tones (Friendly Check-in, Action-Oriented, Value Reminder).
5. **Full Test Suite & Strict Isolation:** 108/108 Jest unit & integration tests passing across 9 test suites; verified 100% isolated to staging Supabase and Vercel staging environments with zero production exposure.

---

## 2. Staging Access & Credentials

| Resource | URL / Credential |
|---|---|
| **Staging Web App** | `https://one-affinity-staging.vercel.app` |
| **Landing Page** | `https://one-affinity-staging.vercel.app/landing` |
| **Login / Dashboard** | `https://one-affinity-staging.vercel.app/login` |
| **Consultation & SOPs** | `https://one-affinity-staging.vercel.app/clients` |
| **Staging Supabase URL** | `https://dbxexctyquwexghmhyre.supabase.co` |
| **Brevo Sender Email** | `elvandlie@gmail.com` (Verified Sender, 300 daily credits) |

---

## 3. Step-by-Step Testing Walkthroughs for Josh / Client Team

### Scenario A: Sign-Up & Email Verification (Brevo OTP Flow)
1. Navigate to `https://one-affinity-staging.vercel.app/login`.
2. Click **Create an account** or switch to the **Sign Up** tab.
3. Enter your email address (e.g. `your-name@example.com`) and a secure password (min 8 characters).
4. Click **Sign Up**. The server creates the pending staging account and automatically dispatches a 6-digit OTP email via Brevo.
5. Check your email inbox for an email from `One Affinity <elvandlie@gmail.com>` with subject: `One Affinity — Your verification code`.
6. Enter the 6-digit code on the `/verify` screen.
7. Click **Verify Code**. The system verifies the HMAC signature cookie and confirms your email on Supabase.
8. You are redirected straight to the Dashboard!

---

### Scenario B: Consultation Flow & SOP Assistant Grounding
1. Navigate to **Clients** (`/clients`) or create a new client consultation.
2. Select the client and switch to the **SOP** tab (`SOPTab.tsx`).
3. **Verify UI Sections:** Review all 7 canonical SOP sections:
   - *1. Client Onboarding (Service Level Timelines & Document Requirements)*
   - *2. Fact-Finding & Needs Analysis (FNA Methodology & Priority Ordering)*
   - *3. Solution Design & Product Selection (Suitability Criteria & Product Categorisation)*
   - *4. Presentation & Closing (Compliant Disclosure & Anti-Churning Rules)*
   - *5. Post-Sales Servicing & Policy Maintenance (Annual Review Protocol & Claims Escalation)*
   - *6. Compliance, Governance & Escrow Controls (Anti-Money Laundering & File Retention)*
   - *7. Lead Management & Escalation Framework (Response Timelines & Dispute Resolution)*
4. **Test AI SOP Assistant:** In the AI chat box below the SOPs, enter:
   > *"What is the approved service level timeline for initial lead contact and full onboarding completion?"*
5. The AI assistant immediately responds with precise SOP grounding: **Initial contact within 24 hours, onboarding completion within 5 business days**.

---

### Scenario C: AI Financial Follow-Up Generation (Zero-PII)
1. In a client's consultation record, navigate to the **Financial Analysis** or **Follow-Up Generator** section.
2. Input or compute sample financial figures (e.g., Net Worth: \$250,000, Protection Gap: \$300,000, Retirement Gap: \$500,000).
3. Click **Generate AI Follow-Up Messages**.
4. The system validates numeric fields on `/api/generate-followup` (stripping all names, phone numbers, and notes) and streams back 3 distinct follow-up templates:
   - **Friendly Check-in:** A warm, empathetic check-in addressing their protection gap.
   - **Action-Oriented:** A structured call-to-action to review their retirement timeline.
   - **Value Reminder:** A concise summary highlighting the key savings recommendations.
5. Copy or customize any message directly into your communication channel.

---

### Scenario D: Public Landing Page AI Assistant
1. Open an Incognito/Private window and navigate to `https://one-affinity-staging.vercel.app/landing`.
2. Click the floating AI Chat icon in the bottom corner.
3. Ask general advisory or recruitment questions, such as:
   > *"How do I apply to join One Affinity as a wealth consultant?"*
4. The public assistant uses Groq's high-speed inference to guide the visitor to the recruitment contact channels while enforcing public rate limits (max 10 req/min).

---

## 4. Multi-Provider LLM Failover Architecture

The application implements an autonomous multi-provider waterfall in `src/lib/ai-provider.ts`:

```
┌─────────────────────────────────────────────────────────┐
│                      Client Request                     │
│        (/api/landing-chat, /api/sop-chat, etc.)         │
└────────────────────────────┬────────────────────────────┘
                             │
                             ▼
 ┌───────────────────────────────────────────────────────┐
 │ PRIMARY: Groq (openai/gpt-oss-120b)                   │
 │ Latency: ~33ms | 15s Timeout                          │
 └───────────┬───────────────────────────────────────────┘
             │ (On 429 Rate Limit, 5xx Error, or Timeout)
             ▼
 ┌───────────────────────────────────────────────────────┐
 │ SECONDARY: Cerebras (gpt-oss-120b)                    │
 │ Latency: ~2.5ms | 15s Timeout                         │
 └───────────┬───────────────────────────────────────────┘
             │ (On 429 Rate Limit, 5xx Error, or Timeout)
             ▼
 ┌───────────────────────────────────────────────────────┐
 │ TERTIARY: OpenRouter (meta-llama/llama-3.3-70b)       │
 │ Latency: ~800ms | 15s Timeout                         │
 └───────────┬───────────────────────────────────────────┘
             │ (If all providers fail)
             ▼
 ┌───────────────────────────────────────────────────────┐
 │ HTTP 502 Bad Gateway ("AI service unavailable")       │
 └───────────────────────────────────────────────────────┘
```

---

## 5. Security & Safety Compliance

- **Production Isolation:** Tencent production servers, `affinity.brembo.me`, production Supabase, and real client databases were NOT touched.
- **Git Discipline:** All commits are strictly on branch `elvand/client-feedback-aug17` on `https://github.com/Elvand-Lie/one-affinity.git`. No pushes to `main`.
- **HMAC Signatures:** Cookie tokens are signed with SHA-256 HMAC using `OTP_SIGNING_SECRET` with constant-time equality comparisons (`timingSafeEqual`) to prevent timing attacks.
- **Strict Validation:** All endpoints validate schemas, enforce input length caps, and protect against injection.

---

## 6. Test Suite & Verification Summary

- **Jest Suites:** 9 passed / 9 total (108 tests passed)
- **Live Vercel Staging Verification:**
  - `[1/6]` Landing Page Availability — **PASS (HTTP 200)**
  - `[2/6]` Public AI Landing Chat — **PASS (HTTP 200, 2426ms)**
  - `[3/6]` SOP Chat Auth Gate — **PASS (HTTP 401)**
  - `[4/6]` Follow-Up Auth Gate — **PASS (HTTP 401)**
  - `[5/6]` Staging Signup — **PASS (HTTP 200)**
  - `[6/6]` Brevo OTP Email Dispatch — **PASS (HTTP 200, cookie set)**
  - `[Security]` Tamper & Mismatch OTP Rejection — **PASS (HTTP 400)**
