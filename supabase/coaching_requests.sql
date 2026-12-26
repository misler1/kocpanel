-- Apply before deploying the public consultation form.
create table if not exists public.coaching_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 80),
  phone text not null check (phone ~ '^05[0-9]{9}$'),
  expectations text[] not null check (cardinality(expectations) between 1 and 6),
  contacted boolean not null default false
);
alter table public.coaching_requests enable row level security;
revoke all on public.coaching_requests from public, anon, authenticated;
grant select, insert, update, delete on public.coaching_requests to service_role;
create index if not exists coaching_requests_recent on public.coaching_requests(created_at desc);
