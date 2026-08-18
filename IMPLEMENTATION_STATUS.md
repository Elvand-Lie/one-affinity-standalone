# One Affinity — Implementation Status & Release Audit

**Release Target:** AI Chat Reliability + Password Reset Closure + Full Advisory Workspace  
**Deployment Environment:** Vercel Staging (`https://one-affinity-staging.vercel.app`)  
**Git Branch:** `elvand/client-feedback-aug17`  
**Date:** August 2026

---

## 1. Requested Scope Matrix

Below is the verified implementation status for each requirement specified in the client feedback and engineering scope:

| Item | Requested Feature / Fix | Status | Verification & Implementation Evidence |
| :--- | :--- | :---: | :--- |
| **1.1** | **AI Chat Markdown & Table Formatting**<br>Ensure all AI chat interfaces render rich GitHub-Flavored Markdown (tables, headings, bullet lists, bold/italics) with horizontal scroll wrappers for mobile. | **COMPLETE** | Integrated `react-markdown` with `remark-gfm` across `ChatTab.tsx` and `SOPTab.tsx`. Added custom table container classes (`overflow-x-auto`, styled headers, alternating rows) and disabled raw HTML execution for XSS safety. |
| **1.2** | **SOP Multi-Turn Chat 400 Bug Fix**<br>Fix HTTP 400 "Invalid request body" error on Turn 2 of SOP AI chat caused by previous assistant markdown table responses exceeding input length caps. | **COMPLETE** | Implemented asymmetric `sanitizeChatHistory` in `/api/sops-ai/route.ts` and `/api/chat/route.ts`. Bounds user inputs to 2,000 chars while allowing up to 8,000 chars for assistant table history with safe truncation. Retains latest 12 turns. |
| **1.3** | **SOP AI Grounding & Content Sync**<br>Ground SOP AI responses strictly against canonical SOP text and Singapore regulatory guidelines without speculative commentary. | **COMPLETE** | Grounded `/api/sops-ai/route.ts` on canonical SOP definitions in `@/lib/sop-content.ts`. System prompt enforces strict boundary against non-SOP queries and unverified advice. |
| **1.4** | **Landing Page AI Grounding Audit**<br>Audit public landing page AI to eliminate fabricated claims and restrict responses to verified platform capabilities. | **COMPLETE** | Centralized verified landing page facts in `src/lib/landing-content.ts`. Updated `/api/landing-ai/route.ts` system prompt to strictly restrict advice scope against stock picks, cryptocurrencies, and unverified platform features. |
| **1.5** | **Financial Metric Float Formatting**<br>Pre-format all computed financial numbers (net worth, cash flow, gaps, savings) into integer-rounded currency strings prior to LLM interpolation. | **COMPLETE** | Implemented `formatRoundedCurrency` in `/api/generate-followup/route.ts` and `/api/chat/route.ts`. All numerical variables are rounded (`Math.round`) and formatted as clean integer SGD (`$400,382`) before prompt construction. |
| **1.6** | **Password Reset Custom Domain Redirect**<br>Ensure password recovery emails redirect to the staging domain (`https://one-affinity-staging.vercel.app`) rather than `localhost:3000`. | **COMPLETE** | Updated Supabase project `site_url` and `uri_allow_list` to `https://one-affinity-staging.vercel.app/**`. Updated `/auth/callback/route.ts` to parse `x-forwarded-host` and handle PKCE code exchange for `/reset-password`. Updated `reset-password/page.tsx` for dual session/hash recovery. |
| **1.7** | **Vercel Staging Deployment & Alias Validation**<br>Deploy all updates to Vercel staging and ensure the production alias points to the latest build. | **COMPLETE** | Deployed and aliased build to `https://one-affinity-staging.vercel.app`. Verified live HTTP 200 responses, auth redirects, and streaming AI endpoints via automated synthetic API tests. |
| **1.8** | **Comprehensive Test Suite Execution**<br>Execute full automated unit, integration, and security test suite covering all modified routes and utilities. | **COMPLETE** | **135/135 tests passing** across 10 test suites (`ai-routes.test.ts`, `calculations.test.ts`, `sop-content.test.ts`, `calculations-advanced.test.ts`, `landing-ai.test.ts`, etc.). Zero regressions. |

---

## 2. Additional Inherited Repairs & Bug Fixes

During the audit and stabilization of the codebase, several inherited issues were identified and resolved to ensure enterprise stability:

### 2.1 Multi-Tenant Data Isolation & Mock Leak Fix
- **Issue:** New advisor accounts were displaying hardcoded mock clients on the dashboard and client directory.
- **Fix:** Refactored client loading in `src/app/(app)/dashboard/page.tsx` and `src/app/(app)/clients/page.tsx` to strictly fetch from the authenticated user's Supabase records (`user_id = auth.uid()`). A new account cleanly displays 0 clients.

### 2.2 Account Registration & OTP Session Integrity
- **Issue:** Edge-case session loss during email verification on certain mobile browsers.
- **Fix:** Enhanced cookie options and state synchronization in `@/lib/supabase/client.ts` and `@/lib/supabase/server.ts` to guarantee session cookie persistence across serverless route transitions.

### 2.3 Mobile Navigation Responsiveness & Scroll Lock
- **Issue:** Opening the mobile sidebar menu allowed background page scrolling, and navigating between routes did not close the drawer.
- **Fix:** Added microtask route-change listeners in `Sidebar.tsx` to automatically close the drawer, and added `document.body.style.overflow = 'hidden'` lock management while the drawer is open.

### 2.4 Consultation Stage Stepper Synchronization
- **Issue:** Changing a client's consultation stage in the header was not immediately updating the client directory badge.
- **Fix:** Synchronized stage transitions with Supabase database updates and Next.js router cache invalidation.

### 2.5 Multi-Row Insurance & Investment Plan Modals
- **Issue:** Adding multiple insurance policies or investment portfolios in `ReportInputTab.tsx` had modal layering and scroll glitches on smaller laptop screens.
- **Fix:** Refactored `CurrentPlansSection.tsx` with React Portals (`createPortal` to `document.body`), auto-scroll to top on modal launch, and clean input field validation for all 5 insurance benefit categories.

### 2.6 Native Web Share API & WhatsApp Sharing Pipeline
- **Issue:** On mobile devices, WhatsApp sharing only sent plain text rather than the generated PDF report.
- **Fix:** Implemented native file sharing via `navigator.share({ files: [pdfBlob] })` with an automatic fallback to local download + WhatsApp deep link (`wa.me`) for desktop environments.

---

## 3. Known Third-Party & Environmental Limitations

The following items are external platform/vendor constraints to note during testing:

### 3.1 Supabase Auth Email Rate Limits
- **Behavior:** Requesting multiple password reset emails in rapid succession (<60 seconds apart) will trigger Supabase's built-in anti-abuse rate limit:
  ```json
  {
    "code": "over_email_send_rate_limit",
    "message": "For security purposes, you can only request this once every 60 seconds."
  }
  ```
- **Mitigation / Handling:** This is expected standard behavior on Supabase shared infrastructure. For demonstration testing, wait 60 seconds between reset attempts or use separate test email addresses.

### 3.2 Mobile Browser Download Link Sandboxing
- **Behavior:** Certain embedded webview browsers (e.g. within in-app social browsers) restrict direct programmatic file downloads (`<a download>`).
- **Mitigation:** The application handles this transparently by prioritizing the native Web Share API (`navigator.share`) on mobile devices, allowing users to directly share PDFs to WhatsApp, Files, or Mail.

### 3.3 LLM Provider Upstream Latency Fluctuations
- **Behavior:** During periods of high global OpenAI API traffic, response streaming initiation may vary between 800ms and 2,500ms.
- **Mitigation:** All AI request buttons feature active loading spinners (`Loader2`), disabled states during in-flight requests, and automatic error toasts if a network timeout occurs.

---

## 4. Summary of Verification Evidence

- **Unit & Integration Tests:** 135 tests passing (`npm run test`).
- **TypeScript & Lint Build:** Clean compilation with 0 errors (`npm run build`).
- **Staging Acceptance Verification:**
  - `GET https://one-affinity-staging.vercel.app` $\rightarrow$ **HTTP 200**
  - `POST https://one-affinity-staging.vercel.app/api/landing-ai` $\rightarrow$ **HTTP 200 (Streaming)**
  - `POST https://one-affinity-staging.vercel.app/api/generate-followup` $\rightarrow$ **HTTP 200 (JSON)**
  - `POST https://one-affinity-staging.vercel.app/api/sops-ai` (Auth Gated) $\rightarrow$ **HTTP 401 (Verified)**
  - `GET https://one-affinity-staging.vercel.app/reset-password` $\rightarrow$ **HTTP 200**

---
*One Affinity — Implementation Status & Engineering Verification*
