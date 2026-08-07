-- ═══════════════════════════════════════════════════════════════
-- GABUNGAN — jalankan SEKALI di Supabase Dashboard → SQL Editor
-- (idempotent, aman dijalankan ulang)
-- ═══════════════════════════════════════════════════════════════

-- 1) Protection Needs Analysis (variabel baru)
alter table public.needs_analyses add column if not exists annual_income numeric not null default 0;
alter table public.needs_analyses add column if not exists replacement_years numeric not null default 10;
alter table public.needs_analyses add column if not exists protection_inflation_rate numeric not null default 4;
alter table public.needs_analyses add column if not exists other_expenses numeric not null default 0;

-- 2) Commission income (Basic mode)
alter table public.financial_snapshots add column if not exists income_commission numeric not null default 0;

-- 3) Expense split: Food / Transport / Shopping (Personal sudah ada)
alter table public.financial_snapshots add column if not exists exp_food numeric not null default 0;
alter table public.financial_snapshots add column if not exists exp_transport numeric not null default 0;
alter table public.financial_snapshots add column if not exists exp_shopping numeric not null default 0;
