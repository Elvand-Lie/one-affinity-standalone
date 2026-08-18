# One Affinity Advisory Platform — Canonical User Guide & Operational Manual

**Platform Staging URL:** [https://one-affinity-staging.vercel.app](https://one-affinity-staging.vercel.app)  
**Target Audience:** Josh (Project Manager), One Affinity Executive Leadership, Financial Advisors, Testing Specialists, and Stakeholders  
**Release Version:** Staging Release — August 2026  
**Document Classification:** Single Canonical Platform User Guide  

---

## 1. Executive Platform Overview

The **One Affinity Advisory Platform** is an enterprise-grade financial planning, client consultation, and regulatory compliance workspace engineered specifically for financial advisory firms operating under the **Monetary Authority of Singapore (MAS) Financial Advisers Act (FAA)** framework.

The platform unifies the end-to-end client consultation lifecycle into a structured, high-touch advisory experience:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   ONE AFFINITY ADVISORY WORKSPACE                                │
├──────────────────────────┬───────────────────────────────┬───────────────────────────────────────┤
│    CLIENT ONBOARDING     │     FINANCIAL CONSULTATION    │           ADVISORY TOOLKIT            │
│  • Self-Service Sign-Up  │  • 4-Tab Client Workspace     │  • 8 Financial Calculators            │
│  • Brevo OTP Verification│  • KYC & Risk Profiling (FNA) │  • 9 WhatsApp Message Templates       │
│  • Zero-Client-NRIC Intake│ • Multi-Pillar Balance Sheet │  • 7 MAS Regulatory SOPs + SOP AI     │
│  • Instant Client Setup  │  • Actuarial Gap Engine       │  • Document & Report Directory        │
│  • Data Isolation (RLS)  │  • PDF Export & WhatsApp Share│  • 8-Tab MAS Advisor Profile          │
└──────────────────────────┴───────────────────────────────┴───────────────────────────────────────┘
```

### Key Business & Operational Strengths
1. **Deterministic Actuarial Calculations:** Net worth, cash flow surplus, retirement shortfall (actuarial Present Value of Annuity), CPF retirement sums (BRS/FRS/ERS), and 5-pillar protection requirements are calculated mathematically before presentation.
2. **Client Data Privacy & Zero-NRIC Architecture:** Client records strictly omit government identity numbers (NRIC/FIN), capturing only necessary demographic and financial data. Regulatory identity numbers remain strictly isolated to the advisor's MAS profile.
3. **High-Reliability Multi-Provider AI Engine:** Embedded AI features (Follow-Up Message Generator, SOP AI Assistant, and Public Recruitment Assistant) operate on an autonomous multi-provider failover chain (Groq $\rightarrow$ Cerebras $\rightarrow$ OpenRouter) with input sanitization and integer-rounded financial grounding.
4. **Multi-Channel Client Deliverables:** Generate instant, vector-rendered multi-page PDF consultation reports client-side with native mobile sharing (`navigator.share`) and desktop WhatsApp deep links (`wa.me`).
5. **Strict Multi-Tenant Account Isolation:** Backed by PostgreSQL Row-Level Security (RLS), each advisor operates in an isolated data container where client files and consultation data are accessible only by the creating advisor.

---

## 2. Account Registration, Authentication & Security Lifecycle

The platform provides a complete self-service account lifecycle with dual-layer security, transactional email verification, and secure password recovery.

```
                  ┌──────────────────────────────────────────────────┐
                  │                 ACCOUNT CREATION                 │
                  │   Enter Name, Email, Password on /signup         │
                  └─────────────────────────┬────────────────────────┘
                                            │
                                            ▼
                  ┌──────────────────────────────────────────────────┐
                  │              BREVO TRANSACTIONAL OTP             │
                  │  6-digit OTP sent via Brevo SMTP (10-min expiry) │
                  └─────────────────────────┬────────────────────────┘
                                            │
                                            ▼
                  ┌──────────────────────────────────────────────────┐
                  │             SECURITY CODE VERIFICATION           │
                  │  Enter 6-digit code at /verify (60s cooldown)    │
                  └─────────────────────────┬────────────────────────┘
                                            │
                                            ▼
                  ┌──────────────────────────────────────────────────┐
                  │               AUTHENTICATED ACCESS               │
                  │  Session established ──> Redirect to /dashboard   │
                  └──────────────────────────────────────────────────┘
```

### 2.1 Accessing the Staging Environment
- Open any modern web browser (Google Chrome, Apple Safari, Microsoft Edge, or Mozilla Firefox).
- Navigate to: **[https://one-affinity-staging.vercel.app](https://one-affinity-staging.vercel.app)**
- The application automatically detects your session:
  - **Unauthenticated visitors:** Directed to the public landing page (`/landing` or `/`).
  - **Authenticated advisors:** Automatically redirected to the advisor dashboard (`/dashboard`).

---

### 2.2 New Advisor Registration Flow
To create a fresh advisor testing account:

1. On the landing page, click **Sign In** (top right) or **Get Started**.
2. On the sign-in screen (`/login`), click **Don't have an account? Sign up** (or navigate directly to `/signup`).
3. Complete the registration form:
   - **Full Name:** Enter your professional name (e.g. `Kenji Lee`).
   - **Email Address:** Enter your corporate or testing email (e.g. `advisor@example.com`).
   - **Password:** Enter a secure password (minimum 6 characters).
4. Click **Create Account**.
5. The system creates a secure pending user record and automatically dispatches a **6-digit One-Time Password (OTP)** via **Brevo Transactional Email**.
6. You are immediately redirected to the **Verification Screen (`/verify`)**.

---

### 2.3 Email Verification & OTP Validation (`/verify`)
1. Check your email inbox for the message titled **"Your One Affinity Verification Code"**.
2. Locate the **6-digit verification code** (e.g. `482910`).
3. On the `/verify` page:
   - Enter or paste the 6 digits into the verification input boxes.
   - The code is cryptographically validated against signed session cookies.
   - The OTP remains valid for **10 minutes**.
4. **Resend Code Cooldown:** If the email does not arrive within 60 seconds, click **Resend Code**. The button enforces a strict 60-second cooldown timer to maintain email service reputation.
5. Upon successful code entry, your account is confirmed in the database, an authenticated session is created, and you are automatically transitioned to the **Advisor Dashboard (`/dashboard`)**.

---

### 2.4 Advisor Sign-In (`/login`)
1. Navigate to `https://one-affinity-staging.vercel.app/login`.
2. Enter your registered **Email Address** and **Password**.
3. Click **Sign In**.
4. Upon authentication, you will land on `/dashboard` with full access to your client database.

---

### 2.5 Password Recovery & Reset Flow (`/reset-password`)
If you forget your password or need to test account recovery:

```
[Sign-In Page] ──> Click "Forgot password?" ──> Enter Email ──> Receive Brevo/Supabase Recovery Link
                                                                             │
[Advisor Dashboard] <── Enter New Password & Save <── Redirected to /reset-password
```

1. On the `/login` page, click **Forgot password?** below the password input.
2. In the recovery dialog, enter your registered email address and click **Send Reset Link**.
3. Check your email for the password recovery message.
4. Click the recovery link in the email. The link redirects to `https://one-affinity-staging.vercel.app/reset-password` using PKCE secure token exchange.
5. Enter your **New Password** (minimum 6 characters) and click **Update Password**.
6. A success confirmation appears, and you are redirected to `/login` to sign in with your updated credentials.

---

### 2.6 Advisor Sign-Out
- In the left navigation sidebar (or mobile drawer menu), click the **Sign Out** button at the bottom.
- Your session cookies and tokens are immediately destroyed, and the application returns to `/login`.

---

## 3. Advisor Dashboard & Workspace Architecture (`/dashboard`)

The **Advisor Dashboard** is the command center for the financial consultant. It provides immediate visibility into active consultations, pipeline metrics, and direct shortcuts to advisory tools.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                        ADVISOR DASHBOARD                                         │
├───────────────────┬───────────────────┬───────────────────┬──────────────────────────────────────┤
│   TOTAL CLIENTS   │ ACTIVE CONSULTING │ COMPLETED REVIEWS │        PROJECTED ASSETS              │
│        12         │         4         │         8         │           $3,450,000                 │
├───────────────────┴───────────────────┴───────────────────┴──────────────────────────────────────┤
│  QUICK ACTIONS:   [+ New Client]     [📖 SOPs]     [🧮 Calculators]     [💬 WhatsApp Templates]  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  RECENT CLIENTS PIPELINE                                                                         │
│  • Sarah Tan         | Age: 36 | Stage: [Presentation]   | Last Updated: Today                   │
│  • Michael Chen      | Age: 42 | Stage: [Analysis]       | Last Updated: Yesterday               │
│  • David Lim         | Age: 29 | Stage: [Fact-Finding]   | Last Updated: 3 days ago              │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 3.1 Key Performance Indicator (KPI) Metric Cards
1. **Total Clients:** Total count of active and archived client profiles owned by the logged-in advisor.
2. **Active Consultations:** Count of clients currently in progress across `Fact-Finding`, `Analysis`, or `Presentation` stages.
3. **Completed Reviews:** Count of clients who have reached the `Implemented` or `Review` stages.
4. **Total Projected Assets:** Aggregated sum of all client investment portfolios, cash balances, CPF reserves, and property equity under active advisory.

### 3.2 Quick Action Launchers
- **New Client:** Opens `/clients/new` to initiate a new client record.
- **SOPs:** Opens `/sops` for operational workflows and the interactive compliance AI assistant.
- **Calculators:** Opens `/calculators` for standalone financial and loan computation tools.
- **WhatsApp Templates:** Opens `/whatsapp-templates` for one-tap client messaging.

### 3.3 Recent Clients Pipeline Table
- Lists your most recently updated consultations.
- Displays client name, demographic age, phone number, consultation stage badge, and last activity date.
- Clicking any client row immediately opens their full **4-Tab Consultation Workspace (`/clients/[id]`)**.

### 3.4 Strict Multi-Tenant Data Isolation
- **Row-Level Security (RLS):** Every client record is strictly bound to the creating advisor's authenticated user ID (`user_id = auth.uid()`).
- When logging into a newly created advisor account, the dashboard cleanly displays **0 Clients** and an empty pipeline, verifying that no mock data or client records leak between advisors.

---

## 4. Client Onboarding & Directory Management (`/clients`, `/clients/new`)

```
[Clients Directory] ──> Click "New Client" ──> Enter Details (DOB: DD/MM/YYYY) ──> Create Client
                                                                                        │
                                               [Open 4-Tab Workspace: /clients/[id]] <──┘
```

### 4.1 Navigating the Client Directory (`/clients`)
- Click **Clients** in the sidebar navigation.
- **Search Bar:** Real-time filtering by client name, occupation, or phone number.
- **Stage Filter Tabs:** Filter clients by consultation status:
  - `All Clients`
  - `Fact-Finding`
  - `Analysis`
  - `Presentation`
  - `Implemented`
  - `Review`
- Click any client card or row to open their consultation file.

---

### 4.2 Creating a New Client (`/clients/new`)
Click **New Client** in the sidebar or dashboard. Complete the client intake form:

| Field Name | Type / Format | Example Input | Notes / Validation Rules |
| :--- | :--- | :--- | :--- |
| **Full Name** | Text (Required) | `Sarah Tan Li Keng` | Client's preferred legal name. |
| **Date of Birth** | Text / Formatted (Required) | `15/06/1990` or `15061990` | **Validated DDMMYYYY format.** Auto-formats as you type. Auto-calculates demographic age. |
| **Phone Number** | Tel (Required) | `+65 9123 4567` | Used for WhatsApp deep links and SMS contact. |
| **Email Address** | Email (Optional) | `sarah.tan@example.com` | Used for report delivery. |
| **Gender** | Dropdown | `Female` / `Male` | Used in actuarial life expectancy formulas. |
| **Marital Status** | Dropdown | `Married`, `Single`, `Divorced`, `Widowed` | Factors into dependant protection multipliers. |
| **Dependants** | Number (Min: 0) | `1` | Sets financial obligation years in protection models. |
| **Employment Type** | Dropdown | `Employed`, `Self-Employed`, `Others` | Determines CPF contribution formulas and income stability. |
| **Occupation** | Text | `Marketing Director` | Informs occupational risk and insurance underwriting class. |
| **Smoker Status** | Checkbox | Checked / Unchecked | Affects term and whole life insurance premium estimations. |

> **IMPORTANT PRIVACY ENFORCEMENT — NO CLIENT NRIC:**  
> In compliance with Singapore Personal Data Protection Act (PDPA) guidelines and modern advisory privacy standards, **Client NRIC / FIN numbers are NEVER collected or stored** in client profiles, onboarding forms, or consultation reports.

Click **Create Client**. The client is persisted to the database and you are immediately redirected to the client directory or the consultation workspace.

---

## 5. The 4-Tab Client Consultation Workspace (`/clients/[id]`)

The **Consultation Workspace** is the core engine of the One Affinity platform. It structures the consultation process into **exactly 4 dedicated tabs**:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│ CLIENT: Sarah Tan | Age: 36 | Phone: +65 9123 4567                                                │
│ STAGE: [ Fact-Finding ] ──> [ Analysis ] ──> [ Presentation ] ──> [ Implemented ] ──> [ Review ] │
├────────────────────────┬───────────────────────┬────────────────────────┬────────────────────────┤
│     TAB 1: PROFILE     │   TAB 2: FACT FIND    │  TAB 3: REPORT INPUT   │     TAB 4: REPORT      │
│  Personal Demographics │  KYC & Risk Profiling │ Cash Flow & Net Worth  │ Visual Analytics, Gap  │
│  & Manual DOB Editor   │  MAS FNA Objectives   │ Retirement & Insurance │ Charts, PDF & AI Tone  │
└────────────────────────┴───────────────────────┴────────────────────────┴────────────────────────┘
```

### 5.1 Consultation Stage Stepper
Located in the workspace header, advisors can transition the client across 5 sequential advisory milestones:
1. **Fact-Finding:** Initial data gathering, KYC compliance, and risk profiling.
2. **Analysis:** Computing actuarial gaps, retirement needs, and portfolio balance.
3. **Presentation:** Interactive visual presentation with the client.
4. **Implemented:** Solutions selected, proposals signed, policies submitted.
5. **Review:** Post-sales monitoring and scheduled annual check-ins.

Clicking any stage pill instantly saves the new stage to the database and synchronizes the directory status badge.

---

### 5.2 Tab 1: Client Profile (`ProfileTab.tsx`)

The **Profile Tab** manages the client's core demographic record and provides in-line editing.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                       TAB 1: CLIENT PROFILE                                      │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  Full Name: [ Sarah Tan Li Keng             ]   Date of Birth: [ 15/06/1990 ] (Age: 36)          │
│  Phone:     [ +65 9123 4567                 ]   Email:         [ sarah.tan@example.com         ] │
│  Gender:    [ Female ▼ ]                        Marital:       [ Married ▼ ]                     │
│  Dependants:[ 1        ]                        Employment:    [ Employed ▼ ]                    │
│  Occupation:[ Marketing Director            ]   [✓] Smoker Status                                │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  [ Save Profile Changes ]                                              [ Next: Fact Find ──> ]   │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### Step-by-Step Instructions:
1. Review the client's demographic particulars.
2. **Editing Date of Birth:** Enter the date in `DDMMYYYY` or `DD/MM/YYYY` format (e.g. `15061990`). The system validates the calendar date, verifies the age, and stores the ISO timestamp seamlessly.
3. Update phone, email, employment type, or smoking status as circumstances change.
4. Click **Save Profile Changes**.
5. Click **Next: Fact Find** to proceed to Tab 2.

---

### 5.3 Tab 2: Fact Find & KYC Risk Profiling (`FactFindTab.tsx`)

The **Fact Find Tab** fulfills MAS Financial Advisers Act (FAA) requirements for Know-Your-Client (KYC) intake, investment risk assessment, and financial objectives documentation.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                  TAB 2: FACT FIND (KYC / FNA)                                    │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  🛡️ KNOW YOUR CLIENT (KYC)                                                                       │
│  Nationality:      [ Singaporean ▼ ]           Residency Status:  [ Citizen ▼ ]                  │
│  Source of Wealth: [ Employment  ▼ ]           Source of Income:  [ Salary  ▼ ]                  │
│  [ ] Client is a Politically Exposed Person (PEP)                                                │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  🎯 5-QUESTION RISK PROFILE QUESTIONNAIRE (Score: 68/100 ──> Profile: Growth)                   │
│  1. Reaction to 20% drop?       ──> ( ) Sell All  ( ) Cut Loss  ( ) Wait  (●) Buy More (+20)     │
│  2. Primary investment goal?    ──> ( ) Preserve  ( ) Income    (●) Balanced  ( ) Max Growth     │
│  3. Liquidity timeframe?        ──> ( ) <3 yrs    ( ) 3-5 yrs   (●) 5-10 yrs  ( ) >10 yrs        │
│  4. Investment experience?      ──> ( ) None      ( ) Limited   (●) Moderate  ( ) Extensive      │
│  5. Loss tolerance statement?   ──> ( ) No loss   ( ) Small     (●) Moderate  ( ) Large Swings   │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  🎯 FINANCIAL OBJECTIVES TAGS                                                                    │
│  [✓ Emergency Fund]  [✓ Protection]  [✓ Wealth Accumulation]  [✓ Retirement]  [✓ Education]      │
│  Notes: Client prioritizes early retirement at age 60 and overseas university fund for child.    │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  📋 REGULATORY DECLARATIONS                                                                      │
│  Advisory Basis: [ Advised ▼ ]                                                                   │
│  [✓] Customer Knowledge Assessment (CKA / CAR) passed                                            │
│  [✓] Client confirmed information accuracy                                                       │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### Step-by-Step Instructions:
1. **Know Your Client (KYC):**
   - Select **Nationality** (`Singaporean`, `Malaysian`, `Chinese`, `Indian`, `Indonesian`, `British`, `Australian`, `American`, etc.).
   - Select **Residency Status** (`Citizen`, `Permanent Resident`, `Employment Pass`, `Other`).
   - Select **Source of Wealth** (`Employment`, `Business`, `Inheritance`, `Investment Returns`, `Property Sale`, `Savings`, `Gift`).
   - Select **Source of Income** (`Salary`, `Commission`, `Business Profit`, `Dividends`, `Rental Income`, `Investment Returns`, `Pension`).
   - Check the **Politically Exposed Person (PEP)** box if applicable.
2. **5-Question Risk Profiling Questionnaire:**
   - Answer each of the 5 interactive questions:
     1. Reaction to 20% portfolio drop (0 to 20 points)
     2. Primary investment goal (0 to 20 points)
     3. Liquidity timeframe / time horizon (0 to 20 points)
     4. Investment experience level (0 to 20 points)
     5. Risk and fluctuation tolerance statement (0 to 20 points)
   - **Automatic Profile Classification:** The system sums the points (0–100) and maps the score to an investor profile:
     - **0–20:** `Conservative`
     - **21–40:** `Moderate`
     - **41–60:** `Balanced`
     - **61–80:** `Growth`
     - **81–100:** `Aggressive`
3. **Investment Experience & Horizon:** Select experience level (`None`, `Limited`, `Moderate`, `Extensive`) and time horizon (`Short <3y`, `Medium 3-10y`, `Long >10y`).
4. **Financial Objectives:** Toggle target objective chips (`Emergency Fund`, `Wealth Accumulation`, `Retirement Planning`, `Children's Education`, `Insurance Protection`, `Property Purchase`, `Legacy Planning`) and add notes in the text area.
5. **Declarations:** Select Advisory Basis (`Advised`, `Execution-only`, `Non-advised`), check CKA/CAR assessment confirmation, and check client declaration confirmation.
6. Click **Next: Report Input** to proceed to Tab 3.

---

### 5.4 Tab 3: Report Input & Data Ingestion (`ReportInputTab.tsx`)

The **Report Input Tab** is the comprehensive financial intake engine. It captures monthly cash flow, asset/liability balance sheets, retirement actuarial parameters, and current insurance/investment portfolios.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   TAB 3: REPORT INPUT INTAKE                                     │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  Mode Toggle: [ Basic Mode ]  [● Detailed Mode ]                                                 │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  💵 1. MONTHLY CASH FLOW                                                                         │
│  • Employment Income: $10,000/mo  ──> Annual Gross: $120,000                                     │
│  • Monthly Expenses:  Food: $1,500 | Housing: $2,000 | Transport: $600 | Utilities: $300        │
│                       Insurance: $450 | Healthcare: $200 | Family: $800 | Lifestyle: $500        │
│  • Calculated Monthly Surplus: $3,650/mo (Surplus Ratio: 36.5%)                                  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  🏦 2. NET WORTH & BALANCE SHEET                                                                 │
│  • Cash & Savings:  $120,000         • Mortgage Loan:      $450,000                              │
│  • CPF OA Balance:  $150,000         • Car / Other Loans:  $25,000                               │
│  • CPF SA Balance:  $80,000          • Total Liabilities:  $475,000                              │
│  • Investment Equities: $65,000                                                                  │
│  • Property Value:  $950,000         ──> TOTAL NET WORTH:  $890,000                              │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  🏖️ 3. RETIREMENT PLANNING PARAMETERS                                                            │
│  • Current Age: 36 | Target Retirement Age: 60 | Desired Monthly Income: $5,000/mo              │
│  • Retirement Duration: 25 Years (to age 85) | Inflation: 3.0% | ROI Assumption: 4.0% (Moderate) │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  🛡️ 4. PROTECTION & EXISTING POLICIES                                                            │
│  • [ + Add Insurance Policy ] ──> Term Life ($500k SA), Critical Illness ($250k SA)              │
│  • [ + Add Investment Plan  ] ──> Global Equity Fund ($500/mo RSP)                               │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### Step-by-Step Instructions:
1. **Intake Mode Toggle:** Select **Basic Mode** for streamlined reviews or **Detailed Mode** for granular expense and asset allocation.
2. **Monthly Cash Flow Intake:**
   - Enter **Monthly Income** (Salary, Bonus, Rental Income, Investment Distributions).
   - Enter **Monthly Living Expenses** (Housing/Rent, Food & Groceries, Utilities & Telecommunications, Transportation, Insurance Premiums, Family Support, Lifestyle & Discretionary).
   - The system automatically computes **Annual Income**, **Annual Expenses**, **Net Monthly Surplus**, and the **Surplus Savings Rate (%)**.
3. **Net Worth & Balance Sheet:**
   - **Liquid Assets:** Cash on hand, savings accounts, fixed deposits.
   - **CPF Accounts:** Ordinary Account (OA), Special Account (SA), MediSave Account (MA).
   - **Investments:** Equities, Unit Trusts, Exchange Traded Funds (ETFs), Bonds, Alternative Assets.
   - **Fixed Assets:** Primary residence property valuation, investment properties, vehicles.
   - **Liabilities:** Residential mortgage balance, vehicle loans, education loans, personal loans, credit balances.
   - The system dynamically updates **Total Assets**, **Total Liabilities**, and **Net Worth**.
4. **Retirement Planning Assumptions:**
   - Confirm **Current Age** (auto-populated from profile).
   - Set **Target Retirement Age** (e.g. `60` or `65`).
   - Enter **Desired Monthly Retirement Income** in today's purchasing power (e.g. `$5,000`).
   - Set **Retirement Duration** (default: `25 years`, covering life expectancy to age 85–90).
   - Set **Expected Inflation Rate** (default: `3.0%`).
   - Select **Investment Return Assumption (ROI):**
     - `Conservative (0.05%)`
     - `Moderate (4.0%)`
     - `Aggressive (8.0%)`
     - Or input a custom return assumption.
5. **Existing Insurance & Investment Portfolios (Modals):**
   - Click **Add Plan** under *Current Insurance* to record existing coverage:
     - Policy Name / Insurer (e.g. `Prudential Term`, `Great Eastern Supreme Health`).
     - Death Sum Assured ($), Total & Permanent Disability (TPD) SA ($), Critical Illness (CI) SA ($), Early CI SA ($), Personal Accident SA ($), Annual Premium ($).
   - Click **Add Investment** under *Current Investments* to record existing portfolios (Asset class, platform, current market value, monthly contribution).
6. Click **Next: View Report** (or save) to transition to Tab 4.

---

### 5.5 Tab 4: Interactive Report, Visual Analytics & AI Tools (`ReportTab.tsx`)

The **Report Tab** is the client-facing presentation dashboard. It renders real-time visual charts, gap analysis banners, multi-scenario ROI comparisons, client-side PDF export, WhatsApp sharing, and grounded AI follow-up message creation.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   TAB 4: PRESENTATION REPORT                                     │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  [ Net Worth ]    [● Cash Flow ]    [ Retirement ]    [ Protection ]    [ Action Plan ]          │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  📊 CASH FLOW DONUT CHART                                                                        │
│                                                                                                  │
│         ╭──────────────╮             Monthly Income:  $10,000                                    │
│       ╭╯   Expenses     ╰╮           Living Expenses:  $6,350 (63.5%)                            │
│      │      63.5%        │           Investable Surplus:$3,650 (36.5%)                           │
│       ╰╮  Surplus 36.5% ╭╯           Health: Excellent Surplus Capacity                          │
│         ╰──────────────╯                                                                         │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  🏖️ RETIREMENT GAP ANALYSIS (Present Value of Annuity Actuarial Model)                          │
│  ⚠️ RETIREMENT SHORTFALL: $412,500                                                               │
│  • Total Corpus Needed at Age 60: $1,280,000 | Projected Assets: $867,500                       │
│  • CPF Retirement Readiness: [██████████████████░░░░] $180,000 / $213,000 (FRS Target: 84.5%)    │
│                                                                                                  │
│  MONTHLY SAVINGS REQUIRED TO CLOSE GAP:                                                          │
│  ┌──────────────────────────────┬──────────────────────────────┬──────────────────────────────┐  │
│  │     Conservative (0.05%)     │       Moderate (4.0%)        │       Aggressive (8.0%)      │  │
│  │         $1,432 / month       │         $876 / month         │         $512 / month         │  │
│  └──────────────────────────────┴──────────────────────────────┴──────────────────────────────┘  │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  🛡️ 5-PILLAR PROTECTION GAP TABLE                                                               │
│  Pillar                Gross Need       Existing Coverage      Net Shortfall      Status         │
│  • Death / Life        $1,000,000       $500,000               $500,000           ⚠️ Gap         │
│  • TPD                 $1,000,000       $500,000               $500,000           ⚠️ Gap         │
│  • Critical Illness    $400,000         $150,000               $250,000           ⚠️ Gap         │
│  • Early CI            $200,000         $0                     $200,000           ⚠️ Gap         │
│  • Integrated Shield   Required         Active Private         $0                 ✅ Covered     │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  📄 DELIVERABLES:  [ Export PDF Report ]    [ Share via WhatsApp ]                               │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  🤖 GROUNDED AI FOLLOW-UP GENERATOR                                                              │
│  [ Generate Follow-Up Messages ] ──> (Produces 3 Distinct Zero-PII Tones)                         │
│  ┌───────────────────────────┬───────────────────────────┬────────────────────────────────────┐  │
│  │ Option 1: Friendly        │ Option 2: Action-Oriented │ Option 3: Value Reminder           │  │
│  │ "Hi Sarah, great meeting! │ "Hi Sarah, to close the   │ "Hi Sarah, investing $876/mo at 4% │  │
│  │ Here is your gap summary" │ $412,500 gap, we should..."│ secures your $5k/mo retirement..." │  │
│  │ [💬 Send via WhatsApp]    │ [💬 Send via WhatsApp]    │ [💬 Send via WhatsApp]             │  │
│  └───────────────────────────┴───────────────────────────┴────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### Report Sub-Views & Analytical Breakdown:
1. **Net Worth Overview:**
   - Displays a structured balance sheet of total assets vs liabilities.
   - Proportional bar charts illustrate asset diversification (Liquid vs Invested vs CPF vs Real Estate).
2. **Cash Flow & Animated Donut Chart:**
   - Renders an interactive SVG Donut Chart showing the proportion of **Living Expenses (%) vs Monthly Surplus (%)**.
   - Highlights the client's monthly investable surplus available for wealth accumulation.
3. **Retirement Analysis & Actuarial Shortfall:**
   - **Present Value of Annuity Model:** Calculates the exact lump-sum corpus required at retirement age to sustain the inflation-adjusted monthly income for 25 years.
   - Compares required corpus against projected assets to compute the **Net Retirement Gap ($)**.
   - **CPF Retirement Readiness:** Progress gauge tracking client CPF balances against the Singapore CPF Board standards:
     - **Basic Retirement Sum (BRS):** `$106,500`
     - **Full Retirement Sum (FRS):** `$213,000`
     - **Enhanced Retirement Sum (ERS):** `$426,000`
   - **3-Scenario Monthly Savings Matrix:** Calculates the exact monthly savings needed to close the gap under Conservative ($0.05\%$), Moderate ($4.0\%$), and Aggressive ($8.0\%$) investment returns.
4. **Protection Gap Analysis:**
   - Compares gross financial obligations (income replacement + debt liabilities) against existing policies to compute net coverage shortfalls across all 5 core pillars:
     - Death / Life Cover
     - Total & Permanent Disability (TPD)
     - Critical Illness (CI)
     - Early Critical Illness (ECI)
     - Hospitalization & Integrated Shield Plan (ISP)
5. **Tailored 5-Step Action Plan:**
   - Generates sequential recommendations:
     1. Emergency cash buffer optimization (3–6 months expenses).
     2. High-interest debt eradication.
     3. Systematic monthly retirement savings ($876/mo into a moderate portfolio).
     4. Closing protection gaps via cost-effective term/CI coverage.
     5. Scheduling the 12-month annual review.

---

### 5.6 Report Deliverables, PDF Generation & WhatsApp Sharing

#### 1. Instant Client-Side PDF Export (`generatePDFReport`)
- Click **Export PDF** at the top or bottom of Tab 4.
- The PDF is generated entirely in-browser using vector typography and structured tables.
- Renders the complete client consultation summary, net worth balance sheet, cash flow donut metrics, retirement deficit analysis, and protection gap tables.
- Downloads instantly to the advisor's device with zero server latency.

#### 2. Native Mobile Web Share & WhatsApp Distribution
- Click **Share via WhatsApp**.
- **On Mobile Devices (iOS Safari / Android Chrome):** Invokes the native Web Share API (`navigator.share({ files: [pdfBlob] })`), allowing the advisor to send the actual PDF report file directly into WhatsApp chats, Apple Files, or Mail.
- **On Desktop Browsers:** Automatically downloads the PDF report file and launches a pre-formatted WhatsApp Web deep link (`wa.me/?text=...`) containing a personalized summary of the consultation gaps and recommendations.

---

### 5.7 AI Follow-Up Message Generator (`/api/generate-followup`)

Located at the bottom of Tab 4, the **AI Follow-Up Generator** creates personalized post-meeting client messages grounded strictly on the client's verified numbers:

1. Click **Generate** (or *Regenerate*).
2. The platform deterministically formats all calculated metrics into integer-rounded currency strings (e.g. `$412,500`, `$876/mo`) and passes them into the zero-PII generation endpoint.
3. The engine returns **3 distinct tonal options**:
   - **Option 1 (Friendly Check-In):** Warm, supportive post-consultation greeting summarizing meeting key points.
   - **Option 2 (Action-Oriented):** Direct, milestone-driven follow-up outlining immediate next steps to close shortfalls.
   - **Option 3 (Value Reminder):** Strategic summary focusing on long-term compound growth, CPF optimization, and family protection.
4. Click **Send via WhatsApp** on any card to open a pre-filled WhatsApp conversation, or click **Copy** to paste the message into an email.

---

## 6. Advisory Tools Suite

The sidebar's **Tools** section provides standalone utilities accessible anytime during or outside consultations:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                       ADVISORY TOOLS SUITE                                       │
├───────────────────────────────┬───────────────────────────────┬──────────────────────────────────┤
│     WHATSAPP TEMPLATES        │             SOPS              │           CALCULATORS            │
│  9 Pre-composed templates     │  7 MAS Compliance sections    │  8 Standalone financial tools    │
│  6 Business categories        │  Embedded SOP AI assistant    │  Real-time actuarial formulas    │
└───────────────────────────────┴───────────────────────────────┴──────────────────────────────────┘
```

---

### 6.1 WhatsApp Communication Templates (`/whatsapp-templates`)

The **WhatsApp Templates** repository provides 9 standardized, high-converting client messages organized across 6 categories:

| Category | Template Title | Purpose / Best Used For |
| :--- | :--- | :--- |
| **Onboarding** | *New Client Introduction* | Welcoming a prospective client after an initial discovery session. |
| **Client Type** | *Young Professional (25–35)* | First-jobbers focusing on emergency buffers, CPF SA growth, and early investing. |
| **Client Type** | *Mid-Career Review (35–50)* | Wealth acceleration, mortgage strategies, and retirement gap planning. |
| **Life Stage** | *New Parents* | Increasing CI coverage, child education savings, and family budget adjustments. |
| **Life Stage** | *Pre-Retirement (50–65)* | CPF LIFE payouts, healthcare/long-term care planning, and investment drawdown. |
| **Topic** | *Insurance Review* | Structured policy audit summarizing life, CI, hospitalization, and disability status. |
| **Topic** | *Education Planning* | Tertiary tuition cost projections and early monthly savings commitments. |
| **Follow-Up** | *Annual Review Reminder* | Re-engaging existing clients after 12 months for life-stage updates. |
| **Service** | *Claim Support* | Guiding a distressed client through medical discharge, receipt, and claim submission. |

#### Features:
- **Instant Search:** Filter templates by keywords or client situations.
- **Category Filter Chips:** Quickly isolate templates by stage or topic.
- **One-Click Copy:** Click **Copy** to copy the formatted text (with emojis and placeholders) directly to your clipboard.

---

### 6.2 Standard Operating Procedures (SOPs) & SOP AI Assistant (`/sops`)

The **SOPs** module houses One Affinity's regulatory workflow standards and compliance manuals across **7 canonical sections**:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│ 1. Client Onboarding & KYC          ──> Verification, identity checks, AML/CFT screening         │
│ 2. Fact-Finding & Needs Analysis    ──> MAS FAA Form 6 compliance, risk assessment rules         │
│ 3. Advisory & Recommendation        ──> Basis of recommendation, product switching rules         │
│ 4. Documentation & Compliance Filing──> Record retention, disclosure forms, client acknowledgment│
│ 5. Post-Sales Service & Review      ──> Policy delivery timelines, annual review cadence         │
│ 6. Claims Handling Procedure        ──> Claim documentation, insurer liaison, SLA standards      │
│ 7. Code of Conduct & Ethics         ──> Fair Dealing guidelines, confidentiality, gift limits    │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### 1. Interactive Expandable SOP Sections
- Click any section header to expand its operational guidelines and compliance checklists.
- Use the real-time search bar to look up specific procedures (e.g. *"claim documents"*, *"switching penalty"*).

#### 2. Embedded SOP AI Assistant
- Located at the bottom of `/sops`, advisors can ask questions regarding MAS regulations, agency procedures, and compliance obligations.
- **Strict Grounding:** The assistant is grounded strictly on canonical SOP definitions and Singapore advisory regulations, refusing speculative commentary.
- **Sample Questions to Try:**
  - *"What documents are required when submitting a critical illness claim?"*
  - *"Explain the regulatory requirements for client switching between investment products."*
  - *"What are the mandatory disclosures under MAS Fair Dealing Guidelines?"*

---

### 6.3 Financial Calculators Suite (`/calculators`)

The **Calculators Suite** provides **8 standalone calculation tools** equipped with instant formula updates and reset capabilities:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   8 STANDALONE CALCULATORS                                       │
├───────────────────────────────┬───────────────────────────────┬──────────────────────────────────┤
│ 1. 🏖️ Retirement Savings       │ 2. 🎓 Education Fund          │ 3. 🛡️ Emergency Fund             │
│    Inflation, corpus & savings│    5% education inflation     │    3-6 month buffer analysis     │
├───────────────────────────────┼───────────────────────────────┼──────────────────────────────────┤
│ 4. 📈 Compound Interest       │ 5. 🏠 Loan Repayment          │ 6. 🛡️ Insurance Coverage         │
│    Growth over time & returns │    Monthly payment & interest │    Liabilities & income replacement│
├───────────────────────────────┼───────────────────────────────┼──────────────────────────────────┤
│ 7. 🏛️ CPF Projection          │ 8. 🏢 HDB Affordability       │                                  │
│    OA / SA / MA age bands     │    MSR 30%, TDSR 55%, LTV 75% │                                  │
└───────────────────────────────┴───────────────────────────────┴──────────────────────────────────┘
```

1. **Retirement Savings Calculator:** Models current age, retirement age, living expenses inflated at 3%, and returns to determine future corpus needed and required monthly savings.
2. **Education Fund Calculator:** Models university tuition costs compounding at 5% inflation per annum, evaluating current savings against future funding gaps.
3. **Emergency Fund Calculator:** Evaluates current liquid reserves against monthly living expenses to calculate exact months of buffer and savings targets.
4. **Compound Interest Calculator:** Simulates initial principal, recurring monthly contributions, and compounding interest across multi-decade horizons.
5. **Loan Repayment Calculator:** Calculates monthly amortization, total interest paid, and total principal repayment for mortgages or personal loans.
6. **Insurance Coverage Calculator:** Evaluates total income replacement years, outstanding liabilities, and final expenses against existing coverage to calculate net protection gaps.
7. **CPF Projection Calculator:** Projects Ordinary Account (OA), Special Account (SA), and MediSave (MA) balances using Singapore's $7,400 Ordinary Wage ceiling, age-banded statutory contribution rates, and floor interest rates (2.5% OA / 4.0% SA/MA).
8. **HDB Affordability Calculator:** Computes maximum HDB property purchase price using Singapore's Mortgage Servicing Ratio (MSR 30%), Total Debt Servicing Ratio (TDSR 55%), and 75% Loan-to-Value (LTV) limits.

---

### 6.4 Client Document Directory (`/directory`)
- Access from **Directory** in the sidebar.
- Provides drag-and-drop document upload for client policy schedules, identity declarations, and medical reports.
- Includes an in-browser PDF preview modal, direct file download, and document deletion.
- Automatically captures and indexes recently generated consultation reports.

---

## 7. MAS FAA Advisor Regulatory Compliance Profile (`/profile`)

The **Advisor Profile** is a dedicated compliance portal engineered to satisfy **MAS Financial Advisers Act (FAA)** regulatory standards. It contains **exactly 8 compliance management tabs**:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                 ADVISOR REGULATORY PROFILE (/profile)                            │
├───────────────┬───────────────┬───────────────┬────────────────┬────────────────┬────────────────┤
│ 1. Personal   │ 2. Bank Acct  │ 3. Spouse/NOK │ 4. Education   │ 5. Fit & Proper│ 6. Recruitment │
│    MAS Class  │    PayNow     │    Kin Info   │    CMFAS Exams │    MAS Decl.   │    Checklist   │
├───────────────┴───────────────┴───────────────┴────────────────┴────────────────┴────────────────┤
│ 7. BDM Assessment (Agency Management & Competency Evaluation)                                    │
│ 8. Personal Items Issued (Company Hardware, Tokens, Security Badges Issued & Acknowledged)       │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### The 8 Regulatory Profile Tabs:
1. **Personal Details:** Full Legal Name, Identity Document Type (NRIC/FIN/Passport) & Document Number, Date of Birth, Gender, Nationality, Residential Address, Mobile Number, Corporate Email, MAS Representative Number, and MAS License Class.
2. **Account Details:** Bank Name, Account Holder Name, Bank Account Number, PayNow Mobile/UEN registration for commission disbursements.
3. **Spouse & Next of Kin:** Marital status, spouse particulars, and emergency Next of Kin contact details and residential address.
4. **Education & CMFAS Qualifications:** Highest educational institution, graduation year, and CMFAS module certifications (M5, M9, M9A, M8, M8A, Health Insurance HI, Basic Computing BCP, etc.).
5. **Fit & Proper Criteria:** Statutory MAS declarations concerning bankruptcy status, criminal records, civil litigation, and regulatory disciplinary actions.
6. **Recruitment Checklist:** Audit log of onboarding compliance documents (Resume, NRIC Copy, Academic Transcripts, CMFAS Certificates, Credit Bureau Report, Reference Check Records).
7. **BDM Assessment:** Business Development Manager interview records, competency score rating, agency approval status, and supervisory remarks.
8. **Personal Items Issued:** Tracking inventory of company-issued assets (Laptops, security authentication tokens, building access cards, agency attire) with issuance and acknowledgement dates.

---

## 8. Public Landing Page & Recruitment AI Assistant (`/landing` or `/`)

The public entry point (`https://one-affinity-staging.vercel.app`) serves prospective clients and candidate financial advisors:

- **Platform Highlights:** Overview of One Affinity's structured consultation methodology, actuarial calculation engines, and digital workflow tools.
- **Public Recruitment AI Assistant:** Prospective advisors can chat with an embedded recruitment assistant to learn about career pathways, agency training support, and platform capabilities.
- **Strict Factual Grounding:** Grounded strictly on verified agency facts, restricting advice scope against speculative investments, stock picks, or cryptocurrencies.
- **Direct Navigation:** Quick action links to **Sign In (`/login`)** and **Sign Up (`/signup`)**.

---

## 9. Technical Architecture, Security & Privacy Summary

For project managers and technical stakeholders, the following matrix summarizes One Affinity's core architectural standards:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                     TECHNICAL ARCHITECTURE                                       │
├──────────────────────────┬───────────────────────────────┬───────────────────────────────────────┤
│        COMPONENT         │          TECHNOLOGY           │          BEHAVIOR / STANDARD          │
├──────────────────────────┼───────────────────────────────┼───────────────────────────────────────┤
│ Web Framework            │ Next.js 14 (App Router)       │ React Server & Client Components      │
│ Database & Auth          │ Supabase (PostgreSQL)         │ Row-Level Security (RLS) per user_id  │
│ Transactional Email      │ Brevo SMTP                    │ 6-Digit OTP, 10-min expiry, HMAC hash │
│ AI Engine Failover Chain │ Groq ──> Cerebras ──> OpenRouter│ 15-second timeout, multi-turn sanitize│
│ Financial Grounding      │ Deterministic TypeScript      │ Integer-rounded currency ($400,382)   │
│ Client Privacy           │ Zero-NRIC Client Model        │ Client NRIC removed from all intakes  │
│ Document Engine          │ Client-Side Vector PDF Engine │ In-browser PDF generation & Web Share │
│ Test Automation          │ Vitest Test Suite             │ 135 unit & integration tests passing  │
└──────────────────────────┴───────────────────────────────┴───────────────────────────────────────┘
```

---

## 10. Summary Checklist for Advisor Testing & Demonstration

Follow this 10-point checklist during client demonstration and user acceptance testing:

- [ ] **1. Account Creation:** Register a new advisor account on `/signup`.
- [ ] **2. OTP Verification:** Check email, enter the 6-digit Brevo OTP code on `/verify`, and confirm automatic transition to `/dashboard`.
- [ ] **3. Data Isolation:** Verify that a new advisor account displays **0 Clients** and an empty pipeline on `/dashboard`.
- [ ] **4. Client Intake:** Add a new client on `/clients/new` using manual DOB entry (`15/06/1990`). Confirm no NRIC is requested.
- [ ] **5. KYC & Risk Profiling:** Complete Tab 2 (Fact Find) and verify that answering the 5 risk questions generates a risk score (e.g. 68/100) and investor profile (e.g. `Growth`).
- [ ] **6. Financial Ingestion:** Input cash flow and assets on Tab 3 (Report Input). Add an existing insurance policy via modal.
- [ ] **7. Presentation Analytics:** View Tab 4 (Report) to inspect the animated SVG cash flow donut chart, retirement gap shortfall banner, CPF readiness bar, and 5-pillar protection table.
- [ ] **8. Instant Deliverables:** Click **Export PDF** to generate the consultation document, and test **Share via WhatsApp**.
- [ ] **9. AI Follow-Up Generator:** Click **Generate** at the bottom of Tab 4 to produce 3 grounded, integer-formatted post-meeting messages.
- [ ] **10. Tools & Profile Audit:** Test the 8 Calculators (`/calculators`), 9 WhatsApp Templates (`/whatsapp-templates`), 7 SOP Sections + SOP AI (`/sops`), and 8-Tab MAS Profile (`/profile`).

---
*One Affinity Advisory Platform — Single Canonical User Guide*
