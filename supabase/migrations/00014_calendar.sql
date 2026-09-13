create table if not exists public.academic_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date date not null,
  type text not null check (type in ('exam','holiday','deadline','event')),
  description text,
  created_at timestamptz default now()
);
alter table public.academic_events enable row level security;
drop policy if exists "Authenticated can view academic_events" on public.academic_events;
create policy "Authenticated can view academic_events"
  on public.academic_events for select to authenticated using (true);
drop policy if exists "Staff can manage academic_events" on public.academic_events;
create policy "Staff can manage academic_events"
  on public.academic_events for all to authenticated using (
    exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','faculty','hod','exam_cell_coordinator'))
  ) with check (
    exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','faculty','hod','exam_cell_coordinator'))
  );
create index if not exists idx_academic_events_date on public.academic_events(date);
create index if not exists idx_academic_events_type on public.academic_events(type);
