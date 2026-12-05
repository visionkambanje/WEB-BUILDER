# Hosted projects and domains

This repository includes a Supabase schema foundation for multi-user project persistence, domain assignments, and publishing job records.

## Setup
1. Create a Supabase project.
2. Open SQL Editor and apply `supabase/migrations/202612050001_hosted_projects_domains.sql`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the frontend build environment.
4. Set server-only secrets in Supabase Edge Function secrets. Do not put the service-role key in Vite variables or commit secrets.
5. Set up wildcard DNS and TLS for the chosen INCHX base domain at a hosting/routing provider.

## Important
The schema and ownership/RLS groundwork are committed, but live cloud sync, domain verification, SSL provisioning, and one-click hosting are not active until the Supabase project and hosting/domain provider are configured. GitHub Pages alone is not a wildcard-subdomain hosting service. The platform should route verified hostnames through a deployment provider or a reverse-proxy service.

The app name is not hardcoded in this schema; it can be renamed separately.
