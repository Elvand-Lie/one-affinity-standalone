# One Affinity Advisory Platform — Comprehensive User & Technical Guide

**Version:** 2.0 (August 2026 Release)  
**Platform URL:** [https://one-affinity-staging.vercel.app](https://one-affinity-staging.vercel.app)  
**Environment:** Next.js 16 (App Router) + Supabase (Auth, Postgres DB, Row-Level Security) + Tailwind CSS + OpenAI GPT-4o-mini / Vercel AI SDK

---

## Table of Contents

1. [Executive Overview & Platform Purpose](#1-executive-overview--platform-purpose)
2. [Architecture & Technology Stack](#2-architecture--technology-stack)
3. [Complete Application Route Hierarchy](#3-complete-application-route-hierarchy)
4. [Authentication & Access Management](#4-authentication--access-management)
   - 4.1 [Sign In](#41-sign-in)
   - 4.2 [Sign Up & Email Confirmation](#42-sign-up--email-confirmation)
   - 4.3 [Password Reset & Recovery Flow](#43-password-reset--recovery-flow)
   - 4.4 [Sign Out & Session Invalidation](#44-sign-out--session-invalidation)
5. [Navigation Shell & Global Interface](#5-navigation-shell--global-interface)
   - 5.1 [Desktop Collapsible Sidebar](#51-desktop-collapsible-sidebar)
   - 5.2 [Mobile Drawer Navigation](#52-mobile-drawer-navigation)
   - 5.3 [Advisor Identity Display](#53-advisor-identity-display)
6. [Dashboard (`/dashboard`)](#6-dashboard-dashboard)
   - 6.1 [Key Performance Indicator (KPI) Metric Cards](#61-key-performance-indicator-kpi-metric-cards)
   - 6.2 [Quick Action Buttons](#62-quick-action-buttons)
   - 6.3 [Recent Clients Table & Stage Indicators](#63-recent-clients-table--stage-indicators)
7. [Client Management (`/clients` & `/clients/new`)](#7-client-management-clients--clientsnew)
   - 7.1 [Client Directory & Live Filtering](#71-client-directory--live-filtering)
   - 7.2 [New Client Onboarding Flow](#72-new-client-onboarding-flow)
8. [Client Consultation Workspace (`/clients/[id]`)](#8-client-consultation-workspace-clientsid)
   - 8.1 [Consultation Header & Stage Controls](#81-consultation-header--stage-controls)
   - 8.2 [Tab 1: Fact-Find (`FactFindTab.tsx`)](#82-tab-1-fact-find-factfindtabtsx)
   - 8.3 [Tab 2: Report Input & Data Intake (`ReportInputTab.tsx`)](#83-tab-2-report-input--data-intake-reportinputtabtsx)
     - 8.3.1 [Basic vs Detailed Input Modes](#831-basic-vs-detailed-input-modes)
     - 8.3.2 [Cash Flow Intake (Monthly Input, Annual Storage)](#832-cash-flow-intake-monthly-input-annual-storage)
     - 8.3.3 [Net Worth Intake (Assets & Liabilities)](#833-net-worth-intake-assets--liabilities)
     - 8.3.4 [Retirement Planning Intake & ROI Assumptions](#834-retirement-planning-intake--roi-assumptions)
     - 8.3.5 [Protection Needs Intake & Plan Existence Check](#835-protection-needs-intake--plan-existence-check)
     - 8.3.6 [Derived Sum Assured Formulas](#836-derived-sum-assured-formulas)
     - 8.3.7 [Current Plans Section: Insurance & Investments (`CurrentPlansSection.tsx`)](#837-current-plans-section-insurance--investments-currentplanssectiontsx)
     - 8.3.8 [Consultant Notes](#838-consultant-notes)
   - 8.4 [Tab 3: Report & Presentation (`ReportTab.tsx`)](#84-tab-3-report--presentation-reporttabtsx)
     - 8.4.1 [Sub-Tab Navigation](#841-sub-tab-navigation)
     - 8.4.2 [Net Worth View](#842-net-worth-view)
     - 8.4.3 [Cash Flow View & Animated Donut Chart](#843-cash-flow-view--animated-donut-chart)
     - 8.4.4 [Retirement Gap View & Present Value of Annuity Formula](#844-retirement-gap-view--present-value-of-annuity-formula)
     - 8.4.5 [CPF Retirement Readiness (BRS / FRS / ERS)](#845-cpf-retirement-readiness-brs--frs--ers)
     - 8.4.6 [Recommended Monthly Savings Scenarios (0.05%, 4%, 8% ROI)](#846-recommended-monthly-savings-scenarios-005-4-8-roi)
     - 8.4.7 [Protection Gap Breakdown View](#847-protection-gap-breakdown-view)
     - 8.4.8 [5-Step Prioritized Recommendations & Action Plan](#848-5-step-prioritized-recommendations--action-plan)
     - 8.4.9 [WhatsApp Sharing & Native Web Share API Integration](#849-whatsapp-sharing--native-web-share-api-integration)
     - 8.4.10 [Client-Side PDF Generation (`generatePDFReport`)](#8410-client-side-pdf-generation-generatepdfreport)
     - 8.4.11 [3-Tone AI Follow-Up Generator (`generate-followup`)](#8411-3-tone-ai-follow-up-generator-generate-followup)
   - 8.5 [Tab 4: AI Advisor Assistant (`ChatTab.tsx`)](#85-tab-4-ai-advisor-assistant-chattabtsx)
     - 8.5.1 [Quick Prompt Chips](#851-quick-prompt-chips)
     - 8.5.2 [Deterministic Financial Grounding](#852-deterministic-financial-grounding)
     - 8.5.3 [GitHub-Flavored Markdown & Table Rendering](#853-github-flavored-markdown--table-rendering)
     - 8.5.4 [Multi-Turn Bounded Sanitization](#854-multi-turn-bounded-sanitization)
   - 8.6 [Tab 5: Document Repository (`DocumentsTab.tsx`)](#86-tab-5-document-repository-documentstabtsx)
   - 8.7 [Tab 6: Consultation Timeline (`TimelineTab.tsx`)](#87-tab-6-consultation-timeline-timelinetabtsx)
9. [Standalone Advisory Tools](#9-standalone-advisory-tools)
   - 9.1 [WhatsApp Templates (`/whatsapp-templates`)](#91-whatsapp-templates-whatsapp-templates)
   - 9.2 [Standard Operating Procedures (`/sops`)](#92-standard-operating-procedures-sops)
   - 9.3 [Financial Calculators (`/calculators`)](#93-financial-calculators-calculators)
   - 9.4 [Partner Directory (`/directory`)](#94-partner-directory-directory)
10. [Advisor Profile & Compliance (`/profile`)](#10-advisor-profile--compliance-profile)
11. [Public Landing Page & Floating Assistant (`/`)](#11-public-landing-page--floating-assistant-)
12. [Security, Privacy, and MAS Regulatory Boundaries](#12-security-privacy-and-mas-regulatory-boundaries)

---

## 1. Executive Overview & Platform Purpose

**One Affinity** is an enterprise financial advisory platform engineered specifically for Singapore-based financial representatives and agencies. The application streamlines the end-to-end advisory lifecycle:
1. **Intake & Fact-Finding:** Standardized collection of demographic, cash flow, asset, liability, and existing coverage data.
2. **Deterministic Financial Analysis:** Real-time computation of net worth, cash flow surplus/deficit, retirement corpus deficits (using actuarial Present Value of Annuity equations), CPF retirement benchmarks (BRS, FRS, ERS), and multi-pillar insurance protection gaps.
3. **Client Presentation & Deliverables:** Interactive client presentation mode, instantaneous vector-rendered PDF generation, and one-tap WhatsApp integration.
4. **Grounded AI Advisory Tools:** Context-aware AI assistants embedded into consultations, landing pages, and compliance SOPs that strictly use verified client data and avoid speculative stock/cryptocurrency advice.

---

## 2. Architecture & Technology Stack

| Layer | Technologies / Libraries | Functionality |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js 16 (App Router), React 19, TypeScript | Server Components, Client State Management, Microtask Transitions |
| **Styling & UI** | Tailwind CSS, Lucide Icons | Responsive layout, custom color tokens (`primary`, `surface`, `emerald`, `amber`, `red`) |
| **Database & Auth** | Supabase (PostgreSQL, GoTrue Auth, RLS) | User registration, password resets, isolated advisor profiles, client CRUD |
| **AI Layer** | OpenAI GPT-4o-mini via `@ai-sdk/openai` & Vercel AI SDK | Streaming chat, SOP guidance, 3-tone follow-up message generation |
| **PDF Generation** | `jspdf` + `jspdf-autotable` | Client-side vector rendering of financial reports and consultation summaries |
| **Markdown Rendering** | `react-markdown` + `remark-gfm` | Safe rendering of markdown tables, lists, and code blocks in AI chat |
| **Deployment** | Vercel Serverless Functions | Edge-distributed Next.js hosting with custom domain routing |

---

## 3. Complete Application Route Hierarchy

```
one-affinity/
├── src/app/
│   ├── layout.tsx                     # Global Root Layout (Fonts, Metadata, Viewport)
│   ├── page.tsx                       # Public Landing Page & Grounded AI Floating Widget
│   ├── login/page.tsx                 # Authentication Sign-In Page
│   ├── register/page.tsx              # Account Sign-Up Page
│   ├── reset-password/page.tsx         # Password Update & Recovery Form
│   ├── auth/callback/route.ts         # Supabase Auth PKCE Exchange Callback
│   │
│   ├── (app)/                         # Authenticated Application Shell (Sidebar + Main)
│   │   ├── layout.tsx                 # Authenticated Shell Layout (State, Desktop/Mobile Nav)
│   │   ├── dashboard/page.tsx         # Advisor Dashboard (KPIs, Quick Actions, Client Table)
│   │   ├── clients/
│   │   │   ├── page.tsx               # Client Directory (Search, Filter, List)
│   │   │   ├── new/page.tsx           # New Client Onboarding Form
│   │   │   └── [id]/page.tsx          # 6-Tab Consultation Workspace
│   │   ├── profile/page.tsx           # 8-Tab MAS Regulatory Advisor Profile
│   │   ├── whatsapp-templates/page.tsx# 6-Category Advisory WhatsApp Script Generator
│   │   ├── sops/page.tsx              # Standard Operating Procedures & AI Assistant
│   │   ├── calculators/page.tsx       # CPF, Compound Interest, Mortgage Calculators
│   │   └── directory/page.tsx         # Insurer & Partner Directory
│   │
│   └── api/                           # Backend Serverless API Routes
│       ├── chat/route.ts              # Consultation AI Chat (Grounded Financial Context)
│       ├── sops-ai/route.ts           # SOP Guidance AI Chat (Multi-Turn Bounded)
│       ├── landing-ai/route.ts        # Landing Page Public AI Assistant
│       └── generate-followup/route.ts # 3-Tone WhatsApp Follow-Up Message Generator
```

---

## 4. Authentication & Access Management

### 4.1 Sign In
- **Route:** `/login`
- **Fields:** Email Address, Password.
- **Controls:**
  - `Sign In` button (triggers `supabase.auth.signInWithPassword`).
  - `Remember Me` checkbox.
  - `Forgot Password?` link (opens modal for password reset email).
  - `Create an Account` link (redirects to `/register`).
- **Security:** Upon successful authentication, user session cookies are established via `@supabase/ssr` and user is routed to `/dashboard`.

### 4.2 Sign Up & Email Confirmation
- **Route:** `/register`
- **Fields:** Full Name, Email Address, Password, Confirm Password.
- **Behavior:**
  - Enforces minimum 6-character password length.
  - Creates user record with `full_name` metadata.
  - Supabase sends an email confirmation link containing a PKCE authorization code.
  - Upon clicking the link in the email, the user is redirected to `/auth/callback` which exchanges the code for a session and forwards them into `/dashboard`.

### 4.3 Password Reset & Recovery Flow
- **Request Route:** `/login` (via "Forgot Password?" dialog).
- **Execution Route:** `/reset-password`
- **How It Works:**
  1. The user inputs their registered email into the reset dialog.
  2. Supabase generates a recovery email pointing to `https://one-affinity-staging.vercel.app/auth/callback?next=/reset-password`.
  3. The `/auth/callback` route validates the code, extracts proxy host headers (`x-forwarded-host`), and performs a safe internal redirect to `/reset-password`.
  4. The `/reset-password` page checks both `supabase.auth.getSession()` and the `onAuthStateChange('PASSWORD_RECOVERY')` event.
  5. The user enters a new password (min 6 characters) and confirms it.
  6. On submission, `supabase.auth.updateUser({ password })` executes and routes the user to `/dashboard`.

### 4.4 Sign Out & Session Invalidation
- **Trigger:** Accessible at the bottom of the desktop and mobile sidebars.
- **Action:** Calls `supabase.auth.signOut()`, purges active browser cookies, and redirects to `/login`.

---

## 5. Navigation Shell & Global Interface

The application layout (`src/app/(app)/layout.tsx`) wraps all authenticated pages in a unified, responsive navigation structure.

### 5.1 Desktop Collapsible Sidebar
- Located on the left side of desktop viewports (`≥1024px`).
- **Full Width:** `256px` (`w-64`). Displays branding logo, user initials, full navigation labels, and category headers.
- **Collapsed Width:** `72px` (`w-[72px]`). Displays icon-only controls.
- **Toggle:** Circular chevron button centered on the sidebar border.
- **Main Nav Items:**
  - `Dashboard` (`/dashboard`)
  - `Clients` (`/clients`)
  - `New Client` (`/clients/new`)
  - `My Profile` (`/profile`)
- **Tools Nav Items:**
  - `WhatsApp Templates` (`/whatsapp-templates`)
  - `SOPs` (`/sops`)
  - `Calculators` (`/calculators`)
  - `Directory` (`/directory`)

### 5.2 Mobile Drawer Navigation
- Viewports `<1024px` display a fixed hamburger menu icon in the upper-left corner (`fixed top-4 left-4 z-50`).
- Tapping opens a `288px` (`w-72`) slide-out drawer with a backdrop overlay.
- Automatically locks background scrolling (`document.body.style.overflow = 'hidden'`) and auto-closes on route change via microtask queues.

### 5.3 Advisor Identity Display
- Fetches active session user details via `supabase.auth.getUser()`.
- Derives display name prioritizing:
  1. `user_metadata.full_name`
  2. `user_metadata.name`
  3. `user_metadata.display_name`
  4. Formatted email local-part (e.g. `leekenji_88@example.com` $\rightarrow$ `Leekenji 88`).
- Renders dual-letter avatar badge (e.g. `LK`).

---

## 6. Dashboard (`/dashboard`)

The dashboard is the central cockpit for an advisor's daily workflow.

### 6.1 Key Performance Indicator (KPI) Metric Cards
1. **Total Clients:** Count of unique client records owned by the active advisor account.
2. **Active Consultations:** Count of clients currently in the `Fact-Finding`, `Analysis`, or `Presentation` stages.
3. **Completed Reviews:** Count of clients marked as `Implemented` or `Review`.
4. **Total Projected Assets:** Aggregated sum of all recorded client assets across the advisor's client portfolio.

### 6.2 Quick Action Buttons
- **New Client:** Direct jump to `/clients/new`.
- **Fact-Find Guide:** Direct jump to `/sops`.
- **Calculators:** Direct jump to `/calculators`.
- **Templates:** Direct jump to `/whatsapp-templates`.

### 6.3 Recent Clients Table & Stage Indicators
- Displays the 5 most recently updated client records.
- **Columns:** Client Name, Email/Phone, Stage Badge, Last Updated Date, Action Button (`Open Workspace`).
- **Stage Badges:**
  - `Fact-Finding` (Amber badge)
  - `Analysis` (Blue badge)
  - `Presentation` (Purple badge)
  - `Implemented` (Emerald badge)
  - `Review` (Indigo badge)

---

## 7. Client Management (`/clients` & `/clients/new`)

### 7.1 Client Directory & Live Filtering
- **Route:** `/clients`
- **Search Bar:** Real-time search by Client Name, Email, Phone Number, or Occupation.
- **Stage Filter Pills:** Filter by `All`, `Fact-Finding`, `Analysis`, `Presentation`, `Implemented`, `Review`.
- **Client Cards / Table:** Renders client demographic cards with quick stats (Net Worth, Protection Gap, Retirement Target) and direct navigation into `/clients/[id]`.

### 7.2 New Client Onboarding Flow
- **Route:** `/clients/new`
- **Input Fields:**
  - Full Name (Required)
  - Date of Birth (Required — used for actuarial age calculations)
  - Mobile Number (Required — formatted for WhatsApp integration)
  - Email Address
  - Occupation
  - Marital Status (`Single`, `Married`, `Divorced`, `Widowed`)
  - Dependants Count (`0` to `10`)
  - Initial Advisory Focus Tags (`Retirement`, `Protection`, `Wealth Accumulation`, `Tax / SRS`, `CPF Optimization`)
- **Initialization:** Submitting creates a record in Supabase and initializes default empty data structures for the 6 consultation tabs.

---

## 8. Client Consultation Workspace (`/clients/[id]`)

The core workspace for client consultations is structured into 6 dedicated tabs:

```
Consultation Workspace (/clients/[id])
├── Header (Client Name, Age, Stage Stepper, Quick Save)
├── Tab 1: Fact-Find (Demographics, Goals, Dependants)
├── Tab 2: Report Input (Cash Flow, Net Worth, Retirement, Protection, Current Plans)
├── Tab 3: Report & Presentation (Visual Charts, Gap Analysis, PDF, WhatsApp Share, AI Follow-ups)
├── Tab 4: AI Advisor Assistant (Grounded Chatbot, Quick Prompts, Markdown Tables)
├── Tab 5: Documents (Policy PDFs, Identification, Statements)
└── Tab 6: Timeline (Consultation History & Milestones)
```

---

### 8.1 Consultation Header & Stage Controls
- Displays client name, calculated age, phone number, and occupation.
- **Stage Selector:** Step indicator allowing the advisor to transition the consultation through:
  $$\text{Fact-Finding} \longrightarrow \text{Analysis} \longrightarrow \text{Presentation} \longrightarrow \text{Implemented} \longrightarrow \text{Review}$$
- **Save State:** Auto-synchronizes local state with Supabase database records.

---

### 8.2 Tab 1: Fact-Find (`FactFindTab.tsx`)
- **Personal Details:** Full name, NRIC/ID, date of birth, age, gender, smoking status, nationality, residential status.
- **Employment & Income:** Occupation, employer, monthly gross salary, bonus/variable income.
- **Dependants Table:** Add/remove dependants (Spouse, Children, Elderly Parents) with age, relationship, and support duration (years).
- **Financial Priorities:** Interactive tag selector for client goals (e.g. "Early Retirement at 55", "Full CI Protection", "Tertiary Education Funding").

---

### 8.3 Tab 2: Report Input & Data Intake (`ReportInputTab.tsx`)

#### 8.3.1 Basic vs Detailed Input Modes
- A toggle switch at the top of Cash Flow and Net Worth sections allows the advisor to switch between:
  - **Basic Mode:** Streamlined intake with 1 asset field (Cash/Savings), 2 liability fields (Mortgage, Others), 2 income fields (Employment, Commission), and 4 core expense fields (Food, Transport, Shopping, Personal).
  - **Detailed Mode:** Comprehensive intake across all 12 asset categories, 5 liability categories, 7 income sources, and 12 expense types.

#### 8.3.2 Cash Flow Intake (Monthly Input, Annual Storage)
- To eliminate mental arithmetic for advisors, **all cash flow numbers are entered as monthly figures (`$/mth`)** and automatically multiplied by 12 for annual backend calculation:
  $$\text{Annual Amount} = \text{Monthly Input} \times 12$$
- **Income Fields:** Employment (less CPF), Commission, Business, Investment Income, Dividends, Rental, Others.
- **Expense Fields:** Liabilities/Mortgages, Insurance Premiums, CPF Contributions, Debt Repayments, Rental, Food & Groceries, Transport/Petrol, Shopping/Discretionary, Personal Needs, Dependants Support, Income Tax, Others.
- **Per-Item Notes:** Each expense row has an optional text field for itemized advisor notes.
- **Summary Calculation:**
  $$\text{Net Annual Cash Flow} = \sum \text{Annual Income} - \sum \text{Annual Expenses}$$
  $$\text{Monthly Net Cash Flow} = \frac{\text{Net Annual Cash Flow}}{12}$$

#### 8.3.3 Net Worth Intake (Assets & Liabilities)
- **Asset Categories:** Cash/Savings, Property Valuation, CPF Ordinary Account (OA), CPF Special Account (SA), CPF Retirement Account (RA), CPF Medisave (MA), Supplementary Retirement Scheme (SRS), Business Equity, Life Insurance Cash Surrender Value, Unit Trusts, Equities/Shares, Other Investments.
- **Liability Categories:** Mortgage Outstanding, Automobile Loan, Education Loan, Credit Cards / Personal Loans, Other Liabilities.
- **Summary Calculation:**
  $$\text{Net Worth} = \sum \text{Assets} - \sum \text{Liabilities}$$

#### 8.3.4 Retirement Planning Intake & ROI Assumptions
- **Current Age:** Computed automatically from Date of Birth.
- **Target Retirement Age:** Advisor/client specified (e.g. 60).
- **Years to Retirement ($n$):** $\text{Target Age} - \text{Current Age}$.
- **Desired Monthly Retirement Income ($PMT_{\text{today}}$):** In today's purchasing power.
- **Retirement Duration ($t$):** Expected years in retirement (default 25 years, to age 85–90).
- **Expected Inflation Rate ($i$):** Annual inflation (default 3.0%).
- **ROI Rate Presets ($r$):**
  - `0.05%` — Conservative (Bank Savings / Cash)
  - `4.0%` — Moderate (CPF SA / Balanced Portfolio)
  - `8.0%` — Aggressive (Equities / Growth Portfolio)

#### 8.3.5 Protection Needs Intake & Plan Existence Check
- **Income Replacement Parameters:** Annual Income, Years to Replace (e.g. 5–10 years), Inflation Rate (%).
- **Final Expenses & Debt:** Final funeral/estate expenses, mortgage payoff balance, dependent educational funds.
- **Core Coverage Tri-State Switches:**
  - Integrated Shield Plan (ISP): `YES` / `NO` / `?` (Displays MAS guidance alert if `NO`).
  - Personal Accident (PA): `YES` / `NO` / `?`.

#### 8.3.6 Derived Sum Assured Formulas
The platform calculates 5 distinct insurance sum assured needs:

| Protection Pillar | Calculation Formula |
| :--- | :--- |
| **Death / Life Sum Assured** | $(\text{Annual Income} \times \text{Years} \times (1 + \text{Inflation})) + \text{Final Expenses} + \text{Other Expenses} - \text{Current Death Coverage}$ |
| **Total Permanent Disability (TPD)** | $(\text{Annual Income} \times \text{Years} \times (1 + \text{Inflation})) - \text{Current TPD Coverage}$ |
| **Critical Illness (CI)** | $(\text{Annual Income} \times \text{Years} \times (1 + \text{Inflation}) \times 1.05) - \text{Current CI Coverage}$ |
| **Personal Accident (PA)** | $\text{Death Sum Assured Need} - \text{Current PA Coverage}$ |
| **Disability Income (Monthly)** | $\frac{\text{Annual Income} \times (1 + \text{Inflation}) \times 1.05}{12}$ |

#### 8.3.7 Current Plans Section: Insurance & Investments (`CurrentPlansSection.tsx`)
- **Multi-Policy Insurance Tracker:** Allows adding individual policies with policy name, insurer (AIA, Great Eastern, Prudential, Singlife, etc.), policy type (Term, Whole Life, ILP, Endowment), annual premium, payment mode (Cash/CPF/SRS), and specific coverages (Death, TPD, CI, PA).
- **Multi-Plan Investment Tracker:** Allows recording individual portfolios across platforms (POEMS, Endowus, FSMOne, StashAway, IBKR) with initial invested capital, monthly regular savings plan (RSP), and current realisable value.
- **Dynamic Aggregation:** Totals from these sub-tables automatically feed into the net gap calculations.

#### 8.3.8 Consultant Notes
- Free-form observations area for qualitative client preferences, meeting follow-ups, and review timelines.

---

### 8.4 Tab 3: Report & Presentation (`ReportTab.tsx`)

#### 8.4.1 Sub-Tab Navigation
The Presentation Report provides 4 dedicated sub-tabs:
1. `Net Worth`
2. `Cash Flow`
3. `Retirement`
4. `Protection`

#### 8.4.2 Net Worth View
- Displays top-level summary cards (Total Assets, Total Liabilities, Net Worth).
- Proportional progress bars illustrating asset concentration (Liquid Cash vs Real Estate vs CPF vs Equities).
- Liability breakdown highlighting high-interest debt vs long-term mortgages.

#### 8.4.3 Cash Flow View & Animated Donut Chart
- Custom SVG donut chart rendering the proportion of **Expenses % vs Surplus %**.
- Comparative breakdown of all income sources and categorized living expenditures.
- Identifies whether the client has an investable monthly surplus or a cash deficit.

#### 8.4.4 Retirement Gap View & Present Value of Annuity Formula
The platform computes the exact retirement corpus required using actuarial annuity formulas:
1. **Future Value of Desired Monthly Income ($PMT_{\text{retirement}}$):**
   $$PMT_{\text{retirement}} = PMT_{\text{today}} \times (1 + i)^n$$
2. **Annual Adjusted Income Needed ($PMT_{\text{annual}}$):**
   $$PMT_{\text{annual}} = PMT_{\text{retirement}} \times 12$$
3. **Total Corpus Needed at Retirement ($PV_{\text{annuity}}$):**
   $$PV_{\text{corpus}} = PMT_{\text{annual}} \times \left[ \frac{1 - (1 + r)^{-t}}{r} \right]$$
4. **Retirement Shortfall / Gap:**
   $$\text{Retirement Gap} = PV_{\text{corpus}} - \text{Current Investable Assets}$$

#### 8.4.5 CPF Retirement Readiness (BRS / FRS / ERS)
- Compares the client's CPF Special and Retirement Account balances against Singapore statutory benchmarks:
  - **Basic Retirement Sum (BRS):** $\$106,500$
  - **Full Retirement Sum (FRS):** $\$213,000$
  - **Enhanced Retirement Sum (ERS):** $\$319,500$
- Renders an automated progress bar indicating the exact percentage toward achieving FRS and the dollar shortfall to the next milestone.

#### 8.4.6 Recommended Monthly Savings Scenarios (0.05%, 4%, 8% ROI)
- Using the Future Value of an Annuity formula, the platform determines the exact monthly savings required to bridge the retirement gap over $n$ years:
  $$S_{\text{monthly}} = \frac{\text{Retirement Gap}}{\sum_{k=1}^{n \times 12} (1 + r_{\text{monthly}})^k}$$
- Displays side-by-side scenario comparison cards for Conservative ($0.05\%$), Moderate ($4.0\%$), and Aggressive ($8.0\%$) portfolios.

#### 8.4.7 Protection Gap Breakdown View
- Formats the 5 protection pillars with visual color-coded shortfall badges.
- Displays a net comparison table subtracting existing insurance policies from gross actuarial requirements.

#### 8.4.8 5-Step Prioritized Recommendations & Action Plan
Automatically generates structured, prioritized advisory guidance:
1. **Priority 1 (Cash Flow):** Surplus allocation or debt restructuring.
2. **Priority 2 (Net Worth):** Balance sheet optimization and liability reduction.
3. **Priority 3 (Retirement):** Monthly investment plan setup across CPF top-ups and private portfolios.
4. **Priority 4 (Protection):** Cost-effective term life and critical illness coverage implementation.
5. **Priority 5 (Review Cadence):** Scheduling the 6-month follow-up consultation.

#### 8.4.9 WhatsApp Sharing & Native Web Share API Integration
- **Direct WhatsApp Summary:** Formats financial metrics into a pre-composed WhatsApp message link (`https://wa.me/<phone>?text=...`).
- **Native PDF Sharing:** On supported mobile devices (iOS/Android), uses `navigator.share({ files: [pdfFile] })` to share the report directly to WhatsApp. On desktop, triggers a local download and opens WhatsApp Web.

#### 8.4.10 Client-Side PDF Generation (`generatePDFReport`)
- Generates a multi-page PDF document using vector shapes, corporate branding, and data tables.
- Includes client summary, net worth balance sheet, cash flow statements, retirement projections, and advisor contact information.

#### 8.4.11 3-Tone AI Follow-Up Generator (`generate-followup`)
- Calls `/api/generate-followup` with pre-formatted rounded currency strings.
- Returns 3 distinct follow-up options:
  1. **Option 1: Friendly Check-In** (Warm, relationship-focused).
  2. **Option 2: Action-Oriented** (Clear next steps and review booking).
  3. **Option 3: Value Reminder** (Emphasizes key protection or retirement gaps).
- Each option features a one-click `Send via WhatsApp` button.

---

### 8.5 Tab 4: AI Advisor Assistant (`ChatTab.tsx`)

#### 8.5.1 Quick Prompt Chips
Provides instant one-click prompts for common consultation queries:
- `📊 Retirement Gap Analysis` — Detailed review of retirement timelines and corpus needs.
- `🛡️ Protection Gap Summary` — Breakdown of death, CI, and disability shortfalls.
- `💼 Portfolio Recommendation` — Suggestions on asset allocation and CPF top-ups.
- `✉️ Email Summary to Client` — Formats a post-meeting client email summary.
- `📋 Meeting Action Items` — Generates a checklist of next steps.

#### 8.5.2 Deterministic Financial Grounding
- The AI system prompt injects exact integer-rounded currency metrics (e.g. `Net Worth: $400,382`, `Retirement Gap: $120,000`).
- Prevents floating-point formatting anomalies (e.g. `$400381.8181818182`).
- Enforces strict regulatory boundaries: **No stock picks, crypto speculation, or unverified claims.**

#### 8.5.3 GitHub-Flavored Markdown & Table Rendering
- Employs `react-markdown` with `remark-gfm`.
- AI-generated markdown tables render with styled headers, alternating row backgrounds, and horizontal scroll wrappers (`overflow-x: auto`) for mobile readability.

#### 8.5.4 Multi-Turn Bounded Sanitization
- Enforces asymmetric length validation:
  - **User Messages:** Bounded to 2,000 characters.
  - **Assistant History:** Accommodates up to 8,000 characters (preventing HTTP 400 errors when prior assistant turns generated comprehensive tables).
- Retains the latest 12 conversation turns for contextual continuity while preventing token bloat.

---

### 8.6 Tab 5: Document Repository (`DocumentsTab.tsx`)
- Centralized storage for client files:
  - Policy summary schedules.
  - CPF statement uploads.
  - Identity verification (NRIC/Passport copies).
  - Risk profile questionnaires.

---

### 8.7 Tab 6: Consultation Timeline (`TimelineTab.tsx`)
- Chronological audit log of all client interactions.
- Records consultation date/time stamps, status transitions, report generation events, and follow-up notes.

---

## 9. Standalone Advisory Tools

Accessible from the sidebar and directly within consultation workflows:

### 9.1 WhatsApp Templates (`/whatsapp-templates`)
- **6 Business Categories:**
  1. *Appointment Booking & First Outreach*
  2. *Meeting Confirmation & Pre-Consultation Checklist*
  3. *Post-Consultation Report Delivery & Follow-Up*
  4. *Annual Review & Portfolio Check-Up*
  5. *Policy Maturity / Premium Renewal Reminder*
  6. *Client Referral Request*
- **Dynamic Merge Variables:** Automatically replaces `{{client_name}}`, `{{consultant_name}}`, `{{meeting_date}}`, and `{{review_topic}}`.
- **Action Buttons:** Copy to Clipboard and direct `wa.me` WhatsApp launch.

### 9.2 Standard Operating Procedures (`/sops`)
- **4 Compliance & Workflow SOPs:**
  1. *Client Onboarding & Regulatory Fact-Find*
  2. *Retirement Planning Advisory Process*
  3. *Comprehensive Protection & Insurance Review*
  4. *Annual Review & Portfolio Rebalancing Protocol*
- **Interactive Checklists:** Step-by-step progress checkboxes saved locally.
- **Dedicated SOP AI Assistant:** Embedded chat widget answering compliance and procedural queries based on Singapore financial advisory frameworks.

### 9.3 Financial Calculators (`/calculators`)
1. **CPF Retirement Sum Estimator:** Calculates projected CPF balances at age 55 and 65 against BRS/FRS/ERS thresholds.
2. **Compound Interest & Growth Calculator:** Models recurring contributions, interest compounding frequencies, and terminal wealth.
3. **Mortgage & Debt Service Calculator:** Computes monthly loan installments, Total Debt Servicing Ratio (TDSR), and Mortgage Servicing Ratio (MSR).
4. **Rule of 72 Estimator:** Quick doubling-time calculator based on annual rate of return.

### 9.4 Partner Directory (`/directory`)
- Complete directory of Singapore life insurers, general insurers, and investment platforms.
- Includes partner agency hotlines, underwriter support emails, portal URLs, and product category tags.

---

## 10. Advisor Profile & Compliance (`/profile`)

The profile section enables advisors to record their regulatory credentials and declarations across **8 dedicated tabs**:

1. **Personal Details:** Full name (NRIC), preferred name, personal email, mobile, FA Code, RNF Number, RNF Date, Group Agency (AWFA Tied Agency, Independent, etc.), Representative Branch (Affinity Partners), Tier, Rank, ID Type, and ID Number.
2. **Account Details:** Bank Name, Account Holder Name, Account Number, Branch Code, PayNow ID.
3. **Spouse & Next of Kin:** Spouse Name, ID, Mobile; Next of Kin Name, Relationship, Mobile.
4. **Education:** Highest Qualification, Institution, Major / Field of Study, Year of Graduation.
5. **Fit & Proper Criteria:** MAS Financial Advisers Act (FAA) compliance declarations (Bankruptcy, Criminal Offences, Civil Liabilities, Confirmation checkbox).
6. **Recruitment Checklist:** Documentation verification (Resume, NRIC copy, RNF Certificate, Education Certs, Referee verification, Interview completion).
7. **BDM Assessment:** Business Development Manager review date, assessment score, grade (A–E), and appraisal remarks.
8. **Personal Items Issued:** Tracking issued corporate assets (Laptop, Business Name Cards, Corporate Email, Office Access Card, Locker keys).

*All profile updates are persisted to the `advisor_profiles` Supabase table and update the user's session metadata.*

---

## 11. Public Landing Page & Floating Assistant (`/`)

- **Landing Page Highlights:**
  - Value proposition for modern financial advisors.
  - Interactive feature walkthrough.
  - Testimonials and trust badges.
  - Quick access to sign in or register.
- **Floating AI Assistant Widget:**
  - Powered by `/api/landing-ai`.
  - Grounded strictly on verified platform capabilities defined in `src/lib/landing-content.ts`.
  - Answers questions about platform features, calculators, security, and advisory workflows.

---

## 12. Security, Privacy, and MAS Regulatory Boundaries

1. **Tenant Account Data Isolation:**
   - Database queries strictly enforce `user_id = auth.uid()`.
   - New advisor accounts start with 0 clients; no mock or cross-tenant client data is ever leaked.
2. **Data Protection & Confidentiality:**
   - Financial figures and client identity records are encrypted in transit (TLS 1.3) and at rest.
3. **Regulatory Disclaimers & Advice Scope:**
   - All generated reports, AI chat responses, and PDF exports include statutory disclaimers noting that projections are for illustrative and educational purposes and do not constitute direct trading or market-timing advice.
4. **Input Sanitization & XSS Prevention:**
   - Markdown rendering explicitly disables raw HTML execution. All prompt inputs are strictly validated and length-bounded.

---
*One Affinity Advisory Platform — Engineering & User Documentation*
