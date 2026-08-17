-- Migration: per-item notes + insurance entry mode on financial_snapshots
-- Adds: item_notes (jsonb — asset/liability/expense/insurance remarks),
--       insurance_mode (text — 'simple' | 'complex')
-- Date: July 2026
-- Idempotent (uses IF NOT EXISTS / safe defaults)

alter table public.financial_snapshots
    add column if not exists item_notes jsonb not null default '{}'::jsonb;

alter table public.financial_snapshots
    add column if not exists insurance_mode text not null default 'simple';
