-- KurangApa: Explicit grants for service_role on all 8 tables (Phase 2)
-- Needed on Supabase projects where default privileges do not automatically
-- grant table access to service_role for newly created tables.
-- service_role has BYPASSRLS in Supabase, so table-level GRANTs allow
-- scripts/seed-supabase.mjs to perform idempotent upserts cleanly.

grant usage on schema public to service_role;

grant select, insert, update, delete on table
  public.dataset_snapshots,
  public.roles,
  public.skills,
  public.role_skill_metrics,
  public.role_work_mode_stats,
  public.learning_resources,
  public.saved_analyses,
  public.learning_progress
to service_role;
