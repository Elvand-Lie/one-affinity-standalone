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
