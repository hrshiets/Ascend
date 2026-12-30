create table public.plans (
 owner uuid primary key references auth.users(id) on delete cascade,
 version integer not null default 1,
 body jsonb not null
);
alter table public.plans enable row level security;
revoke all on public.plans from anon, authenticated;
grant select, insert, update on public.plans to authenticated;
create policy "Only my planner" on public.plans for all to authenticated
using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
