-- Run this file once in the Supabase SQL editor for the project.
-- The service-role key is server-only; no public RLS policies are created.

create extension if not exists pgcrypto;

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  public_data jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  report_id uuid references public.reports(id) on delete set null,
  email text not null,
  company text,
  role text,
  spend_band text,
  interest_type text not null default 'report' check (interest_type in ('report', 'price_alert', 'meterline_call')),
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.leads add column if not exists interest_type text not null default 'report';
alter table public.leads add column if not exists consent_at timestamptz not null default now();

alter table public.leads drop constraint if exists leads_interest_type_check;
alter table public.leads add constraint leads_interest_type_check
  check (interest_type in ('report', 'price_alert', 'meterline_call'));

create table if not exists public.api_rate_limits (
  bucket_key text primary key,
  window_start timestamptz not null,
  request_count integer not null default 0
);

create table if not exists public.llm_daily_budgets (
  usage_day date primary key,
  spent_usd numeric(12, 8) not null default 0,
  reserved_usd numeric(12, 8) not null default 0
);

alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.api_rate_limits enable row level security;
alter table public.llm_daily_budgets enable row level security;

create or replace function public.consume_rate_limit(
  p_bucket_key text,
  p_max_requests integer,
  p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  insert into public.api_rate_limits (bucket_key, window_start, request_count)
  values (p_bucket_key, now(), 1)
  on conflict (bucket_key) do update
    set request_count = case
          when api_rate_limits.window_start + make_interval(secs => p_window_seconds) <= now() then 1
          else api_rate_limits.request_count + 1
        end,
        window_start = case
          when api_rate_limits.window_start + make_interval(secs => p_window_seconds) <= now() then now()
          else api_rate_limits.window_start
        end
  returning request_count into v_count;

  return v_count <= p_max_requests;
end;
$$;

create or replace function public.reserve_llm_budget(
  p_usage_day date,
  p_amount_usd numeric,
  p_daily_limit_usd numeric
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated integer;
begin
  insert into public.llm_daily_budgets (usage_day) values (p_usage_day)
  on conflict (usage_day) do nothing;

  update public.llm_daily_budgets
    set reserved_usd = reserved_usd + p_amount_usd
    where usage_day = p_usage_day
      and spent_usd + reserved_usd + p_amount_usd <= p_daily_limit_usd;

  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$$;

create or replace function public.settle_llm_budget(
  p_usage_day date,
  p_reserved_usd numeric,
  p_actual_usd numeric
) returns void
language sql
security definer
set search_path = public
as $$
  update public.llm_daily_budgets
    set reserved_usd = greatest(0, reserved_usd - p_reserved_usd),
        spent_usd = spent_usd + greatest(0, p_actual_usd)
    where usage_day = p_usage_day;
$$;

revoke all on function public.consume_rate_limit(text, integer, integer) from public, anon, authenticated;
revoke all on function public.reserve_llm_budget(date, numeric, numeric) from public, anon, authenticated;
revoke all on function public.settle_llm_budget(date, numeric, numeric) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer) to service_role;
grant execute on function public.reserve_llm_budget(date, numeric, numeric) to service_role;
grant execute on function public.settle_llm_budget(date, numeric, numeric) to service_role;
