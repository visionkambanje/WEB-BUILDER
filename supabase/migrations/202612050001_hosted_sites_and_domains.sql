-- INCHX website builder: hosted projects and domain routing foundation
create extension if not exists pgcrypto;

create table if not exists public.hosted_sites (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Untitled website',
  slug text unique,
  html_content text not null default '',
  status text not null default 'draft' check (status in ('draft','published','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_domains (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.hosted_sites(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  domain text not null unique,
  domain_type text not null check (domain_type in ('inchx_subdomain','custom')),
  verification_token text not null default encode(gen_random_bytes(24), 'hex'),
  verified_at timestamptz,
  ssl_status text not null default 'pending' check (ssl_status in ('pending','provisioning','active','failed')),
  created_at timestamptz not null default now()
);

create index if not exists hosted_sites_owner_idx on public.hosted_sites(owner_id);
create index if not exists site_domains_owner_idx on public.site_domains(owner_id);
create index if not exists site_domains_site_idx on public.site_domains(site_id);

alter table public.hosted_sites enable row level security;
alter table public.site_domains enable row level security;

drop policy if exists "Owners manage hosted sites" on public.hosted_sites;
create policy "Owners manage hosted sites" on public.hosted_sites
  for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "Owners manage site domains" on public.site_domains;
create policy "Owners manage site domains" on public.site_domains
  for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- Public published-site rendering will be routed through the server function,
-- not direct table access. Service-role operations stay server-side only.
