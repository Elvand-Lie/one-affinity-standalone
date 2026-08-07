import { SupabaseClient } from '@supabase/supabase-js';
import { Client, FinancialSnapshot, NeedsAnalysis, FactFind, emptySnapshot, emptyFactFind } from '@/lib/mock-data';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SupaClient = SupabaseClient<any>;

// ── Helpers: convert DB rows ↔ app types ──

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function dbClientToApp(row: any): Client {
    return {
        id: row.id,
        name: row.name,
        nric: row.nric || '',
        dob: row.dob,
        phone: row.phone || '',
        email: row.email || '',
        gender: row.gender || 'Male',
        maritalStatus: row.marital_status || 'Single',
        dependants: row.dependants || 0,
        occupation: row.occupation || '',
        employmentType: row.employment_type || 'Employed',
        smoker: row.smoker || false,
        status: row.status || 'Active',
        lastUpdated: row.updated_at ? new Date(row.updated_at).toISOString().split('T')[0] : '',
        createdAt: row.created_at ? new Date(row.created_at).toISOString().split('T')[0] : '',
    };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function dbSnapshotToApp(row: any): FinancialSnapshot {
    return {
        // Toggles — default ON when column is null (legacy rows)
        includeNetWorth: row.include_net_worth ?? true,
        includeCashFlow: row.include_cash_flow ?? true,
        income: {
            employment: Number(row.income_employment) || 0,
            commission: Number(row.income_commission) || 0,
            business: Number(row.income_business) || 0,
            investmentIncome: Number(row.income_investment) || 0,
            dividends: Number(row.income_dividends) || 0,
            rental: Number(row.income_rental) || 0,
            others: Number(row.income_others) || 0,
        },
        expenses: {
            liabilities: Number(row.exp_liabilities) || 0,
            insurancePremiums: Number(row.exp_insurance) || 0,
            cpf: Number(row.exp_cpf) || 0,
            debtRepayment: Number(row.exp_debt_repayment) || 0,
            rental: Number(row.exp_rental) || 0,
            food: Number(row.exp_food) || 0,
            transport: Number(row.exp_transport) || 0,
            shopping: Number(row.exp_shopping) || 0,
            personal: Number(row.exp_personal) || 0,
            dependent: Number(row.exp_dependent) || 0,
            incomeTax: Number(row.exp_income_tax) || 0,
            others: Number(row.exp_others) || 0,
        },
        assets: {
            cashSavings: Number(row.cash_savings) || 0,
            propertyValue: Number(row.property_value) || 0,
            automobile: Number(row.automobile) || 0,
            cpfOA: Number(row.cpf_oa) || 0,
            cpfSA: Number(row.cpf_sa) || 0,
            cpfRA: Number(row.cpf_ra) || 0,
            cpfMA: Number(row.cpf_ma) || 0,
            srs: Number(row.srs) || 0,
            business: Number(row.asset_business) || 0,
            others: Number(row.asset_others) || 0,
            lifeInsuranceCashValue: Number(row.life_insurance_cash_value) || 0,
            unitTrust: Number(row.unit_trust) || 0,
            stock: Number(row.stock) || 0,
        },
        liabilities: {
            mortgage: Number(row.mortgage) || 0,
            automobileLoan: Number(row.automobile_loan) || 0,
            educationLoan: Number(row.education_loan) || 0,
            creditLoan: Number(row.credit_loan) || 0,
            others: Number(row.liab_others) || 0,
        },
        assetNotes: (row.item_notes && row.item_notes.assets) || {},
        liabilityNotes: (row.item_notes && row.item_notes.liabilities) || {},
        expenseNotes: (row.item_notes && row.item_notes.expenses) || {},
        inputMode: (row.item_notes && row.item_notes.inputMode) === 'basic' ? 'basic' : 'detailed',
        insuranceMode: row.insurance_mode === 'complex' ? 'complex' : 'simple',
        insuranceNotes: (row.item_notes && row.item_notes.insurance) || {},
        insurancePolicies: Array.isArray(row.insurance_policies) ? row.insurance_policies : [],
        investmentPlans: Array.isArray(row.investment_plans) ? row.investment_plans : [],
        insurance: {
            deathCoverage: Number(row.death_coverage) || 0,
            tpdCoverage: Number(row.tpd_coverage) || 0,
            criticalIllnessCoverage: Number(row.critical_illness_coverage) || 0,
            hospitalisationPlan: row.hospitalisation_plan || false,
        },
    };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function dbAnalysisToApp(row: any): NeedsAnalysis {
    return {
        protection: {
            annualIncome: Number(row.annual_income) || 0,
            replacementYears: Number(row.replacement_years) || 10,
            inflationRate: Number(row.protection_inflation_rate) || 4,
            finalExpenses: Number(row.final_expenses) || 20000,
            otherExpenses: Number(row.other_expenses) || 0,
        },
        retirement: {
            targetRetirementAge: Number(row.target_retirement_age) || 65,
            monthlyRetirementIncome: Number(row.monthly_retirement_income) || 3000,
            retirementDuration: Number(row.retirement_duration) || 20,
            inflationRate: Number(row.inflation_rate) || 3,
            roiRate: Number(row.roi_rate) || 5,
        },
    };
}

// ── CRUD Operations ──

export async function getClients(supabase: SupaClient): Promise<Client[]> {
    const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('getClients error:', error.message);
        return [];
    }
    return (data || []).map(dbClientToApp);
}

export async function getClient(supabase: SupaClient, id: string): Promise<Client | null> {
    const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', id)
        .single();

    if (error) {
        if (error.code === 'PGRST116') return null; // not found
        throw error;
    }
    return data ? dbClientToApp(data) : null;
}

export async function createClient(
    supabase: SupaClient,
    client: Omit<Client, 'id' | 'lastUpdated' | 'createdAt'>,
    userId: string
): Promise<Client> {
    const { data, error } = await supabase
        .from('clients')
        .insert({
            user_id: userId,
            name: client.name,
            nric: client.nric || '',
            dob: client.dob,
            phone: client.phone,
            email: client.email || '',
            gender: client.gender,
            marital_status: client.maritalStatus,
            dependants: client.dependants,
            occupation: client.occupation,
            employment_type: client.employmentType,
            smoker: client.smoker,
            status: client.status || 'Active',
        })
        .select()
        .single();

    if (error) throw error;

    // Create default financial snapshot
    await supabase.from('financial_snapshots').insert({ client_id: data.id });
    // Create default needs analysis
    await supabase.from('needs_analyses').insert({ client_id: data.id });

    return dbClientToApp(data);
}

export async function updateClient(
    supabase: SupaClient,
    id: string,
    updates: Partial<Client>
): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dbUpdates: any = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.nric !== undefined) dbUpdates.nric = updates.nric;
    if (updates.dob !== undefined) dbUpdates.dob = updates.dob;
    if (updates.phone !== undefined) dbUpdates.phone = updates.phone;
    if (updates.email !== undefined) dbUpdates.email = updates.email;
    if (updates.gender !== undefined) dbUpdates.gender = updates.gender;
    if (updates.maritalStatus !== undefined) dbUpdates.marital_status = updates.maritalStatus;
    if (updates.dependants !== undefined) dbUpdates.dependants = updates.dependants;
    if (updates.occupation !== undefined) dbUpdates.occupation = updates.occupation;
    if (updates.employmentType !== undefined) dbUpdates.employment_type = updates.employmentType;
    if (updates.smoker !== undefined) dbUpdates.smoker = updates.smoker;
    if (updates.status !== undefined) dbUpdates.status = updates.status;

    const { error } = await supabase.from('clients').update(dbUpdates).eq('id', id);
    if (error) throw error;
}

export async function deleteClient(supabase: SupaClient, id: string): Promise<void> {
    const { error } = await supabase.from('clients').delete().eq('id', id);
    if (error) throw error;
}

// ── Financial Snapshot ──

const DEFAULT_SNAPSHOT: FinancialSnapshot = emptySnapshot();

export async function getSnapshot(supabase: SupaClient, clientId: string): Promise<FinancialSnapshot> {
    const { data, error } = await supabase
        .from('financial_snapshots')
        .select('*')
        .eq('client_id', clientId)
        .single();

    if (error) {
        if (error.code === 'PGRST116') return DEFAULT_SNAPSHOT;
        throw error;
    }
    return dbSnapshotToApp(data);
}

export async function updateSnapshot(
    supabase: SupaClient,
    clientId: string,
    snapshot: FinancialSnapshot
): Promise<void> {
    const { error } = await supabase
        .from('financial_snapshots')
        .update({
            include_net_worth: snapshot.includeNetWorth,
            include_cash_flow: snapshot.includeCashFlow,
            // Income (annual)
            income_employment: snapshot.income.employment,
            income_commission: snapshot.income.commission || 0,
            income_business: snapshot.income.business,
            income_investment: snapshot.income.investmentIncome,
            income_dividends: snapshot.income.dividends,
            income_rental: snapshot.income.rental,
            income_others: snapshot.income.others,
            // Expenses (annual)
            exp_liabilities: snapshot.expenses.liabilities,
            exp_insurance: snapshot.expenses.insurancePremiums,
            exp_cpf: snapshot.expenses.cpf,
            exp_debt_repayment: snapshot.expenses.debtRepayment,
            exp_rental: snapshot.expenses.rental,
            exp_food: snapshot.expenses.food || 0,
            exp_transport: snapshot.expenses.transport || 0,
            exp_shopping: snapshot.expenses.shopping || 0,
            exp_personal: snapshot.expenses.personal,
            exp_dependent: snapshot.expenses.dependent,
            exp_income_tax: snapshot.expenses.incomeTax,
            exp_others: snapshot.expenses.others,
            // Assets
            cash_savings: snapshot.assets.cashSavings,
            property_value: snapshot.assets.propertyValue,
            automobile: snapshot.assets.automobile,
            cpf_oa: snapshot.assets.cpfOA,
            cpf_sa: snapshot.assets.cpfSA,
            cpf_ra: snapshot.assets.cpfRA,
            cpf_ma: snapshot.assets.cpfMA,
            srs: snapshot.assets.srs,
            asset_business: snapshot.assets.business,
            asset_others: snapshot.assets.others,
            life_insurance_cash_value: snapshot.assets.lifeInsuranceCashValue,
            unit_trust: snapshot.assets.unitTrust,
            stock: snapshot.assets.stock,
            // Liabilities
            mortgage: snapshot.liabilities.mortgage,
            automobile_loan: snapshot.liabilities.automobileLoan,
            education_loan: snapshot.liabilities.educationLoan,
            credit_loan: snapshot.liabilities.creditLoan,
            liab_others: snapshot.liabilities.others,
            // Per-item notes (asset/liability/expense/insurance remarks)
            item_notes: {
                assets: snapshot.assetNotes || {},
                liabilities: snapshot.liabilityNotes || {},
                expenses: snapshot.expenseNotes || {},
                insurance: snapshot.insuranceNotes || {},
                inputMode: snapshot.inputMode || 'detailed',
            },
            insurance_mode: snapshot.insuranceMode || 'simple',
            // Current plans (multiple entries)
            insurance_policies: snapshot.insurancePolicies || [],
            investment_plans: snapshot.investmentPlans || [],
            // Insurance
            death_coverage: snapshot.insurance.deathCoverage,
            tpd_coverage: snapshot.insurance.tpdCoverage,
            critical_illness_coverage: snapshot.insurance.criticalIllnessCoverage,
            hospitalisation_plan: snapshot.insurance.hospitalisationPlan,
        })
        .eq('client_id', clientId);

    if (error) throw error;
}

// ── Needs Analysis ──

const DEFAULT_ANALYSIS: NeedsAnalysis = {
    protection: { annualIncome: 0, replacementYears: 10, inflationRate: 4, finalExpenses: 20000, otherExpenses: 0 },
    retirement: { targetRetirementAge: 65, monthlyRetirementIncome: 3000, retirementDuration: 20, inflationRate: 3, roiRate: 5 },
};

export async function getAnalysis(supabase: SupaClient, clientId: string): Promise<NeedsAnalysis> {
    const { data, error } = await supabase
        .from('needs_analyses')
        .select('*')
        .eq('client_id', clientId)
        .single();

    if (error) {
        if (error.code === 'PGRST116') return DEFAULT_ANALYSIS;
        throw error;
    }
    return dbAnalysisToApp(data);
}

export async function updateAnalysis(
    supabase: SupaClient,
    clientId: string,
    analysis: NeedsAnalysis
): Promise<void> {
    const { error } = await supabase
        .from('needs_analyses')
        .update({
            annual_income: analysis.protection.annualIncome,
            replacement_years: analysis.protection.replacementYears,
            protection_inflation_rate: analysis.protection.inflationRate,
            final_expenses: analysis.protection.finalExpenses,
            other_expenses: analysis.protection.otherExpenses,
            target_retirement_age: analysis.retirement.targetRetirementAge,
            monthly_retirement_income: analysis.retirement.monthlyRetirementIncome,
            retirement_duration: analysis.retirement.retirementDuration,
            inflation_rate: analysis.retirement.inflationRate,
            roi_rate: analysis.retirement.roiRate,
        })
        .eq('client_id', clientId);

    if (error) throw error;
}

// ── Fact Find (MAS KYC / FNA) ──

const DEFAULT_FACT_FIND: FactFind = emptyFactFind();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function dbFactFindToApp(row: any): FactFind {
    return {
        nationality: row.nationality || '',
        residencyStatus: row.residency_status || 'Citizen',
        isPEP: row.is_pep || false,
        sourceOfWealth: row.source_of_wealth || '',
        sourceOfIncome: row.source_of_income || '',
        investmentExperience: row.investment_experience || 'None',
        investmentHorizon: row.investment_horizon || 'Medium (3-10y)',
        riskTolerance: row.risk_tolerance || 'Balanced',
        riskScore: Number(row.risk_score) || 0,
        objectives: Array.isArray(row.objectives) ? row.objectives : [],
        objectivesNotes: row.objectives_notes || '',
        knowledgeAssessmentPassed: row.knowledge_assessment_passed || false,
        clientAcknowledged: row.client_acknowledged || false,
        advisoryBasis: row.advisory_basis || 'Advised',
    };
}

export async function getFactFind(supabase: SupaClient, clientId: string): Promise<FactFind> {
    const { data, error } = await supabase
        .from('fact_finds')
        .select('*')
        .eq('client_id', clientId)
        .single();

    if (error) {
        if (error.code === 'PGRST116') return DEFAULT_FACT_FIND;
        throw error;
    }
    return dbFactFindToApp(data);
}

export async function updateFactFind(
    supabase: SupaClient,
    clientId: string,
    factFind: FactFind
): Promise<void> {
    // Upsert: a fact find row may not exist yet for legacy clients
    const { error } = await supabase
        .from('fact_finds')
        .upsert({
            client_id: clientId,
            nationality: factFind.nationality,
            residency_status: factFind.residencyStatus,
            is_pep: factFind.isPEP,
            source_of_wealth: factFind.sourceOfWealth,
            source_of_income: factFind.sourceOfIncome,
            investment_experience: factFind.investmentExperience,
            investment_horizon: factFind.investmentHorizon,
            risk_tolerance: factFind.riskTolerance,
            risk_score: factFind.riskScore,
            objectives: factFind.objectives,
            objectives_notes: factFind.objectivesNotes,
            knowledge_assessment_passed: factFind.knowledgeAssessmentPassed,
            client_acknowledged: factFind.clientAcknowledged,
            advisory_basis: factFind.advisoryBasis,
        }, { onConflict: 'client_id' });

    if (error) throw error;
}
