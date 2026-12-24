-- KurangApa: Initial Supabase schema migration (Phase 2, Task 2.1)
-- Covers 6 public read-only market/reference tables and 2 private per-user tables.
-- All 8 tables enforce Row Level Security (RLS) with least-privilege grants.
-- Writes to market/reference tables are performed solely via SUPABASE_SERVICE_ROLE_KEY
-- in scripts/seed-supabase.mjs (never from the browser).

-- Ensure UUID generation is available (enabled by default on Supabase).
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. dataset_snapshots (public read-only)
-- ---------------------------------------------------------------------------
create table if not exists public.dataset_snapshots (
  id uuid primary key default gen_random_uuid(),
  version_tag text not null unique,
  source_name text not null,
  snapshot_date date not null,
  raw_job_count integer not null check (raw_job_count >= 0),
  role_filtered_dropped_count integer not null default 0 check (role_filtered_dropped_count >= 0),
  duplicate_dropped_count integer not null default 0 check (duplicate_dropped_count >= 0),
  zero_skill_dropped_count integer not null default 0 check (zero_skill_dropped_count >= 0),
  clean_job_count integer not null check (clean_job_count >= 0),
  is_sample boolean not null default false,
  is_active boolean not null default false,
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- Guarantee at most one active snapshot at any time.
create unique index if not exists idx_dataset_snapshots_single_active
  on public.dataset_snapshots (is_active)
  where is_active = true;

-- ---------------------------------------------------------------------------
-- 2. roles (public read-only)
-- Job counts per role are derived from role_work_mode_stats (experience_level = 'all')
-- for the active snapshot so roles stay normalized across snapshot updates.
-- ---------------------------------------------------------------------------
create table if not exists public.roles (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  short_description text not null,
  display_order integer not null check (display_order > 0)
);

-- ---------------------------------------------------------------------------
-- 3. skills (public read-only)
-- Canonical bilingual skill taxonomy shared with data/reference/skills_taxonomy.json.
-- ---------------------------------------------------------------------------
create table if not exists public.skills (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  category text not null check (
    category in (
      'language',
      'framework',
      'database',
      'data_tool',
      'design_tool',
      'cloud_devops',
      'testing',
      'product_method',
      'soft_skill'
    )
  ),
  aliases jsonb not null default '[]'::jsonb check (jsonb_typeof(aliases) = 'array'),
  match_pattern text,
  is_foundational boolean not null default false
);

-- ---------------------------------------------------------------------------
-- 4. role_skill_metrics (public read-only)
-- role_slug IS NULL represents the cross-role aggregate ("all").
-- Stores every skill with posting_count > 0 for each of the 40 cohorts.
-- ---------------------------------------------------------------------------
create table if not exists public.role_skill_metrics (
  id uuid primary key default gen_random_uuid(),
  snapshot_id uuid not null references public.dataset_snapshots(id) on delete cascade,
  role_slug text references public.roles(slug) on delete restrict,
  experience_level text not null check (
    experience_level in ('all', 'entry', 'junior', 'mid', 'senior')
  ),
  skill_id text not null references public.skills(id) on delete restrict,
  posting_count integer not null check (posting_count > 0),
  cohort_total integer not null check (cohort_total > 0),
  demand_rate numeric(7, 6) not null check (demand_rate >= 0 and demand_rate <= 1),
  tfidf_weight numeric(10, 6) not null check (tfidf_weight >= 0),
  tfidf_norm numeric(7, 6) not null check (tfidf_norm >= 0 and tfidf_norm <= 1),
  importance_score numeric(7, 6) not null check (importance_score >= 0 and importance_score <= 1),
  check (posting_count <= cohort_total)
);

-- Coalesce nullable role_slug so '__all__' enforces uniqueness cleanly.
create unique index if not exists idx_role_skill_metrics_cohort_skill
  on public.role_skill_metrics (
    snapshot_id,
    coalesce(role_slug, '__all__'),
    experience_level,
    skill_id
  );

create index if not exists idx_role_skill_metrics_lookup
  on public.role_skill_metrics (snapshot_id, role_slug, experience_level, importance_score desc);

create index if not exists idx_role_skill_metrics_skill_id
  on public.role_skill_metrics (skill_id);

-- ---------------------------------------------------------------------------
-- 5. role_work_mode_stats (public read-only)
-- role_slug IS NULL represents the cross-role aggregate ("all").
-- Stores all 4 modes (remote, hybrid, onsite, unspecified); sum(share_rate) = 1.0.
-- ---------------------------------------------------------------------------
create table if not exists public.role_work_mode_stats (
  id uuid primary key default gen_random_uuid(),
  snapshot_id uuid not null references public.dataset_snapshots(id) on delete cascade,
  role_slug text references public.roles(slug) on delete restrict,
  experience_level text not null check (
    experience_level in ('all', 'entry', 'junior', 'mid', 'senior')
  ),
  work_mode text not null check (
    work_mode in ('remote', 'hybrid', 'onsite', 'unspecified')
  ),
  posting_count integer not null check (posting_count >= 0),
  share_rate numeric(7, 6) not null check (share_rate >= 0 and share_rate <= 1)
);

create unique index if not exists idx_role_work_mode_stats_cohort_mode
  on public.role_work_mode_stats (
    snapshot_id,
    coalesce(role_slug, '__all__'),
    experience_level,
    work_mode
  );

create index if not exists idx_role_work_mode_stats_lookup
  on public.role_work_mode_stats (snapshot_id, role_slug, experience_level);

-- ---------------------------------------------------------------------------
-- 6. learning_resources (public read-only)
-- Curated free external docs and courses linked to canonical skill IDs.
-- ---------------------------------------------------------------------------
create table if not exists public.learning_resources (
  id text primary key,
  skill_id text not null references public.skills(id) on delete cascade,
  title text not null,
  provider text not null,
  url text not null check (url ~ '^https?://'),
  language text not null check (language in ('id', 'en')),
  estimated_hours integer not null check (estimated_hours > 0),
  level text not null check (level in ('beginner', 'intermediate')),
  is_free boolean not null default true check (is_free = true),
  display_order integer not null default 1 check (display_order > 0)
);

create index if not exists idx_learning_resources_skill_order
  on public.learning_resources (skill_id, display_order);

-- ---------------------------------------------------------------------------
-- 7. saved_analyses (private per authenticated user)
-- id is client-generated UUID to allow idempotent guest-to-account sync.
-- snapshot_id is nullable so local/sample analyses sync without FK failures.
-- ---------------------------------------------------------------------------
create table if not exists public.saved_analyses (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  snapshot_id uuid references public.dataset_snapshots(id) on delete set null,
  snapshot_version_tag text not null,
  role_slug text not null references public.roles(slug) on delete restrict,
  experience_level text not null check (
    experience_level in ('all', 'entry', 'junior', 'mid', 'senior')
  ),
  input_source text not null check (input_source in ('manual', 'cv')),
  user_skills text[] not null default '{}'::text[],
  match_score integer not null check (match_score >= 0 and match_score <= 100),
  missing_skills jsonb not null default '[]'::jsonb check (jsonb_typeof(missing_skills) = 'array'),
  created_at timestamptz not null default now()
);

create index if not exists idx_saved_analyses_user_created
  on public.saved_analyses (user_id, created_at desc);

create index if not exists idx_saved_analyses_snapshot_id
  on public.saved_analyses (snapshot_id);

-- ---------------------------------------------------------------------------
-- 8. learning_progress (private per authenticated user)
-- ---------------------------------------------------------------------------
create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_id text not null references public.skills(id) on delete cascade,
  status text not null check (status in ('todo', 'in_progress', 'done')),
  updated_at timestamptz not null default now(),
  unique (user_id, skill_id)
);

create index if not exists idx_learning_progress_user_id
  on public.learning_progress (user_id);

-- Keep learning_progress.updated_at accurate on every row update.
create or replace function public.handle_learning_progress_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists set_learning_progress_updated_at on public.learning_progress;
create trigger set_learning_progress_updated_at
  before update on public.learning_progress
  for each row
  execute function public.handle_learning_progress_updated_at();

-- ---------------------------------------------------------------------------
-- Grants & Row Level Security (RLS)
-- ---------------------------------------------------------------------------
alter table public.dataset_snapshots enable row level security;
alter table public.roles enable row level security;
alter table public.skills enable row level security;
alter table public.role_skill_metrics enable row level security;
alter table public.role_work_mode_stats enable row level security;
alter table public.learning_resources enable row level security;
alter table public.saved_analyses enable row level security;
alter table public.learning_progress enable row level security;

-- Public read-only tables: revoke mutating grants from anon/authenticated, allow SELECT only.
revoke all on public.dataset_snapshots from anon, authenticated;
revoke all on public.roles from anon, authenticated;
revoke all on public.skills from anon, authenticated;
revoke all on public.role_skill_metrics from anon, authenticated;
revoke all on public.role_work_mode_stats from anon, authenticated;
revoke all on public.learning_resources from anon, authenticated;

grant select on public.dataset_snapshots to anon, authenticated;
grant select on public.roles to anon, authenticated;
grant select on public.skills to anon, authenticated;
grant select on public.role_skill_metrics to anon, authenticated;
grant select on public.role_work_mode_stats to anon, authenticated;
grant select on public.learning_resources to anon, authenticated;

drop policy if exists "Public read dataset_snapshots" on public.dataset_snapshots;
create policy "Public read dataset_snapshots"
  on public.dataset_snapshots for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read roles" on public.roles;
create policy "Public read roles"
  on public.roles for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read skills" on public.skills;
create policy "Public read skills"
  on public.skills for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read role_skill_metrics" on public.role_skill_metrics;
create policy "Public read role_skill_metrics"
  on public.role_skill_metrics for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read role_work_mode_stats" on public.role_work_mode_stats;
create policy "Public read role_work_mode_stats"
  on public.role_work_mode_stats for select
  to anon, authenticated
  using (true);

drop policy if exists "Public read learning_resources" on public.learning_resources;
create policy "Public read learning_resources"
  on public.learning_resources for select
  to anon, authenticated
  using (true);

-- Private user tables: no anon access, strict per-user isolation for authenticated role.
revoke all on public.saved_analyses from anon, authenticated;
revoke all on public.learning_progress from anon, authenticated;

grant select, insert, update, delete on public.saved_analyses to authenticated;
grant select, insert, update, delete on public.learning_progress to authenticated;

drop policy if exists "Users read own saved_analyses" on public.saved_analyses;
create policy "Users read own saved_analyses"
  on public.saved_analyses for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users insert own saved_analyses" on public.saved_analyses;
create policy "Users insert own saved_analyses"
  on public.saved_analyses for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users update own saved_analyses" on public.saved_analyses;
create policy "Users update own saved_analyses"
  on public.saved_analyses for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete own saved_analyses" on public.saved_analyses;
create policy "Users delete own saved_analyses"
  on public.saved_analyses for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users read own learning_progress" on public.learning_progress;
create policy "Users read own learning_progress"
  on public.learning_progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users insert own learning_progress" on public.learning_progress;
create policy "Users insert own learning_progress"
  on public.learning_progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users update own learning_progress" on public.learning_progress;
create policy "Users update own learning_progress"
  on public.learning_progress for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete own learning_progress" on public.learning_progress;
create policy "Users delete own learning_progress"
  on public.learning_progress for delete
  to authenticated
  using ((select auth.uid()) = user_id);
