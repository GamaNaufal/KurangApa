-- KurangApa: Skill quiz verification records (Quick Quiz / Opsi 2)
-- Optional per-user table synced when authenticated; guests store locally in browser.

create table if not exists public.skill_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_id text not null references public.skills(id) on delete cascade,
  best_score integer not null check (best_score >= 0 and best_score <= 100),
  correct_count integer not null check (correct_count >= 0),
  total_questions integer not null check (total_questions > 0),
  passed boolean not null default false,
  verified_at timestamptz not null default now(),
  unique (user_id, skill_id),
  check (correct_count <= total_questions)
);

create index if not exists idx_skill_verifications_user_id
  on public.skill_verifications (user_id);

alter table public.skill_verifications enable row level security;

revoke all on public.skill_verifications from anon, authenticated;
grant select, insert, update, delete on public.skill_verifications to authenticated;
grant select, insert, update, delete on table public.skill_verifications to service_role;

drop policy if exists "Users read own skill_verifications" on public.skill_verifications;
create policy "Users read own skill_verifications"
  on public.skill_verifications for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users insert own skill_verifications" on public.skill_verifications;
create policy "Users insert own skill_verifications"
  on public.skill_verifications for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users update own skill_verifications" on public.skill_verifications;
create policy "Users update own skill_verifications"
  on public.skill_verifications for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete own skill_verifications" on public.skill_verifications;
create policy "Users delete own skill_verifications"
  on public.skill_verifications for delete
  to authenticated
  using ((select auth.uid()) = user_id);
