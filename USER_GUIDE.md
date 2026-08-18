# One Affinity Advisory Platform — User Guide & Operational Manual

**Platform Staging URL:** [https://one-affinity-staging.vercel.app](https://one-affinity-staging.vercel.app)  
**Target Audience:** Josh (Project Manager), One Affinity Executive Leadership, Financial Advisors, and Testing Specialists  
**Release Version:** Staging Release — August 2026  
**Document Classification:** Canonical Platform User Guide  

---

## 1. Executive Platform Overview

The **One Affinity Advisory Platform** is a web-based financial advisory workspace designed for financial consultants and agency teams. The application structures the client consultation process into an end-to-end digital workflow:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   ONE AFFINITY ADVISORY WORKSPACE                                │
├──────────────────────────┬───────────────────────────────┬───────────────────────────────────────┤
│    CLIENT ONBOARDING     │     FINANCIAL CONSULTATION    │           ADVISORY TOOLKIT            │
│  • Self-Service Sign-Up  │  • 4-Tab Client Workspace     │  • 8 Financial Calculators            │
│  • Email OTP Verification│  • KYC & Risk Profiling (FNA) │  • 9 WhatsApp Message Templates       │
│  • Streamlined Intake    │  • Cash Flow & Balance Sheet  │  • 7 Agency SOPs + SOP AI Assistant   │
│  • Isolated Workspaces   │  • Actuarial Gap Analysis     │  • Document & Report Directory        │
│  • Client Directory      │  • PDF Export & WhatsApp Share│  • 8-Tab MAS Advisor Profile          │
└──────────────────────────┴───────────────────────────────┴───────────────────────────────────────┘
```

### Core Operational Capabilities
1. **Interactive Financial Gap Analysis:** Evaluates net worth, cash flow surplus, retirement corpus deficits (using Present Value of Annuity calculations), CPF benchmark progress, and 5-pillar protection requirements.
2. **Client-Facing Privacy:** Client NRIC/FIN identity numbers are not requested or displayed in client-facing workflows (onboarding, profile, fact-find, or report views). Advisor regulatory identification remains safely isolated to the advisor's own profile.
3. **Instant Multi-Channel Deliverables:** Generates multi-page vector PDF consultation reports directly in the browser, supporting instant download, native mobile sharing, and WhatsApp message links.
4. **Grounded AI Tools:** Provides an automated post-consultation follow-up message generator that uses pre-rounded integer figures, an internal SOP AI assistant strictly limited to agency procedures, and a public recruitment assistant on the landing page.
5. **Account Data Isolation:** Each advisor account operates independently. Advisors only view and manage the clients and consultation files they have created.

---

## 2. Account Registration, Sign-In & Password Recovery

The platform includes self-service account registration, email verification, and secure password recovery.

```
                  ┌──────────────────────────────────────────────────┐
                  │                 ACCOUNT REGISTRATION             │
                  │   Enter Name, Email, Password on /signup         │
                  └─────────────────────────┬────────────────────────┘
                                            │
                                            ▼
                  ┌──────────────────────────────────────────────────┐
                  │              BREVO TRANSACTIONAL OTP             │
                  │  6-digit OTP sent via Brevo email (10-min expiry)│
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
                  │  Account verified ──> Redirect to /dashboard     │
                  └──────────────────────────────────────────────────┘
```

### 2.1 Accessing the Staging Environment
- Open a modern web browser (Chrome, Safari, Edge, or Firefox).
- Navigate to: **[https://one-affinity-staging.vercel.app](https://one-affinity-staging.vercel.app)**
- **Unauthenticated visitors:** Directed to the public landing page (`/landing` or `/`).
- **Authenticated advisors:** Automatically redirected to the advisor dashboard (`/dashboard`).

> **Demo Account**  
> Email: `demo.oneaffinity@example.com`  
> Password: `DemoAdvisor2026!Staging`  
> *Note: password uses **Advisor**, not **Adviser**.*

---

### 2.2 New Advisor Registration Flow
To create a fresh advisor account for testing:

1. On the landing page, click **Sign In** (top right) or **Get Started**.
2. On the sign-in screen (`/login`), click **Don't have an account? Sign up** (or navigate directly to `/signup`).
3. Complete the registration form:
   - **Full Name:** Enter your name (e.g. `Kenji Lee`).
   - **Email Address:** Enter your testing email address.
   - **Password:** Enter a secure password (minimum 6 characters).
4. Click **Create Account**.
5. The system automatically sends a **6-digit One-Time Password (OTP)** via **Brevo Transactional Email** and redirects you to the **Verification Screen (`/verify`)**.

---

### 2.3 Email Verification & OTP Validation (`/verify`)
1. Check your email inbox for the message containing your **6-digit verification code** (e.g. `482910`).
2. On the `/verify` screen, enter or paste the 6 digits into the input boxes.
3. The verification code remains valid for **10 minutes**.
4. **Resend Code:** If you do not receive the email, click **Resend Code**. A 60-second cooldown timer prevents duplicate email dispatches.
5. Once verified, your account is activated and you are automatically transitioned to the **Advisor Dashboard (`/dashboard`)**.

---

### 2.4 Advisor Sign-In (`/login`)
1. Navigate to `https://one-affinity-staging.vercel.app/login`.
2. Enter your registered **Email Address** and **Password**.
3. Click **Sign In** to access your dashboard.

---

### 2.5 Password Recovery & Reset Flow (`/reset-password`)
If an advisor forgets their password:

```text
[Sign-In Page] → Forgot Password → Email → Reset Password
                                             ↓
                                      Set New Password
                                             ↓
                                        [Login Page]
```

1. On the `/login` page, click **Forgot password?**.
2. Enter your registered email address and click **Send Reset Link**.
3. A password recovery email is dispatched through the **Supabase Authentication service** containing a secure recovery link.
4. Click the link in the email. You will be redirected back to the staging application at `https://one-affinity-staging.vercel.app/reset-password`.
5. Enter your **New Password** (minimum 6 characters) and click **Update Password**.
6. After saving, sign in with your updated password on `/login`.

> **Staging note:** Repeated password-reset email requests may be temporarily rate-limited by Supabase's staging/free email service. The reset redirect itself is configured to return to the staging application correctly.

---

### 2.6 Advisor Sign-Out
- Click **Sign Out** at the bottom of the left navigation sidebar (or inside the mobile menu drawer).
- You will be signed out and returned to the login screen.

---

## 3. Advisor Dashboard Overview (`/dashboard`)

The **Advisor Dashboard** provides an overview of consultation activities and quick links to core tools.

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

### 3.1 Key Metrics Cards
1. **Total Clients:** Count of all client profiles created by the advisor.
2. **Active Consultations:** Count of clients currently in `Fact-Finding`, `Analysis`, or `Presentation` stages.
3. **Completed Reviews:** Count of clients marked as `Implemented` or `Review`.
4. **Total Projected Assets:** Combined sum of client assets recorded across active consultations.

### 3.2 Quick Action Buttons
- **New Client:** Opens the client intake form (`/clients/new`).
- **SOPs:** Opens the agency standard operating procedures (`/sops`).
- **Calculators:** Opens the standalone financial calculators (`/calculators`).
- **WhatsApp Templates:** Opens the client message template library (`/whatsapp-templates`).

### 3.3 Recent Clients Pipeline Table
- Displays recently modified client consultations with name, age, phone number, stage status badge, and last update time.
- Clicking any client row opens their dedicated **4-Tab Consultation Workspace (`/clients/[id]`)**.

### 3.4 Data Isolation
- Client records are strictly isolated to the advisor who created them.
- When creating a fresh advisor account, the dashboard starts with **0 Clients** to ensure data separation.

---

## 4. Client Intake & Directory Management (`/clients`, `/clients/new`)

```
[Clients Directory] ──> Click "New Client" ──> Enter Details (DOB: DD/MM/YYYY) ──> Create Client
                                                                                        │
                                               [Open 4-Tab Workspace: /clients/[id]] <──┘
```

### 4.1 Client Directory (`/clients`)
- Click **Clients** in the sidebar.
- **Search Bar:** Search clients by name, occupation, or phone number.
- **Stage Filter Tabs:** Filter the client list by consultation status (`All Clients`, `Fact-Finding`, `Analysis`, `Presentation`, `Implemented`, `Review`).
- Click any client card or row to access their consultation file.

---

### 4.2 Creating a New Client (`/clients/new`)
Click **New Client** in the sidebar or dashboard. Complete the client intake form:

| Field Name | Type / Format | Example Input | Purpose & Notes |
| :--- | :--- | :--- | :--- |
| **Full Name** | Text (Required) | `Sarah Tan Li Keng` | Client's full name. |
| **Date of Birth** | Text / Formatted (Required) | `15/06/1990` or `15061990` | **Validated DDMMYYYY format.** Auto-formats with slashes as typed. Automatically calculates client demographic age. |
| **Phone Number** | Tel (Required) | `+65 9123 4567` | Used for WhatsApp links and contact records. |
| **Email Address** | Email (Optional) | `sarah.tan@example.com` | Client's contact email. |
| **Gender** | Dropdown | `Female` / `Male` | Client demographic profile record. |
| **Marital Status** | Dropdown | `Single`, `Married`, `Divorced`, `Widowed` | Client demographic profile record. |
| **Dependants** | Number (Min: 0) | `1` | Number of financial dependants. |
| **Employment Type** | Dropdown | `Employed`, `Self-Employed`, `Others` | Client employment profile record. |
| **Occupation** | Text | `Marketing Director` | Client career profile record. |
| **Smoker Status** | Checkbox | Checked / Unchecked | Client health profile record. |

> **CLIENT PRIVACY NOTE:**  
> Client NRIC/FIN identity numbers are not requested or displayed in client-facing workflows (onboarding, profile, fact-find, or report views).

Click **Create Client** to save the record and transition into the consultation workspace.

---

## 5. The 4-Tab Client Consultation Workspace (`/clients/[id]`)

The **Consultation Workspace** structures the advisory review into **exactly 4 dedicated tabs**:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│ CLIENT: Sarah Tan | Age: 36 | Phone: +65 9123 4567                                                │
│ STAGE: [ Fact-Finding ] ──> [ Analysis ] ──> [ Presentation ] ──> [ Implemented ] ──> [ Review ] │
├────────────────────────┬───────────────────────┬────────────────────────┬────────────────────────┤
│     TAB 1: PROFILE     │   TAB 2: FACT FIND    │  TAB 3: REPORT INPUT   │     TAB 4: REPORT      │
│  Personal Demographics │  KYC & Risk Profiling │ Cash Flow & Net Worth  │ Visual Analytics, Gap  │
│  & Manual DOB Editor   │  Financial Objectives │ Retirement & Insurance │ Charts, PDF & AI Tone  │
└────────────────────────┴───────────────────────┴────────────────────────┴────────────────────────┘
```

### 5.1 Consultation Stage Stepper
The stage stepper in the header allows advisors to track consultation progress across 5 milestones:
1. **Fact-Finding:** Information gathering, KYC verification, and risk assessment.
2. **Analysis:** Reviewing cash flow, calculating net worth, and modeling retirement/protection gaps.
3. **Presentation:** Presenting visual charts and recommendations to the client.
4. **Implemented:** Implementing agreed-upon advisory solutions and policies.
5. **Review:** Ongoing annual review and client service.

Clicking any stage updates the client's progress across the workspace and directory.

---

### 5.2 Tab 1: Client Profile (`ProfileTab.tsx`)

The **Profile Tab** allows advisors to view and update the client's demographic records.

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
1. Review or modify client particulars.
2. **Editing Date of Birth:** Enter the date in `DDMMYYYY` or `DD/MM/YYYY` format (e.g. `15061990`). The system validates the date and updates the client's age.
3. Update contact numbers, email, or occupation details as needed.
4. Click **Save Profile Changes**.
5. Click **Next: Fact Find** to advance to Tab 2.

---

### 5.3 Tab 2: Fact Find & Risk Profiling (`FactFindTab.tsx`)

The **Fact Find Tab** captures Know-Your-Client (KYC) details, an interactive 5-question risk assessment, and financial objectives.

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
│  Notes: Client prioritizes early retirement at age 60 and university savings.                    │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  📋 REGULATORY DECLARATIONS                                                                      │
│  Advisory Basis: [ Advised ▼ ]                                                                   │
│  [✓] Customer Knowledge Assessment (CKA / CAR) passed                                            │
│  [✓] Client confirmed information accuracy                                                       │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### Step-by-Step Instructions:
1. **Know Your Client (KYC):**
   - Select **Nationality** and **Residency Status** (`Citizen`, `Permanent Resident`, `Employment Pass`, `Other`).
   - Select **Source of Wealth** and **Source of Income**.
   - Check the **Politically Exposed Person (PEP)** checkbox if applicable.
2. **5-Question Risk Profile Questionnaire:**
   - Answer each of the 5 multiple-choice questions (each scored 0–20 points).
   - The total score (0–100) automatically categorizes the client into an investor profile:
     - **0–20:** `Conservative`
     - **21–40:** `Moderate`
     - **41–60:** `Balanced`
     - **61–80:** `Growth`
     - **81–100:** `Aggressive`
3. **Investment Experience & Horizon:** Select experience level (`None`, `Limited`, `Moderate`, `Extensive`) and time horizon (`Short <3y`, `Medium 3-10y`, `Long >10y`).
4. **Financial Objectives:** Toggle goal tags (`Emergency Fund`, `Wealth Accumulation`, `Retirement Planning`, `Children's Education`, `Insurance Protection`, `Property Purchase`, `Legacy Planning`) and add notes.
5. **Declarations:** Select Advisory Basis (`Advised`, `Execution-only`, `Non-advised`) and record CKA/CAR and client confirmation acknowledgments.
6. Click **Next: Report Input** to proceed to Tab 3.

---

### 5.4 Tab 3: Report Input & Financial Data (`ReportInputTab.tsx`)

The **Report Input Tab** captures cash flow, assets, liabilities, retirement parameters, and existing insurance or investment policies.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   TAB 3: REPORT INPUT INTAKE                                     │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  Mode Toggle: [ Basic Mode ]  [● Detailed Mode ]                                                 │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  💵 1. MONTHLY CASH FLOW                                                                         │
│  • Employment Income: $10,000/mo  ──> Calculated Annual Gross: $120,000                          │
│  • Monthly Expenses:  Food: $1,500 | Housing: $2,000 | Transport: $600 | Utilities: $300        │
│                       Insurance: $450 | Healthcare: $200 | Family: $800 | Lifestyle: $500        │
│  • Monthly Surplus:   $3,650/mo (Surplus Ratio: 36.5%)                                           │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  🏦 2. NET WORTH & BALANCE SHEET                                                                 │
│  • Cash & Savings:  $120,000         • Mortgage Loan:      $450,000                              │
│  • CPF OA Balance:  $150,000         • Car / Other Loans:  $25,000                               │
│  • CPF SA Balance:  $80,000          • Total Liabilities:  $475,000                              │
│  • Investment Holdings: $65,000                                                                  │
│  • Property Value:  $950,000         ──> TOTAL NET WORTH:  $890,000                              │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  🏖️ 3. RETIREMENT PLANNING PARAMETERS                                                            │
│  • Current Age: 36 | Target Retirement Age: 60 | Desired Monthly Income: $5,000/mo              │
│  • Retirement Duration: 25 Years (to age 85) | Inflation: 3.0% | ROI Assumption: 4.0% (Moderate) │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  🛡️ 4. PROTECTION & EXISTING POLICIES                                                            │
│  • [ + Add Insurance Policy ] ──> Record Term, Whole Life, CI, Hospital plans                    │
│  • [ + Add Investment Plan  ] ──> Record Unit Trusts, ETFs, Regular Savings Plans                │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### Step-by-Step Instructions:
1. **Mode Toggle:** Choose **Basic Mode** for high-level numbers or **Detailed Mode** for itemized breakdowns.
2. **Monthly Cash Flow:**
   - Enter **Monthly Income** (Employment, Bonus, Rental, Investment, Other).
   - Enter **Monthly Expenses** (Housing, Food, Transport, Utilities, Insurance, Healthcare, Family, Lifestyle).
   - The platform calculates **Annual Income**, **Annual Expenses**, **Monthly Surplus**, and **Surplus Ratio (%)**.
3. **Net Worth Balance Sheet:**
   - **Assets:** Cash savings, fixed deposits, CPF balances (OA, SA, MA), investment holdings, residential property, and other assets.
   - **Liabilities:** Mortgage loans, vehicle loans, education loans, credit loans, and other debts.
   - The system displays calculated **Total Assets**, **Total Liabilities**, and **Net Worth**.
4. **Retirement Planning Parameters:**
   - Confirm **Current Age** and set **Target Retirement Age**.
   - Enter **Desired Monthly Retirement Income** (in today's dollars).
   - Set **Retirement Duration** (default: 25 years).
   - Set **Expected Inflation Rate** (default: 3.0%).
   - Set **Expected Investment Return (ROI):** Select presets (`Conservative 0.05%`, `Moderate 4.0%`, `Aggressive 8.0%`) or input a custom figure.
5. **Existing Insurance & Investment Policies:**
   - Click **Add Plan** under *Current Insurance* to record existing coverage (Policy name, Death SA, TPD SA, Critical Illness SA, Hospital plan, Annual premium).
   - Click **Add Investment** under *Current Investments* to record existing portfolios.
6. Click **Next: View Report** to review presentation analytics in Tab 4.

---

### 5.5 Tab 4: Interactive Report & Deliverables (`ReportTab.tsx`)

The **Report Tab** is the presentation view for client discussions.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   TAB 4: PRESENTATION REPORT                                     │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  [ Net Worth ]    [● Cash Flow ]    [ Retirement ]    [ Protection ]    [ Action Plan ]          │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  📊 CASH FLOW DONUT CHART                                                                        │
│                                                                                                  │
│         ╭──────────────╮             Monthly Income:    $10,000                                  │
│       ╭╯   Expenses     ╰╮           Living Expenses:   $6,350 (63.5%)                           │
│      │      63.5%        │           Investable Surplus:$3,650 (36.5%)                           │
│       ╰╮  Surplus 36.5% ╭╯           Health: Healthy Surplus Margin                              │
│         ╰──────────────╯                                                                         │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│  🏖️ RETIREMENT GAP ANALYSIS                                                                      │
│  ⚠️ RETIREMENT SHORTFALL: $412,500                                                               │
│  • Total Corpus Needed at Age 60: $1,280,000 | Projected Investable Assets: $867,500            │
│  • CPF Retirement Readiness: [██████████████████░░░░] $180,000 / $213,000 (FRS Benchmark)        │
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
│  [ Generate Follow-Up Messages ] ──> (Produces 3 Distinct Tonal Options)                         │
│  ┌───────────────────────────┬───────────────────────────┬────────────────────────────────────┐  │
│  │ Option 1: Friendly        │ Option 2: Action-Oriented │ Option 3: Value Reminder           │  │
│  │ "Hi Sarah, great meeting! │ "Hi Sarah, to close the   │ "Hi Sarah, investing $876/mo at 4% │  │
│  │ Here is your gap summary" │ $412,500 gap, we should..."│ secures your $5k/mo retirement..." │  │
│  │ [💬 Send via WhatsApp]    │ [💬 Send via WhatsApp]    │ [💬 Send via WhatsApp]             │  │
│  └───────────────────────────┴───────────────────────────┴────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### Analytical Breakdown:
1. **Net Worth Overview:** Displays assets versus liabilities with proportional allocation bars.
2. **Cash Flow Donut Chart:** Shows living expenses percentage versus monthly surplus percentage.
3. **Retirement Analysis:**
   - **Corpus Needed vs Assets:** Computes the total lump-sum needed at retirement age (via Present Value of Annuity) against projected investable assets to determine the **Retirement Gap ($)**.
   - **CPF Readiness Progress Bar:** Compares client CPF balances against reference benchmark milestones: Basic Retirement Sum (BRS: `$106,500`), Full Retirement Sum (FRS: `$213,000`), and Enhanced Retirement Sum (ERS: `$426,000`). *(Note: These figures serve as platform demonstration reference milestones rather than dynamic statutory rates).*
   - **Monthly Savings Comparison:** Displays required monthly savings across Conservative ($0.05\%$), Moderate ($4.0\%$), and Aggressive ($8.0\%$) scenarios.
4. **Protection Gap Analysis:** Evaluates gross needs against existing policies across Death, TPD, Critical Illness, Early CI, and Integrated Shield Plan to highlight net shortfalls.
5. **Action Plan:** Provides sequential recommendations covering emergency funds, debt reduction, retirement contributions, and risk protection.

---

### 5.6 Report Deliverables & WhatsApp Sharing

1. **Export PDF:** Click **Export PDF** to generate a formatted multi-page PDF report directly in the browser without requiring server-side PDF generation.
2. **Share via WhatsApp:**
   - **On Mobile Devices:** Uses the native Web Share interface to share the PDF file directly into WhatsApp or other messaging apps.
   - **On Desktop:** Downloads the PDF and opens a WhatsApp Web conversation with a pre-filled summary text.

---

### 5.7 AI Follow-Up Message Generator

Located at the bottom of Tab 4:

1. Click **Generate** (or *Regenerate*).
2. The system formats the client's financial gaps into pre-rounded integer figures (e.g. `$412,500`, `$876/mo`) and generates **3 distinct message options**:
   - **Option 1 (Friendly Check-In):** Conversational summary of consultation highlights.
   - **Option 2 (Action-Oriented):** Structured summary outlining concrete next steps.
   - **Option 3 (Value Reminder):** Focused on long-term compound growth and family protection.
3. Click **Send via WhatsApp** to launch a pre-filled message, or **Copy** to use in email.

---

## 6. Advisory Tools Suite

The left sidebar includes standalone tools accessible during or outside client consultations:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                       ADVISORY TOOLS SUITE                                       │
├───────────────────────────────┬───────────────────────────────┬──────────────────────────────────┤
│     WHATSAPP TEMPLATES        │             SOPS              │           CALCULATORS            │
│  9 Pre-composed templates     │  7 Canonical Agency Sections  │  8 Standalone financial tools    │
│  6 Business categories        │  Authenticated SOP AI         │  Instant interactive formulas    │
└───────────────────────────────┴───────────────────────────────┴──────────────────────────────────┘
```

---

### 6.1 WhatsApp Communication Templates (`/whatsapp-templates`)

The **WhatsApp Templates** page provides 9 pre-written client messages across 6 categories:

| Category | Template Title | Purpose |
| :--- | :--- | :--- |
| **Onboarding** | *New Client Introduction* | Welcoming a new lead after an introductory meeting. |
| **Client Type** | *Young Professional (25–35)* | Guidance on emergency funds, CPF growth, and early investing. |
| **Client Type** | *Mid-Career Review (35–50)* | Wealth building, mortgage management, and retirement acceleration. |
| **Life Stage** | *New Parents* | Family protection, child education savings, and budget adjustments. |
| **Life Stage** | *Pre-Retirement (50–65)* | CPF LIFE payouts, healthcare planning, and investment drawdown. |
| **Topic** | *Insurance Review* | Structured audit covering life, CI, hospital, and disability plans. |
| **Topic** | *Education Planning* | Tertiary tuition projections and monthly savings commitments. |
| **Follow-Up** | *Annual Review Reminder* | Check-in message for 12-month policy and financial updates. |
| **Service** | *Claim Support* | Step-by-step guidance for medical discharge and claim submission. |

- Use the search bar to filter by topic, or click category filter pills.
- Click **Copy** on any card to copy the text to your clipboard.

---

### 6.2 Standard Operating Procedures (SOPs) & SOP AI (`/sops`)

The **SOPs** module contains One Affinity's 7 canonical operational guideline sections:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│ 1. Client Onboarding          ──> Initial Contact, Meeting Prep, Data Collection                 │
│ 2. Financial Needs Analysis   ──> Protection Needs, Retirement Planning, Other Planning Areas    │
│ 3. Recommendation & Presentation ──> Report Preparation, Presentation Meeting                    │
│ 4. Compliance & Documentation ──> Regulatory Requirements, Record Keeping                        │
│ 5. Post-Sale Servicing        ──> Policy Delivery, Ongoing Service                               │
│ 6. Claims Management          ──> Claims Process, Claims Follow-Up                               │
│ 7. Service Level Timelines    ──> Response Times & SLA Commitments                               │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

#### 1. Expandable SOP Sections
- Click any section to expand its operational steps, documentation requirements, and service standards.
- Use the search bar to find specific procedures (e.g. *"claims notification"*, *"annual review"*).

#### 2. Authenticated SOP AI Assistant
- Located at the bottom of `/sops`, advisors can ask questions regarding agency procedures and internal workflows.
- **SOP-Only Scope:** The assistant is authenticated and strictly grounded on One Affinity's 7 canonical SOP sections. It is designed solely to answer questions about the agency's internal operational standards and timelines (it is not a general open-ended regulatory advice chatbot).
- **Example Queries:**
  - *"What documents are required to process a client claim?"*
  - *"What is our response time SLA for new client leads?"*
  - *"What are the record-keeping requirements after completing a recommendation?"*

---

### 6.3 Financial Calculators Suite (`/calculators`)

The **Calculators Suite** provides 8 standalone tools with instant calculations:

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
2. **Education Fund Calculator:** Models university tuition costs compounding at 5% inflation per annum against current savings.
3. **Emergency Fund Calculator:** Evaluates liquid reserves against monthly living expenses to calculate buffer months and savings shortfalls.
4. **Compound Interest Calculator:** Simulates principal, monthly contributions, and compounding interest across multi-year horizons.
5. **Loan Repayment Calculator:** Computes monthly amortization, total interest paid, and total payment for property or personal loans.
6. **Insurance Coverage Calculator:** Evaluates income replacement multiples, outstanding liabilities, and final expenses against existing coverage.
7. **CPF Projection Calculator:** Projects Ordinary Account (OA), Special Account (SA), and MediSave (MA) balances using age-banded statutory contributions and floor interest rates.
8. **HDB Affordability Calculator:** Estimates maximum HDB flat affordability using Mortgage Servicing Ratio (MSR 30%), Total Debt Servicing Ratio (TDSR 55%), and 75% Loan-to-Value (LTV) limits.

---

### 6.4 Client Document Directory (`/directory`)
- Access via **Directory** in the sidebar.
- Upload client documents (PDFs, images, documents) with custom titles and descriptions.
- Preview documents in an in-browser modal, download files, or delete old records.
- Automatically catalogs recently generated consultation reports.

---

## 7. MAS FAA Advisor Regulatory Profile (`/profile`)

The **Advisor Profile** page captures regulatory and licensing compliance information for the financial advisor across **8 dedicated tabs**:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                 ADVISOR REGULATORY PROFILE (/profile)                            │
├───────────────┬───────────────┬───────────────┬────────────────┬────────────────┬────────────────┤
│ 1. Personal   │ 2. Bank Acct  │ 3. Spouse/NOK │ 4. Education   │ 5. Fit & Proper│ 6. Recruitment │
│    MAS Class  │    PayNow     │    Kin Info   │    CMFAS Exams │    MAS Decl.   │    Checklist   │
├───────────────┴───────────────┴───────────────┴────────────────┴────────────────┴────────────────┤
│ 7. BDM Assessment (Agency Supervisory & Competency Review)                                       │
│ 8. Personal Items Issued (Company Hardware, Tokens & Security Badges Issued)                     │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### The 8 Regulatory Profile Tabs:
1. **Personal Details:** Full Legal Name, Identity Document Type (NRIC/FIN/Passport) & Document Number, Date of Birth, Gender, Nationality, Residential Address, Mobile, Corporate Email, MAS Representative Number, and MAS License Class.
2. **Account Details:** Bank Name, Account Holder Name, Bank Account Number, PayNow Mobile/UEN.
3. **Spouse & Next of Kin:** Marital status, spouse particulars, and emergency Next of Kin contact information.
4. **Education & Qualifications:** Highest education institution, graduation year, and CMFAS module certifications (M5, M9, M9A, M8, M8A, HI, BCP, etc.).
5. **Fit & Proper Criteria:** Statutory MAS declarations concerning bankruptcy, criminal convictions, civil judgments, and regulatory disciplinary actions.
6. **Recruitment Checklist:** Onboarding compliance audit log (Resume, NRIC Copy, Academic Transcripts, CMFAS Certificates, Credit Bureau Report, Reference Checks).
7. **BDM Assessment:** Business Development Manager interview evaluation, competency score rating, agency approval status, and remarks.
8. **Personal Items Issued:** Inventory log of company-issued equipment (Laptops, security authentication tokens, building access cards, agency attire) with issuance and acknowledgement dates.

---

## 8. Public Landing Page & Recruitment AI (`/landing` or `/`)

The public landing page (`https://one-affinity-staging.vercel.app`) serves prospective clients and advisor candidates:

- **Platform Overview:** Introduces One Affinity's advisory methodology, planning tools, and compliance standards.
- **Public Recruitment AI Assistant:** An interactive assistant available on the landing page to answer questions from candidate advisors regarding agency training, career pathways, and platform capabilities.
- **Direct Navigation:** Links to **Sign In (`/login`)** and **Sign Up (`/signup`)**.

---

## 9. Recent Client-Requested Changes & Stability Improvements

### Recent Client-Requested Changes
* **3 requested AI functions completed:** Grounded recruitment assistant on landing page, authenticated SOP-only AI assistant, and integer-formatted 3-tone follow-up message generator.
* **manual/full DOB entry:** Streamlined manual `DDMMYYYY` / `DD/MM/YYYY` date text entry with calendar validation and automatic age computation.
* **client NRIC removed from client-facing flow:** Removed NRIC/FIN identity collection from onboarding, profile, fact-find, and consultation reports.
* **PDF/WhatsApp report sharing:** Vector PDF generation rendered in-browser with native mobile Web Share and desktop WhatsApp Web links.

### Additional Stability Improvements
* **stuck/unverified-account recovery:** Resend code pathways and error handling for pending email verifications.
* **fake/mock clients removed from fresh accounts:** Brand new accounts cleanly start with zero clients.
* **proper empty-client state:** Added clean empty states across the dashboard and client directories.
* **account/client separation fixes:** Row-Level Security ensuring strict multi-tenant data isolation per advisor.
* **OTP staging setup:** Reliable 6-digit verification code delivery via Brevo transactional email.
* **password-reset localhost redirect fixed:** Custom domain configuration redirecting recovery links to staging domain.
* **AI Markdown/table rendering fixed:** Safe markdown rendering supporting formatted tables and lists.
* **SOP multi-turn `Invalid request body` fixed:** Asymmetric history sanitization bounding multi-turn chat context.
* **AI currency formatting fixed:** Deterministic rounding and formatting of currency values into integer strings prior to prompt construction.

---

## 10. Advisor Testing & Demonstration Walkthrough Checklist

Follow this 10-point checklist during platform testing and client demonstrations:

- [ ] **1. Account Creation:** Register a new advisor account on `/signup`.
- [ ] **2. OTP Verification:** Check email, enter the 6-digit Brevo OTP code on `/verify`, and confirm automatic transition to `/dashboard`.
- [ ] **3. Data Isolation:** Verify that a new advisor account starts with **0 Clients** and an empty pipeline on `/dashboard`.
- [ ] **4. Client Intake:** Add a new client on `/clients/new` using manual DOB entry (`15/06/1990`). Confirm no NRIC is requested.
- [ ] **5. KYC & Risk Profiling:** Complete Tab 2 (Fact Find) and verify that answering the 5 risk questions generates a risk score (e.g. 68/100) and investor profile (e.g. `Growth`).
- [ ] **6. Financial Ingestion:** Input cash flow and assets on Tab 3 (Report Input). Add an existing insurance policy via modal.
- [ ] **7. Presentation Analytics:** View Tab 4 (Report) to inspect the animated SVG cash flow donut chart, retirement gap shortfall banner, CPF readiness bar, and 5-pillar protection table.
- [ ] **8. Instant Deliverables:** Click **Export PDF** to generate the consultation document, and test **Share via WhatsApp**.
- [ ] **9. AI Follow-Up Generator:** Click **Generate** at the bottom of Tab 4 to produce 3 grounded, integer-formatted post-meeting messages.
- [ ] **10. Tools & Profile Audit:** Test the 8 Calculators (`/calculators`), 9 WhatsApp Templates (`/whatsapp-templates`), 7 SOP Sections + SOP AI (`/sops`), and 8-Tab MAS Profile (`/profile`).

---
*One Affinity Advisory Platform — Single Canonical User Guide*
