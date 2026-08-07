export interface Client {
  id: string;
  name: string;
  nric?: string;          // Stored full; masked in UI after save (PDPA/MAS)
  phone: string;
  email?: string;
  dob: string;
  gender: 'Male' | 'Female';
  maritalStatus: 'Single' | 'Married' | 'Divorced' | 'Widowed';
  dependants: number;
  occupation: string;
  employmentType: 'Employed' | 'Self-Employed' | 'Others';
  smoker: boolean;
  status: 'Active' | 'Archived';
  lastUpdated: string;
  createdAt: string;
}

/*
 * FinancialSnapshot — restructured (Jul 2026) to match the client's standard
 * SG fact-find form: Asset & Liabilities (Net Worth) + annual Income/Expense
 * (Cash Flow). Income & Expense figures are ANNUAL.
 */
export interface FinancialSnapshot {
  // Toggles — "take Net Worth / Cash Flow into consideration for this review?"
  includeNetWorth: boolean;
  includeCashFlow: boolean;

  // ── Income (ANNUAL) ──
  income: {
    employment: number;       // Employment (less CPF)
    commission: number;       // Commission / variable income
    business: number;
    investmentIncome: number;
    dividends: number;
    rental: number;
    others: number;
  };

  // ── Expense (ANNUAL) ──
  expenses: {
    liabilities: number;
    insurancePremiums: number;
    cpf: number;
    debtRepayment: number;
    rental: number;
    food: number;             // Food & groceries
    transport: number;        // Transport / commute
    shopping: number;         // Shopping
    personal: number;         // Personal needs
    dependent: number;
    incomeTax: number;
    others: number;
  };

  // ── Assets ──
  assets: {
    cashSavings: number;            // Savings (Cash)
    propertyValue: number;          // Property
    automobile: number;             // Automobile
    cpfOA: number;                  // CPF (OA)
    cpfSA: number;                  // CPF (SA)
    cpfRA: number;                  // CPF (RA)
    cpfMA: number;                  // CPF (Medisave)
    srs: number;                    // SRS
    business: number;               // Business
    others: number;                 // Others
    lifeInsuranceCashValue: number; // Life Insurance Cash Value
    unitTrust: number;              // Unit Trust
    stock: number;                  // Stock
  };

  // ── Liabilities ──
  liabilities: {
    mortgage: number;        // Mortgage Loan
    automobileLoan: number;  // Automobile Loan
    educationLoan: number;   // Education Loan
    creditLoan: number;      // Credit Loan
    others: number;          // Others
  };

  // ── Per-item notes (optional) — free-text remark per asset/liability row ──
  assetNotes?: Record<string, string>;
  liabilityNotes?: Record<string, string>;
  expenseNotes?: Record<string, string>;

  // ── Insurance (kept — feeds Insurance Coverage + protection) ──
  insurance: {
    deathCoverage: number;
    tpdCoverage: number;
    criticalIllnessCoverage: number;
    hospitalisationPlan: boolean;
  };

  // ── Data-entry mode (Basic = essential fields only; Detailed = full detail) ──
  /** Applies to Assets & Liabilities (and other detail grids). */
  inputMode?: 'basic' | 'detailed';

  /** @deprecated kept for DB backward-compat — superseded by inputMode. */
  insuranceMode?: 'simple' | 'complex';
  /** Per-field remark (e.g. provider / policy no.) when in complex mode. */
  insuranceNotes?: Record<string, string>;

  // ── Current Plans (multiple entries) ──
  /** Individual insurance policies (Current Insurance). */
  insurancePolicies?: InsurancePolicy[];
  /** Individual investment plans (Current Investments). */
  investmentPlans?: InvestmentPlan[];
}

/** One row in the "Current Insurance" plan list. */
export interface InsurancePolicy {
  id: string;
  policyName: string;
  policyType: string;          // e.g. Term / Whole Life / ILP / Endowment
  insuranceCompany: string;
  annualPremium: number;       // SG$
  death: number;               // SG$
  tpd: number;                 // SG$
  criticalIllness: number;     // SG$
  personalAccident: number;    // SG$
  maturityAge: number;         // years
  maturityBenefit: number;     // SG$
  policyTerm: string;
  policyOwner: string;         // PO
  lifeAssured: string;
  paymentMode: 'Cash' | 'CPF' | 'SRS';
}

/** One row in the "Current Investments" plan list. */
export interface InvestmentPlan {
  id: string;
  planHolder: string;
  planName: string;
  planType: string;            // e.g. Unit Trust / Shares / ILP
  platform: string;
  investmentAmount: number;    // SG$ (lump)
  investmentAmountRSP: number; // SG$ (regular savings plan)
  currentRealisableValue: number; // SG$
  sourceOfFund: 'Cash' | 'CPF' | 'SRS';
}

export interface NeedsAnalysis {
  protection: {
    /** Annual income used as the base for all SA derivations (SG$/yr). */
    annualIncome: number;
    /** Years to replace income. */
    replacementYears: number;
    /** Inflation rate % (simple multiplier: 1 + rate/100). */
    inflationRate: number;
    finalExpenses: number;
    /** Any other one-off expenses to add to Death SA. */
    otherExpenses: number;
    /** Integrated Shield Plan: 'yes' | 'no' | 'unknown' */
    hasISP?: 'yes' | 'no' | 'unknown';
    /** Personal Accident Plan: 'yes' | 'no' | 'unknown' */
    hasPA?: 'yes' | 'no' | 'unknown';
    /** @deprecated legacy fields — kept so old rows still parse. */
    incomeMultiplier?: number;
    monthlyDependantSupport?: number;
    dependantSupportYears?: number;
  };
  retirement: {
    targetRetirementAge: number;
    monthlyRetirementIncome: number;
    retirementDuration: number;
    inflationRate: number;
    roiRate: number;
  };
}

/*
 * Fact Find (MAS KYC / FNA) — PRD §3.4
 * Know-Your-Client + Financial Needs Analysis intake required under MAS FAA
 * before any recommendation can be made.
 */
export interface FactFind {
  // ── KYC ──
  nationality: string;
  residencyStatus: 'Citizen' | 'PR' | 'Employment Pass' | 'Other';
  isPEP: boolean;                    // Politically Exposed Person
  sourceOfWealth: string;
  sourceOfIncome: string;

  // ── Investment profile ──
  investmentExperience: 'None' | 'Limited' | 'Moderate' | 'Extensive';
  investmentHorizon: 'Short (<3y)' | 'Medium (3-10y)' | 'Long (>10y)';
  riskTolerance: 'Conservative' | 'Moderate' | 'Balanced' | 'Growth' | 'Aggressive';
  riskScore: number;                 // 0-100 from questionnaire

  // ── Objectives (multi-select, free-form addl.) ──
  objectives: string[];              // e.g. Retirement, Protection, Education, Wealth Accumulation
  objectivesNotes: string;

  // ── Declarations ──
  knowledgeAssessmentPassed: boolean; // CKA/CAR outcome (MAS)
  clientAcknowledged: boolean;        // client confirmed info accurate
  advisoryBasis: 'Advised' | 'Execution-only' | 'Non-advised';
}

export function emptyFactFind(): FactFind {
  return {
    nationality: '',
    residencyStatus: 'Citizen',
    isPEP: false,
    sourceOfWealth: '',
    sourceOfIncome: '',
    investmentExperience: 'None',
    investmentHorizon: 'Medium (3-10y)',
    riskTolerance: 'Balanced',
    riskScore: 0,
    objectives: [],
    objectivesNotes: '',
    knowledgeAssessmentPassed: false,
    clientAcknowledged: false,
    advisoryBasis: 'Advised',
  };
}

export const RISK_OBJECTIVES = [
  'Retirement Planning',
  'Wealth Accumulation',
  'Protection / Insurance',
  'Children Education',
  'Estate Planning',
  'Tax Planning',
  'Emergency Fund',
  'Debt Management',
] as const;

export interface ConsultationRecord {
  client: Client;
  financialSnapshot: FinancialSnapshot;
  needsAnalysis: NeedsAnalysis;
  consultantNotes: string;
}

// ── NRIC masking (PDPA/MAS) — show only last 4 characters, e.g. "S****567A" ──
export function maskNRIC(nric?: string): string {
  if (!nric) return '';
  const trimmed = nric.trim().toUpperCase();
  if (trimmed.length < 5) return '****';
  const last4 = trimmed.slice(-4);
  return `${trimmed[0]}${'*'.repeat(trimmed.length - 5)}${last4}`;
}

// Singapore NRIC/FIN format validation: prefix letter + 7 digits + checksum letter
export function isValidNRIC(nric?: string): boolean {
  if (!nric) return false;
  return /^[STFGM]\d{7}[A-Z]$/i.test(nric.trim());
}

// ── Empty/default snapshot factory (single source of truth) ──
export function emptySnapshot(): FinancialSnapshot {
  return {
    includeNetWorth: true,
    includeCashFlow: true,
    income: { employment: 0, commission: 0, business: 0, investmentIncome: 0, dividends: 0, rental: 0, others: 0 },
    expenses: {
      liabilities: 0, insurancePremiums: 0, cpf: 0, debtRepayment: 0, rental: 0,
      food: 0, transport: 0, shopping: 0, personal: 0, dependent: 0, incomeTax: 0, others: 0,
    },
    assets: {
      cashSavings: 0, propertyValue: 0, automobile: 0, cpfOA: 0, cpfSA: 0, cpfRA: 0,
      cpfMA: 0, srs: 0, business: 0, others: 0, lifeInsuranceCashValue: 0, unitTrust: 0, stock: 0,
    },
    liabilities: { mortgage: 0, automobileLoan: 0, educationLoan: 0, creditLoan: 0, others: 0 },
    assetNotes: {},
    liabilityNotes: {},
    expenseNotes: {},
    insurance: { deathCoverage: 0, tpdCoverage: 0, criticalIllnessCoverage: 0, hospitalisationPlan: false },
    insuranceMode: 'simple',
    insuranceNotes: {},
    insurancePolicies: [],
    investmentPlans: [],
  };
}

export const mockClients: Client[] = [
  {
    id: '1',
    name: 'Tan Wei Ming',
    phone: '+65 9123 4567',
    dob: '1985-03-15',
    gender: 'Male',
    maritalStatus: 'Married',
    dependants: 2,
    occupation: 'Software Engineer',
    employmentType: 'Employed',
    smoker: false,
    status: 'Active',
    lastUpdated: '2026-02-20',
    createdAt: '2026-01-10',
  },
  {
    id: '2',
    name: 'Sarah Lim Mei Ying',
    phone: '+65 8234 5678',
    dob: '1990-07-22',
    gender: 'Female',
    maritalStatus: 'Single',
    dependants: 0,
    occupation: 'Marketing Manager',
    employmentType: 'Employed',
    smoker: false,
    status: 'Active',
    lastUpdated: '2026-02-18',
    createdAt: '2026-01-15',
  },
  {
    id: '3',
    name: 'Ahmad Bin Ismail',
    phone: '+65 9345 6789',
    dob: '1978-11-08',
    gender: 'Male',
    maritalStatus: 'Married',
    dependants: 3,
    occupation: 'Business Owner',
    employmentType: 'Self-Employed',
    smoker: true,
    status: 'Active',
    lastUpdated: '2026-02-15',
    createdAt: '2025-12-05',
  },
  {
    id: '4',
    name: 'Linda Chen Hui Fen',
    phone: '+65 8456 7890',
    dob: '1982-05-30',
    gender: 'Female',
    maritalStatus: 'Divorced',
    dependants: 1,
    occupation: 'Accountant',
    employmentType: 'Employed',
    smoker: false,
    status: 'Archived',
    lastUpdated: '2026-01-28',
    createdAt: '2025-11-20',
  },
];

// Annual income/expense sample data (SG context)
export const mockFinancialSnapshots: Record<string, FinancialSnapshot> = {
  '1': {
    includeNetWorth: true,
    includeCashFlow: true,
    income: { employment: 102000, commission: 0, business: 0, investmentIncome: 0, dividends: 2400, rental: 0, others: 6000 },
    expenses: { liabilities: 0, insurancePremiums: 4800, cpf: 20400, debtRepayment: 18000, rental: 0, food: 0, transport: 0, shopping: 0, personal: 24000, dependent: 12000, incomeTax: 7000, others: 3600 },
    assets: { cashSavings: 45000, propertyValue: 650000, automobile: 40000, cpfOA: 85000, cpfSA: 42000, cpfRA: 0, cpfMA: 28000, srs: 15000, business: 0, others: 0, lifeInsuranceCashValue: 12000, unitTrust: 30000, stock: 90000 },
    liabilities: { mortgage: 420000, automobileLoan: 35000, educationLoan: 0, creditLoan: 2000, others: 0 },
    insurance: { deathCoverage: 200000, tpdCoverage: 150000, criticalIllnessCoverage: 100000, hospitalisationPlan: true },
  },
  '2': {
    includeNetWorth: true,
    includeCashFlow: true,
    income: { employment: 78000, commission: 0, business: 0, investmentIncome: 0, dividends: 0, rental: 0, others: 0 },
    expenses: { liabilities: 0, insurancePremiums: 3000, cpf: 15600, debtRepayment: 6000, rental: 18000, food: 0, transport: 0, shopping: 0, personal: 18000, dependent: 0, incomeTax: 4200, others: 2400 },
    assets: { cashSavings: 65000, propertyValue: 0, automobile: 0, cpfOA: 55000, cpfSA: 30000, cpfRA: 0, cpfMA: 18000, srs: 0, business: 0, others: 0, lifeInsuranceCashValue: 0, unitTrust: 40000, stock: 40000 },
    liabilities: { mortgage: 0, automobileLoan: 0, educationLoan: 15000, creditLoan: 3500, others: 0 },
    insurance: { deathCoverage: 100000, tpdCoverage: 100000, criticalIllnessCoverage: 50000, hospitalisationPlan: true },
  },
  '3': {
    includeNetWorth: true,
    includeCashFlow: true,
    income: { employment: 180000, commission: 0, business: 36000, investmentIncome: 0, dividends: 8000, rental: 24000, others: 0 },
    expenses: { liabilities: 0, insurancePremiums: 9600, cpf: 0, debtRepayment: 42000, rental: 0, food: 0, transport: 0, shopping: 0, personal: 42000, dependent: 24000, incomeTax: 22000, others: 6000 },
    assets: { cashSavings: 120000, propertyValue: 1200000, automobile: 120000, cpfOA: 150000, cpfSA: 75000, cpfRA: 0, cpfMA: 45000, srs: 40000, business: 200000, others: 0, lifeInsuranceCashValue: 35000, unitTrust: 150000, stock: 200000 },
    liabilities: { mortgage: 680000, automobileLoan: 60000, educationLoan: 0, creditLoan: 5000, others: 0 },
    insurance: { deathCoverage: 500000, tpdCoverage: 300000, criticalIllnessCoverage: 200000, hospitalisationPlan: true },
  },
  '4': {
    includeNetWorth: true,
    includeCashFlow: true,
    income: { employment: 84000, commission: 0, business: 0, investmentIncome: 0, dividends: 1200, rental: 0, others: 2400 },
    expenses: { liabilities: 0, insurancePremiums: 3600, cpf: 16800, debtRepayment: 14400, rental: 0, food: 0, transport: 0, shopping: 0, personal: 21600, dependent: 9000, incomeTax: 4800, others: 3000 },
    assets: { cashSavings: 38000, propertyValue: 480000, automobile: 25000, cpfOA: 62000, cpfSA: 35000, cpfRA: 0, cpfMA: 22000, srs: 0, business: 0, others: 0, lifeInsuranceCashValue: 8000, unitTrust: 20000, stock: 35000 },
    liabilities: { mortgage: 310000, automobileLoan: 0, educationLoan: 8000, creditLoan: 1500, others: 0 },
    insurance: { deathCoverage: 150000, tpdCoverage: 100000, criticalIllnessCoverage: 75000, hospitalisationPlan: false },
  },
};

export const mockNeedsAnalyses: Record<string, NeedsAnalysis> = {
  '1': {
    protection: { annualIncome: 102000, replacementYears: 10, inflationRate: 4, finalExpenses: 20000, otherExpenses: 0 },
    retirement: { targetRetirementAge: 65, monthlyRetirementIncome: 5000, retirementDuration: 20, inflationRate: 3, roiRate: 5 },
  },
  '2': {
    protection: { annualIncome: 80000, replacementYears: 10, inflationRate: 4, finalExpenses: 20000, otherExpenses: 0 },
    retirement: { targetRetirementAge: 62, monthlyRetirementIncome: 4000, retirementDuration: 23, inflationRate: 3, roiRate: 5 },
  },
  '3': {
    protection: { annualIncome: 200000, replacementYears: 10, inflationRate: 4, finalExpenses: 25000, otherExpenses: 0 },
    retirement: { targetRetirementAge: 60, monthlyRetirementIncome: 8000, retirementDuration: 25, inflationRate: 3, roiRate: 5 },
  },
  '4': {
    protection: { annualIncome: 96000, replacementYears: 10, inflationRate: 4, finalExpenses: 20000, otherExpenses: 0 },
    retirement: { targetRetirementAge: 65, monthlyRetirementIncome: 4500, retirementDuration: 20, inflationRate: 3, roiRate: 5 },
  },
};
