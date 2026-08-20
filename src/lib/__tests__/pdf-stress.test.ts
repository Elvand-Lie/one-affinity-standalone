/**
 * @jest-environment jsdom
 */
import { TextEncoder, TextDecoder } from 'util';
(global as unknown as Record<string, unknown>).TextEncoder = TextEncoder;
(global as unknown as Record<string, unknown>).TextDecoder = TextDecoder;

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { generatePDFReport } = require('../generate-pdf');
import type { Client, FinancialSnapshot, NeedsAnalysis } from '../mock-data';

const longClient: Client = {
    id: 'cli-stress-001',
    name: 'Dr. Alexander Bartholomew Montgomery-Wellington the Third, ESQ, B.Sc, M.Sc, Ph.D.',
    dob: '1980-05-15',
    gender: 'Male',
    smoker: true,
    maritalStatus: 'Married',
    dependants: 4,
    phone: '+65 9123 4567 / +65 6789 0123 / Ext 998877',
    email: 'alexander.bartholomew.montgomery.wellington@international-wealth-advisors-global.co.sg',
    occupation: 'Senior Executive Vice President of International Wealth Management & Strategic Global Risk Portfolio Advisory Services',
    employmentType: 'Self-Employed / Managing Director / Senior Founding Advisory Partner',
    annualIncome: 350000,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-08-20T00:00:00Z',
};

const extremeSnapshot: FinancialSnapshot = {
    includeNetWorth: true,
    includeCashFlow: true,
    income: {
        employment: 250000,
        commission: 45000,
        business: 60000,
        investmentIncome: 35000,
        dividends: 20000,
        rental: 48000,
        others: 12000,
    },
    expenses: {
        liabilities: 60000,
        insurancePremiums: 24000,
        cpf: 35000,
        debtRepayment: 48000,
        rental: 0,
        food: 36000,
        transport: 18000,
        shopping: 24000,
        personal: 30000,
        dependent: 36000,
        incomeTax: 45000,
        others: 12000,
    },
    assets: {
        cashSavings: 150000,
        propertyValue: 2500000,
        automobile: 180000,
        cpfOA: 320000,
        cpfSA: 180000,
        cpfRA: 0,
        cpfMA: 68000,
        srs: 85000,
        business: 500000,
        others: 75000,
        lifeInsuranceCashValue: 120000,
        unitTrust: 250000,
        stock: 400000,
    },
    liabilities: {
        mortgage: 1200000,
        automobileLoan: 95000,
        educationLoan: 45000,
        creditLoan: 15000,
        others: 25000,
    },
    insurance: {
        deathCoverage: 500000,
        tpdCoverage: 300000,
        criticalIllnessCoverage: 200000,
        hospitalisationPlan: true,
    },
};

const extremeAnalysis: NeedsAnalysis = {
    protection: {
        deathNeed: 1500000,
        tpdNeed: 1000000,
        ciNeed: 500000,
        hasISP: 'yes',
        hasPA: 'no',
        hasDisabilityIncome: 'no',
    },
    retirement: {
        targetRetirementAge: 60,
        monthlyRetirementIncome: 12000,
        roiRate: 5,
        inflationRate: 2.5,
    },
};

const longNotes = {
    overview: 'Client requested an exhaustive, multi-faceted analysis of their global asset portfolio, international tax obligations, cross-border estate succession planning, complex multi-generational trust structures, private equity allocations, corporate dividend streams, secondary property mortgages, and retirement wealth preservation strategies across multiple jurisdictions.',
    protection: 'Detailed review of existing term life, universal life, critical illness riders, disability income protection, keyman insurance, personal accident, and private hospitalisation shield plans.',
    retirement: 'Comprehensive evaluation of target retirement corpus assuming inflation-adjusted living expenses, CPF LIFE ERS optimization, SRS contribution ceilings, annuity payouts, and balanced growth portfolios.',
    action: 'Immediate priority 1: Establish a dedicated regular savings investment plan allocating $4,500 monthly toward high-yield global equity funds. Priority 2: Execute an immediate policy endorsement to upgrade death and critical illness sum assured by $500,000 to cover expanding mortgage liabilities. Priority 3: Set up an annual portfolio rebalancing schedule with advisor.',
};

const longConsultant = 'Senior Vice President & Principal Financial Planner Professor Jonathan Christopher Sterling-Hawthorne';

import fs from 'fs';
import path from 'path';

describe('PDF Stress Test - Long Data & Boundary Compliance', () => {
    it('generates PDF without throwing and returns blob & filename', async () => {
        const result = generatePDFReport(
            longClient,
            extremeSnapshot,
            extremeAnalysis,
            longNotes,
            longConsultant,
            'Special high-net-worth client consultation notes'
        );
        expect(result.blob).toBeDefined();
        expect(result.filename).toContain('AP_Report_');

        // Convert arrayBuffer to Buffer and save to file for rendering QA
        const buffer = Buffer.from(result.arrayBuffer);
        const outputPath = path.join(process.cwd(), 'AP_Report_STRESS_TEST.pdf');
        fs.writeFileSync(outputPath, buffer);
        expect(fs.existsSync(outputPath)).toBe(true);
    });
});
