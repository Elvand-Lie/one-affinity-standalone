import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ReportInputTab from '../ReportInputTab';
import { FinancialSnapshot, NeedsAnalysis } from '@/lib/mock-data';

const initialSnapshot: FinancialSnapshot = {
    includeNetWorth: true,
    includeCashFlow: true,
    income: {
        employment: 60000,
        commission: 0,
        business: 0,
        investmentIncome: 0,
        dividends: 0,
        rental: 0,
        others: 0,
    },
    expenses: {
        liabilities: 0,
        insurancePremiums: 3000,
        cpf: 12000,
        debtRepayment: 0,
        rental: 0,
        food: 6000,
        transport: 2400,
        shopping: 1200,
        personal: 2400,
        dependent: 0,
        incomeTax: 2000,
        others: 0,
    },
    assets: {
        cashSavings: 50000,
        propertyValue: 500000,
        automobile: 0,
        cpfOA: 30000,
        cpfSA: 20000,
        cpfRA: 0,
        cpfMA: 10000,
        srs: 0,
        business: 0,
        others: 0,
        lifeInsuranceCashValue: 5000,
        unitTrust: 0,
        stock: 10000,
    },
    liabilities: {
        mortgage: 300000,
        automobileLoan: 0,
        educationLoan: 0,
        creditLoan: 0,
        others: 0,
    },
    insurance: {
        deathCoverage: 200000,
        tpdCoverage: 200000,
        criticalIllnessCoverage: 100000,
        hospitalisationPlan: true,
    },
    inputMode: 'detailed',
};

const initialAnalysis: NeedsAnalysis = {
    protection: {
        annualIncome: 60000,
        replacementYears: 10,
        inflationRate: 2,
        finalExpenses: 20000,
        otherExpenses: 0,
        hasISP: 'yes',
        hasPA: 'yes',
    },
    retirement: {
        targetRetirementAge: 65,
        monthlyRetirementIncome: 3000,
        retirementDuration: 20,
        inflationRate: 2,
        roiRate: 4,
    },
};

describe('ReportInputTab Accordion Toggle Behavior', () => {
    const defaultProps = {
        snapshot: initialSnapshot,
        analysis: initialAnalysis,
        clientDob: '1990-01-01',
        notes: 'Initial consultation notes',
        onSnapshotChange: jest.fn(),
        onAnalysisChange: jest.fn(),
        onNotesChange: jest.fn(),
    };

    const getChevronForHeading = (headingName: string) => {
        const headingEl = screen.getByRole('heading', { name: headingName });
        let container: HTMLElement | null = headingEl.parentElement;
        while (container && !container.classList.contains('select-none')) {
            container = container.parentElement;
        }
        if (!container) {
            throw new Error(`Header container for heading "${headingName}" not found`);
        }
        return container.querySelector('button[aria-label="Expand section"], button[aria-label="Collapse section"]') as HTMLButtonElement;
    };

    it('1 & 2: Cash Flow header and chevron expand/collapse section independently', () => {
        render(<ReportInputTab {...defaultProps} />);

        // Cash Flow starts open by default
        expect(screen.getByText('Monthly Income')).toBeInTheDocument();

        // 1. Cash Flow header click collapses
        const header = screen.getByRole('heading', { name: 'Cash Flow' });
        fireEvent.click(header);
        expect(screen.queryByText('Monthly Income')).not.toBeInTheDocument();

        // 2. Cash Flow chevron click expands
        const chevron = getChevronForHeading('Cash Flow');
        fireEvent.click(chevron);
        expect(screen.getByText('Monthly Income')).toBeInTheDocument();
    });

    it('3 & 4: Net Worth header and chevron expand/collapse section independently', () => {
        render(<ReportInputTab {...defaultProps} />);

        expect(screen.queryByText('Total Assets')).not.toBeInTheDocument();

        // 3. Net Worth header click expands
        const header = screen.getByRole('heading', { name: 'Net Worth' });
        fireEvent.click(header);
        expect(screen.getByText('Total Assets')).toBeInTheDocument();

        // 4. Net Worth chevron click collapses
        const chevron = getChevronForHeading('Net Worth');
        fireEvent.click(chevron);
        expect(screen.queryByText('Total Assets')).not.toBeInTheDocument();
    });

    it('5 & 6: Retirement Planning header and chevron expand/collapse section independently without double-toggle', () => {
        render(<ReportInputTab {...defaultProps} />);

        expect(screen.queryByText('Projected Retirement Age')).not.toBeInTheDocument();

        // 5. Retirement header click expands
        const header = screen.getByRole('heading', { name: 'Retirement Planning' });
        fireEvent.click(header);
        expect(screen.getByText('Projected Retirement Age')).toBeInTheDocument();

        // Collapse via header
        fireEvent.click(header);
        expect(screen.queryByText('Projected Retirement Age')).not.toBeInTheDocument();

        // 6. Retirement chevron click expands (must toggle ONCE, not double-toggle back to collapsed)
        const chevron = getChevronForHeading('Retirement Planning');
        fireEvent.click(chevron);
        expect(screen.getByText('Projected Retirement Age')).toBeInTheDocument();
    });

    it('7 & 8: Protection & Insurance header and chevron expand/collapse section independently without double-toggle', () => {
        render(<ReportInputTab {...defaultProps} />);

        expect(screen.queryByText('Protection Needs Analysis')).not.toBeInTheDocument();

        // 7. Protection header click expands
        const header = screen.getByRole('heading', { name: 'Protection & Insurance' });
        fireEvent.click(header);
        expect(screen.getByText('Protection Needs Analysis')).toBeInTheDocument();

        // Collapse via header
        fireEvent.click(header);
        expect(screen.queryByText('Protection Needs Analysis')).not.toBeInTheDocument();

        // 8. Protection chevron click expands (must toggle ONCE)
        const chevron = getChevronForHeading('Protection & Insurance');
        fireEvent.click(chevron);
        expect(screen.getByText('Protection Needs Analysis')).toBeInTheDocument();
    });

    it('9 & 10: Current Plans & Policies header and chevron expand/collapse section independently without double-toggle', () => {
        render(<ReportInputTab {...defaultProps} />);

        expect(screen.queryAllByRole('button', { name: 'Add Plan' }).length).toBe(0);

        // 9. Current Plans header click expands
        const header = screen.getByRole('heading', { name: 'Current Plans & Policies' });
        fireEvent.click(header);
        expect(screen.getAllByRole('button', { name: 'Add Plan' }).length).toBeGreaterThan(0);

        // 10. Current Plans chevron click collapses (must toggle ONCE)
        const chevron = getChevronForHeading('Current Plans & Policies');
        fireEvent.click(chevron);
        expect(screen.queryAllByRole('button', { name: 'Add Plan' }).length).toBe(0);
    });

    it('11 & 12: Consultant Notes header and chevron expand/collapse section independently without double-toggle', () => {
        render(<ReportInputTab {...defaultProps} />);

        expect(screen.queryByPlaceholderText(/E.g. Client is interested in increasing CPF top-ups/i)).not.toBeInTheDocument();

        // 11. Consultant Notes header click expands
        const header = screen.getByRole('heading', { name: 'Consultant Notes' });
        fireEvent.click(header);
        expect(screen.getByPlaceholderText(/E.g. Client is interested in increasing CPF top-ups/i)).toBeInTheDocument();

        // 12. Consultant Notes chevron click collapses (must toggle ONCE)
        const chevron = getChevronForHeading('Consultant Notes');
        fireEvent.click(chevron);
        expect(screen.queryByPlaceholderText(/E.g. Client is interested in increasing CPF top-ups/i)).not.toBeInTheDocument();
    });

    it('expands all sections on Expand All click and collapses all on Collapse All click', () => {
        render(<ReportInputTab {...defaultProps} />);

        const expandAllBtn = screen.getByText('Expand All');
        fireEvent.click(expandAllBtn);

        expect(screen.getByText('Monthly Income')).toBeInTheDocument();
        expect(screen.getByText('Total Assets')).toBeInTheDocument();
        expect(screen.getByText('Projected Retirement Age')).toBeInTheDocument();
        expect(screen.getByText('Protection Needs Analysis')).toBeInTheDocument();
        expect(screen.getAllByRole('button', { name: 'Add Plan' }).length).toBeGreaterThan(0);
        expect(screen.getByPlaceholderText(/E.g. Client is interested in increasing CPF top-ups/i)).toBeInTheDocument();

        const collapseAllBtn = screen.getByText('Collapse All');
        fireEvent.click(collapseAllBtn);

        expect(screen.queryByText('Monthly Income')).not.toBeInTheDocument();
        expect(screen.queryByText('Total Assets')).not.toBeInTheDocument();
        expect(screen.queryByText('Projected Retirement Age')).not.toBeInTheDocument();
        expect(screen.queryByText('Protection Needs Analysis')).not.toBeInTheDocument();
        expect(screen.queryAllByRole('button', { name: 'Add Plan' }).length).toBe(0);
        expect(screen.queryByPlaceholderText(/E.g. Client is interested in increasing CPF top-ups/i)).not.toBeInTheDocument();
    });

    it('preserves entered form state when collapsing and re-expanding', () => {
        const onNotesChange = jest.fn();
        const { rerender } = render(<ReportInputTab {...defaultProps} onNotesChange={onNotesChange} />);

        // Expand Consultant Notes
        const header = screen.getByRole('heading', { name: 'Consultant Notes' });
        fireEvent.click(header);

        const textarea = screen.getByPlaceholderText(/E.g. Client is interested in increasing CPF top-ups/i);
        fireEvent.change(textarea, { target: { value: 'Updated notes state test' } });
        expect(onNotesChange).toHaveBeenCalledWith('Updated notes state test');

        // Re-render with updated notes prop
        rerender(<ReportInputTab {...defaultProps} notes="Updated notes state test" onNotesChange={onNotesChange} />);

        // Collapse section
        fireEvent.click(header);
        expect(screen.queryByPlaceholderText(/E.g. Client is interested in increasing CPF top-ups/i)).not.toBeInTheDocument();

        // Re-expand section
        fireEvent.click(header);
        const reExpandedTextarea = screen.getByPlaceholderText(/E.g. Client is interested in increasing CPF top-ups/i) as HTMLTextAreaElement;
        expect(reExpandedTextarea.value).toBe('Updated notes state test');
    });
});
