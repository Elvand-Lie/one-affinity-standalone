import {
  calculateProtectionNeed,
  calculateRetirementCorpus,
  calculateGaps,
  formatCurrency,
  getAge,
} from '../calculations';
import type { FinancialSnapshot, NeedsAnalysis } from '../mock-data';

// ─── Test Fixtures ───────────────────────────────────────────────────────────

const sampleSnapshot: FinancialSnapshot = {
  includeNetWorth: true,
  includeCashFlow: true,
  // Annual income — employment 102,000 keeps income replacement at 102,000 × 10 = 1,020,000
  income: { employment: 102000, commission: 0, business: 0, investmentIncome: 0, dividends: 2400, rental: 0, others: 6000 },
  // Annual expenses
  expenses: { liabilities: 0, insurancePremiums: 4800, cpf: 20400, debtRepayment: 18000, rental: 0, food: 0, transport: 0, shopping: 0, personal: 24000, dependent: 12000, incomeTax: 7000, others: 3600 },
  assets: {
    cashSavings: 45000,
    propertyValue: 650000,
    automobile: 0,
    cpfOA: 85000,
    cpfSA: 42000,
    cpfRA: 0,
    cpfMA: 28000,
    srs: 0,
    business: 0,
    others: 0,
    lifeInsuranceCashValue: 0,
    // unitTrust 120,000 keeps investable assets at 45k + 120k + 85k + 42k = 292,000
    unitTrust: 120000,
    stock: 0,
  },
  liabilities: {
    mortgage: 420000,
    automobileLoan: 35000,
    educationLoan: 0,
    creditLoan: 2000,
    others: 0,
  },
  insurance: {
    deathCoverage: 200000,
    tpdCoverage: 150000,
    criticalIllnessCoverage: 100000,
    hospitalisationPlan: true,
  },
};

const sampleAnalysis: NeedsAnalysis = {
  protection: {
    annualIncome: 102000,
    replacementYears: 10,
    inflationRate: 4,
    finalExpenses: 20000,
    otherExpenses: 5000,
  },
  retirement: {
    targetRetirementAge: 65,
    monthlyRetirementIncome: 5000,
    retirementDuration: 20,
    inflationRate: 3,
    roiRate: 5,
  },
};

// ─── calculateProtectionNeed ─────────────────────────────────────────────────

describe('calculateProtectionNeed', () => {
  // base = 102000 * 10 * 1.04 = 1,060,800
  const base = 102000 * 10 * 1.04;

  it('derives base = annualIncome × years × (1 + inflation)', () => {
    const result = calculateProtectionNeed(sampleSnapshot, sampleAnalysis);
    expect(result.inflationMultiplier).toBeCloseTo(1.04, 5);
    expect(result.tpdSA).toBeCloseTo(base, 2);
  });

  it('computes Death SA = base + final + other expenses', () => {
    const result = calculateProtectionNeed(sampleSnapshot, sampleAnalysis);
    expect(result.deathSA).toBeCloseTo(base + 20000 + 5000, 2);
  });

  it('computes TPD SA = base', () => {
    const result = calculateProtectionNeed(sampleSnapshot, sampleAnalysis);
    expect(result.tpdSA).toBeCloseTo(base, 2);
  });

  it('computes CI SA = base × 1.05 (medical inflation)', () => {
    const result = calculateProtectionNeed(sampleSnapshot, sampleAnalysis);
    expect(result.criticalIllnessSA).toBeCloseTo(base * 1.05, 2);
  });

  it('computes Disability Income SA = AI × INF × 1.05 ÷ 12 (monthly)', () => {
    const result = calculateProtectionNeed(sampleSnapshot, sampleAnalysis);
    // New formula: annualIncome × infl × 1.05 ÷ 12 (no years multiplier)
    const ai = sampleAnalysis.protection.annualIncome || 0;
    const infl = 1 + (sampleAnalysis.protection.inflationRate || 0) / 100;
    expect(result.disabilityIncomeSA).toBeCloseTo((ai * infl * 1.05) / 12, 2);
  });

  it('treats Personal Accident SA same as Death SA', () => {
    const result = calculateProtectionNeed(sampleSnapshot, sampleAnalysis);
    expect(result.accidentalSA).toBe(result.deathSA);
  });

  it('uses Death SA as the aggregate totalNeed', () => {
    const result = calculateProtectionNeed(sampleSnapshot, sampleAnalysis);
    expect(result.totalNeed).toBe(result.deathSA);
  });

  it('falls back to snapshot income when annualIncome is 0', () => {
    const noIncome: NeedsAnalysis = {
      ...sampleAnalysis,
      protection: { ...sampleAnalysis.protection, annualIncome: 0 },
    };
    const result = calculateProtectionNeed(sampleSnapshot, noIncome);
    // falls back to totalAnnualIncome (102000+2400+6000=110400) or employment
    expect(result.annualIncome).toBeGreaterThan(0);
  });

  it('handles zero replacement years', () => {
    const zeroYears: NeedsAnalysis = {
      ...sampleAnalysis,
      protection: { ...sampleAnalysis.protection, replacementYears: 0 },
    };
    const result = calculateProtectionNeed(sampleSnapshot, zeroYears);
    expect(result.tpdSA).toBe(0);
    expect(result.deathSA).toBe(20000 + 5000);
  });
});

// ─── calculateRetirementCorpus ───────────────────────────────────────────────

describe('calculateRetirementCorpus', () => {
  it('calculates years to retirement', () => {
    const result = calculateRetirementCorpus(sampleAnalysis, 40);
    expect(result.yearsToRetirement).toBe(25); // 65 - 40
  });

  it('adjusts monthly income for inflation', () => {
    const result = calculateRetirementCorpus(sampleAnalysis, 40);
    // 5000 * (1.03)^25
    const expected = 5000 * Math.pow(1.03, 25);
    expect(result.monthlyIncomeAdjusted).toBeCloseTo(expected, 2);
  });

  it('calculates total corpus needed using PV of annuity', () => {
    const result = calculateRetirementCorpus(sampleAnalysis, 40);
    const inflated = 5000 * Math.pow(1.03, 25);
    const annualNeed = inflated * 12;
    const roiRate = 0.05;
    const expected = annualNeed * ((1 - Math.pow(1 + roiRate, -20)) / roiRate);
    expect(result.totalCorpusNeeded).toBeCloseTo(expected, 2);
  });

  it('handles already at retirement age', () => {
    const result = calculateRetirementCorpus(sampleAnalysis, 65);
    expect(result.yearsToRetirement).toBe(0);
    // (1.03)^0 = 1, so no inflation adjustment
    expect(result.monthlyIncomeAdjusted).toBe(5000);
  });

  it('handles past retirement age (clamped to 0)', () => {
    const result = calculateRetirementCorpus(sampleAnalysis, 70);
    expect(result.yearsToRetirement).toBe(0);
  });

  it('handles zero inflation rate', () => {
    const zeroInflation: NeedsAnalysis = {
      ...sampleAnalysis,
      retirement: { ...sampleAnalysis.retirement, inflationRate: 0 },
    };
    const result = calculateRetirementCorpus(zeroInflation, 40);
    expect(result.monthlyIncomeAdjusted).toBe(5000);
    // With 5% ROI still applied, corpus uses PV of annuity
    const annualNeed = 5000 * 12;
    const roiRate = 0.05;
    const expected = annualNeed * ((1 - Math.pow(1 + roiRate, -20)) / roiRate);
    expect(result.totalCorpusNeeded).toBeCloseTo(expected, 2);
  });
});

// ─── calculateGaps ───────────────────────────────────────────────────────────

describe('calculateGaps', () => {
  const base = 102000 * 10 * 1.04;
  const deathSA = base + 20000 + 5000;

  it('returns a positive protection gap when need exceeds coverage', () => {
    const result = calculateGaps(sampleSnapshot, sampleAnalysis, 40);
    // totalNeed = deathSA; currentCoverage = 200k + 150k + 100k = 450,000 (legacy fallback)
    expect(result.protectionGap).toBeCloseTo(deathSA - 450000, 2);
    expect(result.protectionGap).toBeGreaterThan(0);
  });

  it('sums current coverage from death + TPD + CI (legacy fallback)', () => {
    const result = calculateGaps(sampleSnapshot, sampleAnalysis, 40);
    expect(result.currentCoverage).toBe(450000);
  });

  it('sums investable assets from cash + investments + CPF OA + SA', () => {
    const result = calculateGaps(sampleSnapshot, sampleAnalysis, 40);
    // 45000 + 120000 + 85000 + 42000 = 292,000
    expect(result.currentInvestableAssets).toBe(292000);
  });

  it('calculates retirement gap correctly', () => {
    const result = calculateGaps(sampleSnapshot, sampleAnalysis, 40);
    const inflated = 5000 * Math.pow(1.03, 25);
    const annualNeed = inflated * 12;
    const roiRate = 0.05;
    const corpusNeeded = annualNeed * ((1 - Math.pow(1 + roiRate, -20)) / roiRate);
    expect(result.retirementGap).toBeCloseTo(corpusNeeded - 292000, 0);
  });

  it('returns negative gap (surplus) when coverage exceeds need', () => {
    const heavilyCovered: FinancialSnapshot = {
      ...sampleSnapshot,
      insurance: {
        deathCoverage: 5000000,
        tpdCoverage: 5000000,
        criticalIllnessCoverage: 5000000,
        hospitalisationPlan: true,
      },
    };
    const result = calculateGaps(heavilyCovered, sampleAnalysis, 40);
    expect(result.protectionGap).toBeLessThan(0);
  });

  it('includes correct breakdown structures', () => {
    const result = calculateGaps(sampleSnapshot, sampleAnalysis, 40);
    expect(result.protectionBreakdown).toHaveProperty('deathSA');
    expect(result.protectionBreakdown).toHaveProperty('tpdSA');
    expect(result.protectionBreakdown).toHaveProperty('criticalIllnessSA');
    expect(result.protectionBreakdown).toHaveProperty('disabilityIncomeSA');
    expect(result.protectionBreakdown).toHaveProperty('accidentalSA');
    expect(result.protectionBreakdown).toHaveProperty('totalNeed');
    expect(result.retirementBreakdown).toHaveProperty('totalCorpusNeeded');
    expect(result.retirementBreakdown).toHaveProperty('monthlyIncomeAdjusted');
    expect(result.retirementBreakdown).toHaveProperty('yearsToRetirement');
  });
});

// ─── formatCurrency ──────────────────────────────────────────────────────────

describe('formatCurrency', () => {
  it('formats millions with M suffix', () => {
    expect(formatCurrency(1500000)).toBe('$1.50M');
    expect(formatCurrency(2000000)).toBe('$2.00M');
  });

  it('formats exactly 1 million', () => {
    expect(formatCurrency(1000000)).toBe('$1.00M');
  });

  it('formats values under 1 million as currency', () => {
    const result = formatCurrency(45000);
    expect(result).toMatch(/45,000/);
  });

  it('handles zero', () => {
    const result = formatCurrency(0);
    expect(result).toMatch(/0/);
  });

  it('formats negative millions', () => {
    expect(formatCurrency(-1500000)).toBe('$-1.50M');
  });

  it('formats negative values under 1 million', () => {
    const result = formatCurrency(-500);
    expect(result).toMatch(/500/);
  });
});

// ─── getAge ──────────────────────────────────────────────────────────────────

describe('getAge', () => {
  it('calculates age for a past birthday this year', () => {
    const now = new Date();
    const year = now.getFullYear() - 30;
    const month = String(now.getMonth()).padStart(2, '0'); // 0-indexed, so month already passed
    const dob = `${year}-${month}-01`;
    const age = getAge(dob);
    expect(age).toBeGreaterThanOrEqual(30);
    expect(age).toBeLessThanOrEqual(31);
  });

  it('returns 0 for someone born today', () => {
    const now = new Date();
    const dob = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    expect(getAge(dob)).toBe(0);
  });

  it('handles birthday not yet reached this year', () => {
    const now = new Date();
    // Set DOB to 40 years ago but 6 months in the future
    let futureMonth = now.getMonth() + 7; // 0-indexed + 6 months ahead
    let year = now.getFullYear() - 40;
    if (futureMonth > 12) {
      futureMonth -= 12;
      year += 1; // would be next year, so effectively 39 years ago
    }
    const dob = `${year}-${String(futureMonth).padStart(2, '0')}-15`;
    const age = getAge(dob);
    // Should be 39 because birthday hasn't happened yet
    expect(age).toBe(39);
  });

  it('returns correct age for known DOB', () => {
    // Tan Wei Ming: 1985-03-15
    const age = getAge('1985-03-15');
    const now = new Date();
    const expectedAge = now.getFullYear() - 1985 -
      (now.getMonth() < 2 || (now.getMonth() === 2 && now.getDate() < 15) ? 1 : 0);
    expect(age).toBe(expectedAge);
  });
});
