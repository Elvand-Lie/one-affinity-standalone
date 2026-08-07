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
