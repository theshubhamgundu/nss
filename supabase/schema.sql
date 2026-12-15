-- Parliament 2K26 registration setup

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_number text not null,
  email text not null,
  branch text not null,
  section text not null,
  year text not null,
  created_at timestamptz not null default now()
);

create index if not exists registrations_created_at_idx
  on public.registrations (created_at desc);

alter table public.registrations enable row level security;

grant usage on schema public to anon, authenticated;
grant insert on public.registrations to anon, authenticated;
grant select on public.registrations to authenticated;

drop policy if exists "Anyone can submit registrations" on public.registrations;
create policy "Anyone can submit registrations"
  on public.registrations
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Authenticated admins can view registrations" on public.registrations;
create policy "Authenticated admins can view registrations"
  on public.registrations
  for select
  to authenticated
  using ((auth.jwt() ->> 'email') = 'vgnt@nss.in');
