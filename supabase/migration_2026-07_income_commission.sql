-- Migration: add commission income field
-- Client revision: Basic mode income = Employment (less CPF) + Commission.
-- Date: July 2026
-- Idempotent (uses IF NOT EXISTS / safe defaults)

alter table public.financial_snapshots
    add column if not exists income_commission numeric not null default 0;
