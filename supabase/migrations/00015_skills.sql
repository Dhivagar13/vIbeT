create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  description text,
  level text check (level in ('Beginner','Intermediate','Advanced')),
  created_at timestamptz not null default now()
);

create table if not exists public.skill_assessments (
  id uuid primary key default gen_random_uuid(),
  skill_id uuid references public.skills(id) on delete cascade,
  title text not null,
  description text,
  questions jsonb not null default '[]'::jsonb,
  duration_mins integer not null default 15,
  level text not null default 'Beginner' check (level in ('Beginner','Intermediate','Advanced')),
  created_at timestamptz not null default now()
);

create table if not exists public.skill_results (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.skill_assessments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  score integer check (score between 0 and 100),
  answers jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique(assessment_id, user_id)
);

create table if not exists public.skill_projects (
  id uuid primary key default gen_random_uuid(),
  skill_id uuid references public.skills(id) on delete set null,
  title text not null,
  description text,
  difficulty text not null default 'Beginner' check (difficulty in ('Beginner','Intermediate','Advanced')),
  estimated_hours integer not null default 4,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.skills enable row level security;
alter table public.skill_assessments enable row level security;
alter table public.skill_results enable row level security;
alter table public.skill_projects enable row level security;

drop policy if exists "skills_select" on public.skills;
create policy "skills_select" on public.skills for select to authenticated using (true);

drop policy if exists "skills_insert" on public.skills;
create policy "skills_insert" on public.skills for insert to authenticated with check (public.is_faculty() or public.is_admin());

drop policy if exists "skills_update" on public.skills;
create policy "skills_update" on public.skills for update to authenticated using (public.is_faculty() or public.is_admin());

drop policy if exists "skills_delete" on public.skills;
create policy "skills_delete" on public.skills for delete to authenticated using (public.is_admin());

drop policy if exists "skill_assessments_select" on public.skill_assessments;
create policy "skill_assessments_select" on public.skill_assessments for select to authenticated using (true);

drop policy if exists "skill_assessments_insert" on public.skill_assessments;
create policy "skill_assessments_insert" on public.skill_assessments for insert to authenticated with check (public.is_faculty() or public.is_admin());

drop policy if exists "skill_assessments_update" on public.skill_assessments;
create policy "skill_assessments_update" on public.skill_assessments for update to authenticated using (public.is_faculty() or public.is_admin());

drop policy if exists "skill_assessments_delete" on public.skill_assessments;
create policy "skill_assessments_delete" on public.skill_assessments for delete to authenticated using (public.is_admin());

drop policy if exists "skill_results_select" on public.skill_results;
create policy "skill_results_select" on public.skill_results for select to authenticated using (auth.uid() = user_id or public.is_faculty() or public.is_admin());

drop policy if exists "skill_results_insert" on public.skill_results;
create policy "skill_results_insert" on public.skill_results for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "skill_results_update" on public.skill_results;
create policy "skill_results_update" on public.skill_results for update to authenticated using (auth.uid() = user_id or public.is_admin());

drop policy if exists "skill_results_delete" on public.skill_results;
create policy "skill_results_delete" on public.skill_results for delete to authenticated using (auth.uid() = user_id or public.is_admin());

drop policy if exists "skill_projects_select" on public.skill_projects;
create policy "skill_projects_select" on public.skill_projects for select to authenticated using (true);

drop policy if exists "skill_projects_insert" on public.skill_projects;
create policy "skill_projects_insert" on public.skill_projects for insert to authenticated with check (public.is_faculty() or public.is_admin());

drop policy if exists "skill_projects_update" on public.skill_projects;
create policy "skill_projects_update" on public.skill_projects for update to authenticated using (public.is_faculty() or public.is_admin());

drop policy if exists "skill_projects_delete" on public.skill_projects;
create policy "skill_projects_delete" on public.skill_projects for delete to authenticated using (public.is_admin());

create index if not exists idx_skill_assessments_skill_id on public.skill_assessments(skill_id);
create index if not exists idx_skill_results_assessment_id on public.skill_results(assessment_id);
create index if not exists idx_skill_results_user_id on public.skill_results(user_id);
create index if not exists idx_skill_projects_skill_id on public.skill_projects(skill_id);
