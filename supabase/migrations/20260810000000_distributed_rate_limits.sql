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
