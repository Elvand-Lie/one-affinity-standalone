-- ═══════════════════════════════════════════════════════════════════════════
-- Migration: Net Worth + Cash Flow restructure (July 2026)
--
-- Aligns financial_snapshots with the SG fact-find form:
--   • Asset & Liabilities  → Net Worth
--   • ANNUAL Income/Expense → Cash Flow
-- plus include-toggles for each review section.
--
-- ADDITIVE & SAFE: only ADDs columns (all IF NOT EXISTS, with defaults).
-- The legacy columns (monthly_gross, food, investments, car_loan, etc.) are
-- LEFT IN PLACE so existing rows and any rollback keep working. Drop them
-- later, manually, once you've confirmed the new app is stable.
-- Re-runnable (idempotent).
-- ═══════════════════════════════════════════════════════════════════════════

-- ── Review toggles ──
alter table public.financial_snapshots add column if not exists include_net_worth boolean not null default true;
alter table public.financial_snapshots add column if not exists include_cash_flow boolean not null default true;

-- ── Income (ANNUAL) ──
alter table public.financial_snapshots add column if not exists income_employment numeric not null default 0;
alter table public.financial_snapshots add column if not exists income_business numeric not null default 0;
alter table public.financial_snapshots add column if not exists income_investment numeric not null default 0;
alter table public.financial_snapshots add column if not exists income_dividends numeric not null default 0;
alter table public.financial_snapshots add column if not exists income_rental numeric not null default 0;
alter table public.financial_snapshots add column if not exists income_others numeric not null default 0;

-- ── Expenses (ANNUAL) ──
alter table public.financial_snapshots add column if not exists exp_liabilities numeric not null default 0;
alter table public.financial_snapshots add column if not exists exp_insurance numeric not null default 0;
alter table public.financial_snapshots add column if not exists exp_cpf numeric not null default 0;
alter table public.financial_snapshots add column if not exists exp_debt_repayment numeric not null default 0;
alter table public.financial_snapshots add column if not exists exp_rental numeric not null default 0;
alter table public.financial_snapshots add column if not exists exp_personal numeric not null default 0;
alter table public.financial_snapshots add column if not exists exp_dependent numeric not null default 0;
alter table public.financial_snapshots add column if not exists exp_income_tax numeric not null default 0;
alter table public.financial_snapshots add column if not exists exp_others numeric not null default 0;

-- ── Assets (new columns; cash_savings, property_value, cpf_oa, cpf_sa, cpf_ma already exist) ──
alter table public.financial_snapshots add column if not exists automobile numeric not null default 0;
alter table public.financial_snapshots add column if not exists cpf_ra numeric not null default 0;
alter table public.financial_snapshots add column if not exists srs numeric not null default 0;
alter table public.financial_snapshots add column if not exists asset_business numeric not null default 0;
alter table public.financial_snapshots add column if not exists asset_others numeric not null default 0;
alter table public.financial_snapshots add column if not exists life_insurance_cash_value numeric not null default 0;
alter table public.financial_snapshots add column if not exists unit_trust numeric not null default 0;
alter table public.financial_snapshots add column if not exists stock numeric not null default 0;

-- ── Liabilities (mortgage already exists) ──
alter table public.financial_snapshots add column if not exists automobile_loan numeric not null default 0;
alter table public.financial_snapshots add column if not exists education_loan numeric not null default 0;
alter table public.financial_snapshots add column if not exists credit_loan numeric not null default 0;
alter table public.financial_snapshots add column if not exists liab_others numeric not null default 0;

-- ── Optional best-effort backfill from legacy columns (only if legacy columns still exist) ──
-- Old 'investments' mapped roughly to unit_trust; old 'car_loan' → automobile_loan; etc.
-- Wrapped in a DO block so it silently skips if legacy columns are already dropped.
do $$
begin
    if exists (
        select 1 from information_schema.columns
        where table_schema = 'public' and table_name = 'financial_snapshots' and column_name = 'investments'
    ) then
        update public.financial_snapshots
        set unit_trust = case when unit_trust = 0 then coalesce(investments, 0) else unit_trust end
        where coalesce(investments, 0) > 0;
    end if;

    if exists (
        select 1 from information_schema.columns
        where table_schema = 'public' and table_name = 'financial_snapshots' and column_name = 'car_loan'
    ) then
        update public.financial_snapshots
        set automobile_loan = case when automobile_loan = 0 then coalesce(car_loan, 0) else automobile_loan end
        where coalesce(car_loan, 0) > 0;
    end if;

    if exists (
        select 1 from information_schema.columns
        where table_schema = 'public' and table_name = 'financial_snapshots' and column_name = 'credit_card_debt'
    ) then
        update public.financial_snapshots
        set credit_loan = case when credit_loan = 0 then coalesce(credit_card_debt, 0) else credit_loan end
        where coalesce(credit_card_debt, 0) > 0;
    end if;
end $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- ROLLBACK (manual — run only if you need to revert the app):
--   The old columns were never dropped, so reverting the app code is enough.
--   To also remove the new columns:
--     alter table public.financial_snapshots
--       drop column if exists include_net_worth, drop column if exists include_cash_flow,
--       drop column if exists income_employment, drop column if exists income_business,
--       drop column if exists income_investment, drop column if exists income_dividends,
--       drop column if exists income_rental, drop column if exists income_others,
--       drop column if exists exp_liabilities, drop column if exists exp_insurance,
--       drop column if exists exp_cpf, drop column if exists exp_debt_repayment,
--       drop column if exists exp_rental, drop column if exists exp_personal,
--       drop column if exists exp_dependent, drop column if exists exp_income_tax,
--       drop column if exists exp_others, drop column if exists automobile,
--       drop column if exists cpf_ra, drop column if exists srs,
--       drop column if exists asset_business, drop column if exists asset_others,
--       drop column if exists life_insurance_cash_value, drop column if exists unit_trust,
--       drop column if exists stock, drop column if exists automobile_loan,
--       drop column if exists education_loan, drop column if exists credit_loan,
--       drop column if exists liab_others;
-- ═══════════════════════════════════════════════════════════════════════════
