# One Affinity — Client Demonstration & Testing Guide

**Document Purpose:** Executive testing and presentation guide for client meetings (Josh & One Affinity leadership team).  
**Staging Application URL:** [https://one-affinity-staging.vercel.app](https://one-affinity-staging.vercel.app)  
**Git Branch:** `elvand/client-feedback-aug17`  
**Date:** August 2026

---

## 1. Executive Summary & Staging Highlights

The **One Affinity Advisory Platform** has undergone comprehensive modernization, testing, and deployment verification on Vercel staging. This release delivers:

1. **Deterministic Financial Analysis & Presentation:**
   - Real-time calculations of Net Worth, Cash Flow, Retirement Corpus deficits (actuarial Present Value of Annuity), CPF Retirement Readiness (BRS/FRS/ERS), and 5-pillar Protection Needs.
   - Live interactive visual reporting (SVG surplus/expense donut chart, proportional asset allocation bars, ROI scenario comparisons).
2. **Instant Client Deliverables & Multi-Channel Sharing:**
   - Instant client-side PDF export with vector graphics and tabular breakdowns.
   - One-tap WhatsApp summary sharing and native mobile PDF file transfer (`navigator.share`).
   - 3-tone AI-generated follow-up message creator (Friendly Check-In, Action-Oriented, Value Reminder) with zero PII leakage.
3. **Robust AI Chat Reliability & Grounding:**
   - Seamless multi-turn conversation support with GitHub-Flavored Markdown (responsive tables, formatted lists, bold/italics).
   - Strict factual grounding against client financial data and official Singapore advisory frameworks.
   - Multi-turn bounded sanitization preventing HTTP 400 errors.
4. **Enterprise Account Lifecycle & Security:**
   - Complete authentication flow (Email/Password registration, confirmation, login, password recovery with custom domain redirects, sign out).
   - Strict Row-Level Security (RLS) ensuring 100% data isolation between advisor accounts.

---

## 2. Staging Access & Demo Credentials

| Parameter | Value |
| :--- | :--- |
| **Staging Web App** | [https://one-affinity-staging.vercel.app](https://one-affinity-staging.vercel.app) |
| **Sign In Page** | [https://one-affinity-staging.vercel.app/login](https://one-affinity-staging.vercel.app/login) |
| **Public Landing Page** | [https://one-affinity-staging.vercel.app](https://one-affinity-staging.vercel.app) |
| **Recommended Test Browser** | Chrome, Safari, Edge, or Firefox (Desktop or Mobile) |
| **New Account Creation** | Self-service registration available on `/register` |

> **Note on Account Data Isolation:** Each advisor account operates with independent database isolation. When creating a fresh account, you start with a clean workspace to verify real onboarding flows.

---

## 3. Recommended 5-Step Meeting Click-Through Demo Flow

Follow this structured 15-minute walkthrough during client presentations to showcase the platform's core capabilities:

```
[Step 1: Dashboard] ──> [Step 2: Client Intake] ──> [Step 3: Financial Presentation] ──> [Step 4: AI & WhatsApp] ──> [Step 5: Tools & Profile]
```

---

### Step 1: Advisor Dashboard Overview (2 Minutes)
1. Navigate to `https://one-affinity-staging.vercel.app/login` and sign in.
2. Observe the **Dashboard (`/dashboard`)**:
   - **KPI Metric Cards:** Total Clients, Active Consultations, Completed Reviews, Total Projected Assets.
   - **Quick Actions:** Instant shortcuts to New Client onboarding, SOPs, Calculators, and WhatsApp Templates.
   - **Recent Clients Table:** Live list of active consultations with visual stage badges (`Fact-Finding`, `Analysis`, `Presentation`, `Implemented`, `Review`).

---

### Step 2: Client Intake & Fact-Finding (3 Minutes)
1. Click **New Client** in the sidebar or dashboard (`/clients/new`).
2. Enter sample client details:
   - **Name:** `Sarah Tan`
   - **Date of Birth:** `1990-06-15` (Age: 36)
   - **Phone:** `+65 9123 4567`
   - **Occupation:** `Marketing Director`
   - **Marital Status:** `Married` | **Dependants:** `1`
   - **Focus Tags:** Select `Retirement` and `Protection`.
3. Click **Create Client**. You are automatically transitioned into the **Consultation Workspace (`/clients/[id]`)**.
4. In **Tab 2 (Report Input)**:
   - **Cash Flow:** Input Monthly Employment Income (`$10,000/mth`) and Monthly Expenses (`Food: $1,500/mth`, `Transport: $600/mth`, `Shopping: $800/mth`, `Personal: $1,000/mth`).
   - **Net Worth:** Input Savings (`$120,000`), CPF OA (`$150,000`), CPF SA (`$80,000`), Mortgage Loan (`$450,000`).
   - **Retirement Planning:** Target Retirement Age: `60`, Desired Monthly Income: `SGD 5,000/mth`, Duration: `25 years`, ROI Assumption: `4.0% (Moderate)`.
   - **Protection Needs:** Annual Income: `$120,000`, Years to Replace: `5 years`, Inflation: `3.0%`, ISP: `YES`, PA: `YES`.
   - **Current Plans:** Click **Add Plan** under *Current Insurance* to record an existing Term policy (Death SA: `$300,000`, CI SA: `$150,000`, Premium: `$1,800/yr`).
5. Click **Next: View Report** at the bottom of the page.

---

### Step 3: Interactive Financial Report & Gap Analysis (4 Minutes)
Navigate to **Tab 3 (Report)** in the workspace:
1. **Net Worth Sub-Tab:**
   - Review the total balance sheet and proportional asset allocation bars.
2. **Cash Flow Sub-Tab:**
   - Observe the **Animated Donut Chart** illustrating the exact breakdown of **Expenses % vs Surplus %**.
   - Note the monthly investable surplus available for retirement funding.
3. **Retirement Sub-Tab (Client Favorite):**
   - Review the **Retirement Gap Shortfall Banner**.
   - Inspect the actuarial Present Value of Annuity corpus calculations.
   - Check the **CPF Retirement Readiness Progress Bar** tracking progress toward the Full Retirement Sum (FRS: `$213,000`).
   - Compare the **Recommended Monthly Savings** across Conservative ($0.05\%$), Moderate ($4.0\%$), and Aggressive ($8.0\%$) ROI scenarios.
4. **Protection Sub-Tab:**
   - Inspect the 5-pillar table (Death, TPD, Critical Illness, Personal Accident, Disability Income) showing gross requirements minus existing coverage to yield the exact net shortfall.
5. **Prioritized 5-Step Action Plan:**
   - Highlight the tailored recommendations spanning cash flow optimization, debt reduction, monthly retirement contributions, term insurance, and review scheduling.

---

### Step 4: Multi-Channel Sharing & Grounded AI Follow-Ups (3 Minutes)
1. **Export PDF:** Click **Export PDF** to generate an instant, publication-quality client report document.
2. **WhatsApp Direct Share:** Click **Share via WhatsApp** to test the pre-formatted summary text link and native attachment flow.
3. **AI Follow-Up Messages:**
   - Scroll to the bottom of Tab 3 and click **Generate**.
   - Review the 3 generated messages tailored to Sarah Tan's financial gaps:
     - *Option 1 (Friendly Check-In)*
     - *Option 2 (Action-Oriented)*
     - *Option 3 (Value Reminder)*
   - Tap **Send via WhatsApp** on any card to launch the direct messaging dialog.
4. **AI Consultation Assistant (Tab 4):**
   - Click **Tab 4 (AI Assistant)**.
   - Click the prompt chip: `📊 Retirement Gap Analysis`.
   - Observe the rich Markdown table formatting comparing retirement assets, inflation-adjusted needs, and savings recommendations.

---

### Step 5: Advisory Tools & MAS Regulatory Profile (3 Minutes)
1. **WhatsApp Templates (`/whatsapp-templates`):** Show the 6 business communication categories with dynamic variable substitution and one-click copy.
2. **Standard Operating Procedures (`/sops`):** Demonstrate the 4 interactive compliance checklists and embedded SOP AI assistant.
3. **Calculators (`/calculators`):** Showcase the CPF Retirement Sum and Compound Growth calculators.
4. **Advisor Profile (`/profile`):** Review the 8 MAS regulatory tabs (Personal, Bank Account, Spouse/Next of Kin, Education, Fit & Proper Criteria, Recruitment Checklist, BDM Assessment, Issued Assets).

---

## 4. Suggested Verification Test Prompts for AI Features

Use these pre-tested prompts to demonstrate the AI layer's accuracy and speed:

### In Consultation Chat (Tab 4):
* "Provide a structured markdown comparison of my client's retirement corpus needed versus their current investable assets."
* "What is the recommended monthly savings amount at 4% ROI, and how should we allocate it between CPF top-ups and regular savings?"
* "Draft a 3-bullet action plan for our next review meeting."

### In SOP Assistant (`/sops`):
* "What are the required compliance documents for onboarding a new retail advisory client in Singapore?"
* "Explain the difference between BRS, FRS, and ERS under the CPF retirement scheme."

### In Public Landing Page Assistant (`/`):
* "What advisory features does One Affinity provide for retirement planning?"
* "How does the platform ensure client data privacy and MAS compliance?"

---

## 5. Frequently Asked Questions for Client Stakeholders

**Q1: How does One Affinity prevent AI hallucinations in financial advice?**  
*A:* The platform computes all financial metrics (net worth, cash flow surplus, retirement gap, protection shortfall) deterministically using mathematical and actuarial formulas in the frontend/backend before feeding rounded integer values into LLM prompts. The AI is strictly constrained to interpreting verified figures.

**Q2: Can advisors download and print reports for physical meetings?**  
*A:* Yes. The built-in PDF engine generates vector-rendered, multi-page client reports directly in the client's browser with zero server latency.

**Q3: How is client confidentiality protected across different agency teams?**  
*A:* The database utilizes PostgreSQL Row-Level Security (RLS) bound to authenticated user sessions (`auth.uid()`). Advisors can only view and manage clients they have created.

---
*One Affinity — Client Testing & Presentation Guide*
