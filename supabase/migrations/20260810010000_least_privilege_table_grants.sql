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
