-- LinkedIn Recruiter Link Tracker - Supabase schema + RLS
-- Run this entire file once in Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text,
  linkedin_url text not null default 'https://www.linkedin.com/in/ahmed-mohamed-a63a1a230/',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  target_url text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.clicks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  clicked_at timestamptz not null default now(),
  referrer text,
  user_agent text,
  ip_hash text,
  country text,
  created_at timestamptz not null default now()
);

create index if not exists companies_user_id_idx on public.companies(user_id);
create index if not exists companies_slug_idx on public.companies(slug);
create index if not exists clicks_user_id_idx on public.clicks(user_id);
create index if not exists clicks_company_id_idx on public.clicks(company_id);
create index if not exists clicks_clicked_at_idx on public.clicks(clicked_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists companies_set_updated_at on public.companies;
create trigger companies_set_updated_at
before update on public.companies
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, full_name, linkedin_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'https://www.linkedin.com/in/ahmed-mohamed-a63a1a230/'
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Safe public function for redirect tracking. The dashboard never uses this for private data.
create or replace function public.record_public_click(
  p_slug text,
  p_referrer text default null,
  p_user_agent text default null,
  p_ip_hash text default null,
  p_country text default null
)
returns table(target_url text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_company record;
  v_target text;
begin
  select c.id, c.user_id, p.linkedin_url
  into v_company
  from public.companies c
  join public.profiles p on p.user_id = c.user_id
  where c.slug = p_slug
    and c.active = true
  limit 1;

  if not found then
    return;
  end if;

  v_target := nullif(trim(v_company.linkedin_url), '');
  if v_target is null then
    return query select null::text;
    return;
  end if;

  insert into public.clicks (company_id, user_id, clicked_at, referrer, user_agent, ip_hash, country, created_at)
  values (v_company.id, v_company.user_id, now(), p_referrer, p_user_agent, p_ip_hash, p_country, now());

  return query select v_target;
end;
$$;

alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.clicks enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles
for delete to authenticated
using (auth.uid() = user_id);

drop policy if exists "companies_select_own" on public.companies;
create policy "companies_select_own" on public.companies
for select to authenticated
using (auth.uid() = user_id);

drop policy if exists "companies_insert_own" on public.companies;
create policy "companies_insert_own" on public.companies
for insert to authenticated
with check (auth.uid() = user_id);

drop policy if exists "companies_update_own" on public.companies;
create policy "companies_update_own" on public.companies
for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "companies_delete_own" on public.companies;
create policy "companies_delete_own" on public.companies
for delete to authenticated
using (auth.uid() = user_id);

drop policy if exists "clicks_select_own" on public.clicks;
create policy "clicks_select_own" on public.clicks
for select to authenticated
using (auth.uid() = user_id);

-- Direct inserts are intentionally restricted to a matching authenticated owner.
-- Public redirect inserts happen only through record_public_click().
drop policy if exists "clicks_insert_own" on public.clicks;
create policy "clicks_insert_own" on public.clicks
for insert to authenticated
with check (auth.uid() = user_id);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.companies to authenticated;
grant select, insert on public.clicks to authenticated;
grant execute on function public.record_public_click(text, text, text, text, text) to anon, authenticated;
