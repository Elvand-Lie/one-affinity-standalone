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
