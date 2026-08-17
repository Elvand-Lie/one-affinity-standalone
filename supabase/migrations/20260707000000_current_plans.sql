-- Migration: current insurance + investment plans (multiple entries)
-- Adds insurance_policies + investment_plans jsonb arrays to financial_snapshots
-- Date: July 2026 — idempotent

alter table public.financial_snapshots
    add column if not exists insurance_policies jsonb not null default '[]'::jsonb;

alter table public.financial_snapshots
    add column if not exists investment_plans jsonb not null default '[]'::jsonb;
