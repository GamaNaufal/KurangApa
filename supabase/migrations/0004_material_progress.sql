-- KurangApa: Per-user completed learning materials sync
-- Optional per-user table synced when authenticated; guests store locally in browser.

create table if not exists public.material_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_id text not null references public.skills(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (user_id, skill_id)
);

create index if not exists idx_material_progress_user_id
  on public.material_progress (user_id);

alter table public.material_progress enable row level security;

revoke all on public.material_progress from anon, authenticated;
grant select, insert, update, delete on public.material_progress to authenticated;
grant select, insert, update, delete on table public.material_progress to service_role;

drop policy if exists "Users read own material_progress" on public.material_progress;
create policy "Users read own material_progress"
  on public.material_progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users insert own material_progress" on public.material_progress;
create policy "Users insert own material_progress"
  on public.material_progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users update own material_progress" on public.material_progress;
create policy "Users update own material_progress"
  on public.material_progress for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete own material_progress" on public.material_progress;
create policy "Users delete own material_progress"
  on public.material_progress for delete
  to authenticated
  using ((select auth.uid()) = user_id);
