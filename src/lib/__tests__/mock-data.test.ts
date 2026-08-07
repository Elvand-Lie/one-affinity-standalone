import {
  mockClients,
  mockFinancialSnapshots,
  mockNeedsAnalyses,
} from '../mock-data';
import type { Client, FinancialSnapshot, NeedsAnalysis } from '../mock-data';

describe('Mock Data Integrity', () => {
  describe('mockClients', () => {
    it('contains 4 clients', () => {
      expect(mockClients).toHaveLength(4);
    });

    it('has unique IDs', () => {
      const ids = mockClients.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('all clients have required fields', () => {
      mockClients.forEach((client: Client) => {
        expect(client.id).toBeTruthy();
        expect(client.name).toBeTruthy();
        expect(client.dob).toBeTruthy();
        expect(['Male', 'Female']).toContain(client.gender);
        expect(['Single', 'Married', 'Divorced', 'Widowed']).toContain(client.maritalStatus);
        expect(client.dependants).toBeGreaterThanOrEqual(0);
        expect(client.occupation).toBeTruthy();
        expect(['Employed', 'Self-Employed', 'Others']).toContain(client.employmentType);
        expect(typeof client.smoker).toBe('boolean');
        expect(['Active', 'Archived']).toContain(client.status);
      });
    });

    it('all DOBs are valid date strings', () => {
      mockClients.forEach((client) => {
        const date = new Date(client.dob);
        expect(date.toString()).not.toBe('Invalid Date');
      });
    });
  });

  describe('mockFinancialSnapshots', () => {
    it('has a snapshot for every client', () => {
      mockClients.forEach((client) => {
        expect(mockFinancialSnapshots[client.id]).toBeDefined();
      });
    });

    it('all income values are non-negative', () => {
      Object.values(mockFinancialSnapshots).forEach((snapshot: FinancialSnapshot) => {
        expect(snapshot.income.employment).toBeGreaterThanOrEqual(0);
        expect(snapshot.income.business).toBeGreaterThanOrEqual(0);
        expect(snapshot.income.investmentIncome).toBeGreaterThanOrEqual(0);
        expect(snapshot.income.dividends).toBeGreaterThanOrEqual(0);
        expect(snapshot.income.rental).toBeGreaterThanOrEqual(0);
        expect(snapshot.income.others).toBeGreaterThanOrEqual(0);
      });
    });

    it('all expense values are non-negative', () => {
      Object.values(mockFinancialSnapshots).forEach((snapshot: FinancialSnapshot) => {
        Object.values(snapshot.expenses).forEach((v) => expect(v).toBeGreaterThanOrEqual(0));
      });
    });

    it('include toggles are booleans', () => {
      Object.values(mockFinancialSnapshots).forEach((snapshot: FinancialSnapshot) => {
        expect(typeof snapshot.includeNetWorth).toBe('boolean');
        expect(typeof snapshot.includeCashFlow).toBe('boolean');
      });
    });

    it('all asset values are non-negative', () => {
      Object.values(mockFinancialSnapshots).forEach((snapshot: FinancialSnapshot) => {
        expect(snapshot.assets.cashSavings).toBeGreaterThanOrEqual(0);
        expect(snapshot.assets.propertyValue).toBeGreaterThanOrEqual(0);
        expect(snapshot.assets.automobile).toBeGreaterThanOrEqual(0);
        expect(snapshot.assets.cpfOA).toBeGreaterThanOrEqual(0);
        expect(snapshot.assets.cpfSA).toBeGreaterThanOrEqual(0);
        expect(snapshot.assets.cpfRA).toBeGreaterThanOrEqual(0);
        expect(snapshot.assets.cpfMA).toBeGreaterThanOrEqual(0);
        expect(snapshot.assets.srs).toBeGreaterThanOrEqual(0);
        expect(snapshot.assets.business).toBeGreaterThanOrEqual(0);
        expect(snapshot.assets.lifeInsuranceCashValue).toBeGreaterThanOrEqual(0);
        expect(snapshot.assets.unitTrust).toBeGreaterThanOrEqual(0);
        expect(snapshot.assets.stock).toBeGreaterThanOrEqual(0);
      });
    });

    it('all liability values are non-negative', () => {
      Object.values(mockFinancialSnapshots).forEach((snapshot: FinancialSnapshot) => {
        expect(snapshot.liabilities.mortgage).toBeGreaterThanOrEqual(0);
        expect(snapshot.liabilities.automobileLoan).toBeGreaterThanOrEqual(0);
        expect(snapshot.liabilities.educationLoan).toBeGreaterThanOrEqual(0);
        expect(snapshot.liabilities.creditLoan).toBeGreaterThanOrEqual(0);
        expect(snapshot.liabilities.others).toBeGreaterThanOrEqual(0);
      });
    });

    it('all insurance coverage values are non-negative', () => {
      Object.values(mockFinancialSnapshots).forEach((snapshot: FinancialSnapshot) => {
        expect(snapshot.insurance.deathCoverage).toBeGreaterThanOrEqual(0);
        expect(snapshot.insurance.tpdCoverage).toBeGreaterThanOrEqual(0);
        expect(snapshot.insurance.criticalIllnessCoverage).toBeGreaterThanOrEqual(0);
        expect(typeof snapshot.insurance.hospitalisationPlan).toBe('boolean');
      });
    });
  });

  describe('mockNeedsAnalyses', () => {
    it('has an analysis for every client', () => {
      mockClients.forEach((client) => {
        expect(mockNeedsAnalyses[client.id]).toBeDefined();
      });
    });

    it('replacement years is positive for all clients', () => {
      Object.values(mockNeedsAnalyses).forEach((analysis: NeedsAnalysis) => {
        expect(analysis.protection.replacementYears).toBeGreaterThan(0);
      });
    });

    it('retirement age is realistic (50-70)', () => {
      Object.values(mockNeedsAnalyses).forEach((analysis: NeedsAnalysis) => {
        expect(analysis.retirement.targetRetirementAge).toBeGreaterThanOrEqual(50);
        expect(analysis.retirement.targetRetirementAge).toBeLessThanOrEqual(70);
      });
    });

    it('inflation rate is a reasonable percentage (0-10)', () => {
      Object.values(mockNeedsAnalyses).forEach((analysis: NeedsAnalysis) => {
        expect(analysis.retirement.inflationRate).toBeGreaterThanOrEqual(0);
        expect(analysis.retirement.inflationRate).toBeLessThanOrEqual(10);
      });
    });
  });
});
