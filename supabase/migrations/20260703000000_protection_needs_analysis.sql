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
