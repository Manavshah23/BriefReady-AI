create table projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  title text not null,
  created_at timestamptz default now()
);
create table analysis_versions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects on delete cascade,
  request text not null,
  data jsonb not null,
  created_at timestamptz default now()
);
create index on projects (user_id);
create index on analysis_versions (project_id);
alter table projects enable row level security;
alter table analysis_versions enable row level security;
create policy own_projects on projects for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_versions on analysis_versions for all
  using (exists (select 1 from projects p where p.id = project_id and p.user_id = auth.uid()))
  with check (exists (select 1 from projects p where p.id = project_id and p.user_id = auth.uid()));
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.projects, public.analysis_versions to authenticated;
