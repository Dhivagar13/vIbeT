create table if not exists public.timetable_slots (
  id uuid primary key default gen_random_uuid(),
  day_of_week integer not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  subject_id uuid references public.subjects(id) on delete set null,
  faculty_id uuid references public.profiles(id) on delete set null,
  room text,
  slot_type text not null default 'lecture' check (slot_type in ('lecture','lab','tutorial','break','free')),
  created_at timestamptz default now()
);
alter table public.timetable_slots enable row level security;
drop policy if exists "Authenticated can view timetable_slots" on public.timetable_slots;
create policy "Authenticated can view timetable_slots"
  on public.timetable_slots for select to authenticated using (true);
create index if not exists idx_timetable_slots_day on public.timetable_slots(day_of_week, start_time);
create index if not exists idx_timetable_slots_subject on public.timetable_slots(subject_id);
create index if not exists idx_timetable_slots_faculty on public.timetable_slots(faculty_id);
