-- INCHX Website Builder: hosted projects, subdomains, custom domains, and publishing jobs.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  created_at timestamptz not null default now(),
  constraint username_format check (username is null or username ~ '^[a-z0-9][a-z0-9-]{2,29}$')
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Untitled website',
  slug text not null,
  html text not null default '',
  accent text not null default '#7167ff',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner_id, slug),
  constraint project_slug_format check (slug ~ '^[a-z0-9][a-z0-9-]{1,62}$')
);

create table if not exists public.domains (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  hostname text not null unique,
  kind text not null check (kind in ('inchx_subdomain','custom_domain')),
  verification_token text not null default encode(gen_random_bytes(24),'hex'),
  verified_at timestamptz,
  ssl_status text not null default 'pending' check (ssl_status in ('pending','provisioning','active','failed')),
  created_at timestamptz not null default now(),
  constraint domain_hostname_format check (hostname = lower(hostname) and hostname !~ '[[:space:]]')
);

create table if not exists public.publishing_jobs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  domain_id uuid references public.domains(id) on delete set null,
  provider text not null default 'inchx',
  status text not null default 'queued' check (status in ('queued','building','published','failed','unpublished')),
  public_url text,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.domains enable row level security;
alter table public.publishing_jobs enable row level security;

create policy "Profiles are self-managed" on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);
create policy "Projects are owner-managed" on public.projects for all
  using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Domains are owner-managed" on public.domains for all
  using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Publishing jobs are owner-readable" on public.publishing_jobs for select
  using (auth.uid() = owner_id);
create policy "Publishing jobs are owner-creatable" on public.publishing_jobs for insert
  with check (auth.uid() = owner_id);

create index if not exists projects_owner_updated_idx on public.projects(owner_id, updated_at desc);
create index if not exists domains_project_idx on public.domains(project_id);
create index if not exists publishing_jobs_owner_idx on public.publishing_jobs(owner_id, created_at desc);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists projects_touch_updated_at on public.projects;
create trigger projects_touch_updated_at before update on public.projects
for each row execute function public.touch_updated_at();
drop trigger if exists publishing_jobs_touch_updated_at on public.publishing_jobs;
create trigger publishing_jobs_touch_updated_at before update on public.publishing_jobs
for each row execute function public.touch_updated_at();

-- Reserve platform-managed user subdomains and project subdomains separately.
-- Configure the actual base domain and wildcard DNS/TLS at the hosting layer.
