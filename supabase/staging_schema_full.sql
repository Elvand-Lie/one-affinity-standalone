-- Supabase Database Schema for FinConsult Pro
-- Run this in the Supabase SQL Editor

-- Enable RLS
alter default privileges in schema public grant all on tables to postgres, anon, authenticated, service_role;

-- Clients table
create table if not exists public.clients (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users(id) on delete cascade not null,
    name text not null,
    dob date not null,
    phone text not null default '',
    email text not null default '',
    gender text not null default 'Male',
    marital_status text not null default 'Single',
    dependants integer not null default 0,
    occupation text not null default '',
    employment_type text not null default 'Employed',
    smoker boolean not null default false,
    status text not null default 'Active',
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- Financial snapshots table (one per client)
create table if not exists public.financial_snapshots (
    id uuid default gen_random_uuid() primary key,
    client_id uuid references public.clients(id) on delete cascade not null unique,
    -- Review toggles
    include_net_worth boolean not null default true,
    include_cash_flow boolean not null default true,
    -- Income (ANNUAL)
    income_employment numeric not null default 0,
    income_business numeric not null default 0,
    income_investment numeric not null default 0,
    income_dividends numeric not null default 0,
    income_rental numeric not null default 0,
    income_others numeric not null default 0,
    -- Expenses (ANNUAL)
    exp_liabilities numeric not null default 0,
    exp_insurance numeric not null default 0,
    exp_cpf numeric not null default 0,
    exp_debt_repayment numeric not null default 0,
    exp_rental numeric not null default 0,
    exp_personal numeric not null default 0,
    exp_dependent numeric not null default 0,
    exp_income_tax numeric not null default 0,
    exp_others numeric not null default 0,
    -- Assets
    cash_savings numeric not null default 0,
    property_value numeric not null default 0,
    automobile numeric not null default 0,
    cpf_oa numeric not null default 0,
    cpf_sa numeric not null default 0,
    cpf_ra numeric not null default 0,
    cpf_ma numeric not null default 0,
    srs numeric not null default 0,
    asset_business numeric not null default 0,
    asset_others numeric not null default 0,
    life_insurance_cash_value numeric not null default 0,
    unit_trust numeric not null default 0,
    stock numeric not null default 0,
    -- Liabilities
    mortgage numeric not null default 0,
    automobile_loan numeric not null default 0,
    education_loan numeric not null default 0,
    credit_loan numeric not null default 0,
    liab_others numeric not null default 0,
    -- Insurance
    death_coverage numeric not null default 0,
    tpd_coverage numeric not null default 0,
    critical_illness_coverage numeric not null default 0,
    hospitalisation_plan boolean not null default false,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- Needs analysis table (one per client)
create table if not exists public.needs_analyses (
    id uuid default gen_random_uuid() primary key,
    client_id uuid references public.clients(id) on delete cascade not null unique,
    -- Protection
    income_multiplier numeric not null default 10,
    monthly_dependant_support numeric not null default 0,
    dependant_support_years integer not null default 0,
    final_expenses numeric not null default 20000,
    -- Retirement
    target_retirement_age integer not null default 65,
    monthly_retirement_income numeric not null default 3000,
    retirement_duration integer not null default 20,
    inflation_rate numeric not null default 3,
    roi_rate numeric not null default 5,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- Row level security policies
alter table public.clients enable row level security;
alter table public.financial_snapshots enable row level security;
alter table public.needs_analyses enable row level security;

-- Clients: users can only see their own clients
create policy "Users can view own clients"
    on public.clients for select
    using (auth.uid() = user_id);

create policy "Users can insert own clients"
    on public.clients for insert
    with check (auth.uid() = user_id);

create policy "Users can update own clients"
    on public.clients for update
    using (auth.uid() = user_id);

create policy "Users can delete own clients"
    on public.clients for delete
    using (auth.uid() = user_id);

-- Financial snapshots: accessible via client ownership
create policy "Users can view own snapshots"
    on public.financial_snapshots for select
    using (client_id in (select id from public.clients where user_id = auth.uid()));

create policy "Users can insert own snapshots"
    on public.financial_snapshots for insert
    with check (client_id in (select id from public.clients where user_id = auth.uid()));

create policy "Users can update own snapshots"
    on public.financial_snapshots for update
    using (client_id in (select id from public.clients where user_id = auth.uid()));

create policy "Users can delete own snapshots"
    on public.financial_snapshots for delete
    using (client_id in (select id from public.clients where user_id = auth.uid()));

-- Needs analyses: accessible via client ownership
create policy "Users can view own analyses"
    on public.needs_analyses for select
    using (client_id in (select id from public.clients where user_id = auth.uid()));

create policy "Users can insert own analyses"
    on public.needs_analyses for insert
    with check (client_id in (select id from public.clients where user_id = auth.uid()));

create policy "Users can update own analyses"
    on public.needs_analyses for update
    using (client_id in (select id from public.clients where user_id = auth.uid()));

create policy "Users can delete own analyses"
    on public.needs_analyses for delete
    using (client_id in (select id from public.clients where user_id = auth.uid()));

-- Updated_at trigger
create or replace function update_updated_at()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

create trigger clients_updated_at before update on public.clients
    for each row execute function update_updated_at();

create trigger financial_snapshots_updated_at before update on public.financial_snapshots
    for each row execute function update_updated_at();

create trigger needs_analyses_updated_at before update on public.needs_analyses
    for each row execute function update_updated_at();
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
-- Migration: Protection Needs Analysis rework
-- Adds columns for the new advisor-driven protection variables on needs_analyses.
-- Legacy columns (income_multiplier, monthly_dependant_support,
-- dependant_support_years) are kept untouched so older rows still parse.
-- Date: July 2026
-- Idempotent (uses IF NOT EXISTS / safe defaults)

alter table public.needs_analyses
    add column if not exists annual_income numeric not null default 0;

alter table public.needs_analyses
    add column if not exists replacement_years numeric not null default 10;

alter table public.needs_analyses
    add column if not exists protection_inflation_rate numeric not null default 4;

alter table public.needs_analyses
    add column if not exists other_expenses numeric not null default 0;
-- Migration: add commission income field
-- Client revision: Basic mode income = Employment (less CPF) + Commission.
-- Date: July 2026
-- Idempotent (uses IF NOT EXISTS / safe defaults)

alter table public.financial_snapshots
    add column if not exists income_commission numeric not null default 0;
-- Migration: split general expenses into separate columns
-- Client revision: Basic mode expenses = Food / Transport / Shopping / Personal (4 columns).
-- 'personal' column already exists (exp_personal); add food, transport, shopping.
-- Date: July 2026
-- Idempotent (uses IF NOT EXISTS / safe defaults)

alter table public.financial_snapshots
    add column if not exists exp_food numeric not null default 0;

alter table public.financial_snapshots
    add column if not exists exp_transport numeric not null default 0;

alter table public.financial_snapshots
    add column if not exists exp_shopping numeric not null default 0;
-- Migration: per-item notes + insurance entry mode on financial_snapshots
-- Adds: item_notes (jsonb — asset/liability/expense/insurance remarks),
--       insurance_mode (text — 'simple' | 'complex')
-- Date: July 2026
-- Idempotent (uses IF NOT EXISTS / safe defaults)

alter table public.financial_snapshots
    add column if not exists item_notes jsonb not null default '{}'::jsonb;

alter table public.financial_snapshots
    add column if not exists insurance_mode text not null default 'simple';
-- Migration: current insurance + investment plans (multiple entries)
-- Adds insurance_policies + investment_plans jsonb arrays to financial_snapshots
-- Date: July 2026 — idempotent

alter table public.financial_snapshots
    add column if not exists insurance_policies jsonb not null default '[]'::jsonb;

alter table public.financial_snapshots
    add column if not exists investment_plans jsonb not null default '[]'::jsonb;
-- Migration: NRIC field, audit logging, recommendations table
-- Run in Supabase SQL Editor after schema.sql
-- Date: July 2026
-- Covers PRD §6.3 (NRIC), §6.9 (audit logging / MAS 5-year retention), §7 (recommendations table)

-- ─────────────────────────────────────────────────────────────
-- 1. NRIC field on clients (stored full, masked in UI per PDPA)
-- ─────────────────────────────────────────────────────────────
alter table public.clients add column if not exists nric text not null default '';

-- ─────────────────────────────────────────────────────────────
-- 2. Recommendations table (§7) — one row per recommendation
-- ─────────────────────────────────────────────────────────────
create table if not exists public.recommendations (
    id uuid default gen_random_uuid() primary key,
    client_id uuid references public.clients(id) on delete cascade not null,
    user_id uuid references auth.users(id) on delete cascade not null,
    category text not null default 'General',   -- Protection / Retirement / Investment / Savings / General
    title text not null,
    rationale text not null default '',
    product text not null default '',
    priority text not null default 'Medium',     -- High / Medium / Low
    status text not null default 'Proposed',      -- Proposed / Accepted / Declined / Implemented
    estimated_premium numeric not null default 0,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

create index if not exists recommendations_client_id_idx on public.recommendations(client_id);

alter table public.recommendations enable row level security;

create policy "Users can view own recommendations"
    on public.recommendations for select
    using (auth.uid() = user_id);

create policy "Users can insert own recommendations"
    on public.recommendations for insert
    with check (auth.uid() = user_id);

create policy "Users can update own recommendations"
    on public.recommendations for update
    using (auth.uid() = user_id);

create policy "Users can delete own recommendations"
    on public.recommendations for delete
    using (auth.uid() = user_id);

create trigger recommendations_updated_at before update on public.recommendations
    for each row execute function update_updated_at();

-- ─────────────────────────────────────────────────────────────
-- 3. Audit logs (§6.9) — MAS compliance, 5-year retention
--    Append-only: insert allowed, no update/delete for users.
-- ─────────────────────────────────────────────────────────────
create table if not exists public.audit_logs (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users(id) on delete set null,
    action text not null,               -- create / update / delete / view / export
    entity_type text not null,          -- client / snapshot / analysis / recommendation / report
    entity_id uuid,
    entity_label text not null default '',
    metadata jsonb not null default '{}'::jsonb,
    ip_address text not null default '',
    created_at timestamptz default now() not null
);

create index if not exists audit_logs_user_id_idx on public.audit_logs(user_id);
create index if not exists audit_logs_entity_idx on public.audit_logs(entity_type, entity_id);
create index if not exists audit_logs_created_at_idx on public.audit_logs(created_at);

alter table public.audit_logs enable row level security;

-- Users can read their own audit trail
create policy "Users can view own audit logs"
    on public.audit_logs for select
    using (auth.uid() = user_id);

-- Users can append their own audit entries (append-only: no update/delete policy)
create policy "Users can insert own audit logs"
    on public.audit_logs for insert
    with check (auth.uid() = user_id);

-- Note: no UPDATE or DELETE policy is defined for audit_logs by design.
-- With RLS enabled and no permissive policy, updates/deletes are blocked,
-- enforcing append-only immutability. Purge >5yr rows via a service-role job.

-- ─────────────────────────────────────────────────────────────
-- 4. Fact Find (§3.4) — MAS KYC / FNA intake, one per client
-- ─────────────────────────────────────────────────────────────
create table if not exists public.fact_finds (
    id uuid default gen_random_uuid() primary key,
    client_id uuid references public.clients(id) on delete cascade not null unique,
    -- KYC
    nationality text not null default '',
    residency_status text not null default 'Citizen',
    is_pep boolean not null default false,
    source_of_wealth text not null default '',
    source_of_income text not null default '',
    -- Investment profile
    investment_experience text not null default 'None',
    investment_horizon text not null default 'Medium (3-10y)',
    risk_tolerance text not null default 'Balanced',
    risk_score numeric not null default 0,
    -- Objectives
    objectives jsonb not null default '[]'::jsonb,
    objectives_notes text not null default '',
    -- Declarations
    knowledge_assessment_passed boolean not null default false,
    client_acknowledged boolean not null default false,
    advisory_basis text not null default 'Advised',
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

alter table public.fact_finds enable row level security;

create policy "Users can view own fact finds"
    on public.fact_finds for select
    using (client_id in (select id from public.clients where user_id = auth.uid()));

create policy "Users can insert own fact finds"
    on public.fact_finds for insert
    with check (client_id in (select id from public.clients where user_id = auth.uid()));

create policy "Users can update own fact finds"
    on public.fact_finds for update
    using (client_id in (select id from public.clients where user_id = auth.uid()));

create policy "Users can delete own fact finds"
    on public.fact_finds for delete
    using (client_id in (select id from public.clients where user_id = auth.uid()));

create trigger fact_finds_updated_at before update on public.fact_finds
    for each row execute function update_updated_at();
-- Migration: advisor_profiles table (8-tab profile form)
-- Created: 2026-07-22

CREATE TABLE IF NOT EXISTS advisor_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,

    -- Personal Details
    full_name TEXT,
    preferred_name TEXT,
    personal_email TEXT,
    mobile TEXT,
    fa_code TEXT,
    rnf_number TEXT,
    rnf_date DATE,
    group_agency TEXT,
    tier TEXT,
    representative_branch TEXT,
    rank TEXT,
    id_doc_type TEXT,
    id_no TEXT,
    immigration_no TEXT,
    employment_pass_no TEXT,
    with_experience TEXT,

    -- Account Details
    bank_name TEXT,
    account_holder TEXT,
    account_no TEXT,
    bank_branch TEXT,
    paynow_id TEXT,

    -- Spouse & Next Kin
    spouse_name TEXT,
    spouse_id_no TEXT,
    spouse_mobile TEXT,
    next_kin_name TEXT,
    next_kin_relationship TEXT,
    next_kin_mobile TEXT,

    -- Education
    qualification TEXT,
    institution TEXT,
    major TEXT,
    year_graduated TEXT,

    -- Fit & Proper
    bankrupt TEXT,
    criminal_offence TEXT,
    civil_liability TEXT,
    fit_proper_confirmed BOOLEAN DEFAULT FALSE,

    -- Recruitment Checklist
    chk_resume BOOLEAN DEFAULT FALSE,
    chk_nric BOOLEAN DEFAULT FALSE,
    chk_rnf_cert BOOLEAN DEFAULT FALSE,
    chk_edu_cert BOOLEAN DEFAULT FALSE,
    chk_references BOOLEAN DEFAULT FALSE,
    chk_interview BOOLEAN DEFAULT FALSE,

    -- BDM Assessment
    bdm_date DATE,
    bdm_score TEXT,
    bdm_grade TEXT,
    bdm_remarks TEXT,

    -- Personal Item Issued
    item_laptop BOOLEAN DEFAULT FALSE,
    item_name_card BOOLEAN DEFAULT FALSE,
    item_email BOOLEAN DEFAULT FALSE,
    item_access_card BOOLEAN DEFAULT FALSE,
    item_notes TEXT,

    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- RLS: advisors can only read/write their own profile
ALTER TABLE advisor_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "advisors own profile" ON advisor_profiles
    FOR ALL USING (auth.uid() = user_id);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_advisor_profile_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER advisor_profiles_updated_at
    BEFORE UPDATE ON advisor_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_advisor_profile_updated_at();

-- Index for fast lookup by user_id
CREATE INDEX IF NOT EXISTS idx_advisor_profiles_user_id ON advisor_profiles(user_id);
create schema if not exists private;

create table if not exists private.rate_limit_buckets (
    bucket_key text primary key,
    request_count integer not null,
    reset_at timestamptz not null
);

alter table private.rate_limit_buckets enable row level security;
revoke all on schema private from public, anon, authenticated;
revoke all on private.rate_limit_buckets from public, anon, authenticated;

create or replace function public.consume_rate_limit(
    p_key text,
    p_limit integer,
    p_window_seconds integer
)
returns table (
    allowed boolean,
    remaining integer,
    retry_after integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
    now_at timestamptz := clock_timestamp();
    bucket private.rate_limit_buckets%rowtype;
begin
    if p_key !~ '^[0-9a-f]{64}$'
        or p_limit < 1
        or p_limit > 10000
        or p_window_seconds < 1
        or p_window_seconds > 86400 then
        raise exception 'Invalid rate limit parameters';
    end if;

    insert into private.rate_limit_buckets as buckets (bucket_key, request_count, reset_at)
    values (p_key, 1, now_at + make_interval(secs => p_window_seconds))
    on conflict (bucket_key) do update
    set request_count = case
            when buckets.reset_at <= now_at then 1
            else buckets.request_count + 1
        end,
        reset_at = case
            when buckets.reset_at <= now_at
                then now_at + make_interval(secs => p_window_seconds)
            else buckets.reset_at
        end
    returning * into bucket;

    allowed := bucket.request_count <= p_limit;
    remaining := greatest(p_limit - bucket.request_count, 0);
    retry_after := case
        when allowed then 0
        else greatest(1, ceil(extract(epoch from bucket.reset_at - now_at))::integer)
    end;
    return next;
end;
$$;

revoke all on function public.consume_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer) to service_role;
-- Browser clients need row-level CRUD only. RLS does not govern privileges such
-- as TRUNCATE, so keep those away from the Data API roles.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;

revoke all on table
    public.clients,
    public.financial_snapshots,
    public.needs_analyses,
    public.recommendations,
    public.audit_logs,
    public.fact_finds,
    public.advisor_profiles
from anon, authenticated;

grant select, insert, update, delete on table
    public.clients,
    public.financial_snapshots,
    public.needs_analyses,
    public.recommendations,
    public.audit_logs,
    public.fact_finds,
    public.advisor_profiles
to authenticated;
