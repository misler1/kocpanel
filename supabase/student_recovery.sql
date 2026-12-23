begin;

create table if not exists public.student_recovery (
  student_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  pending_email text,
  pending_code_hash text,
  pending_until timestamptz,
  verification_requested_at timestamptz,
  reset_requested_at timestamptz
);

alter table public.student_recovery enable row level security;
revoke all on public.student_recovery from public, anon, authenticated;
grant select, insert, update on public.student_recovery to service_role;

create or replace function public.request_student_recovery_verification(
  p_student_id uuid, p_email text, p_code_hash text
) returns boolean language sql set search_path = '' as $$
  with updated as (
    insert into public.student_recovery as recovery (
      student_id, pending_email, pending_code_hash, pending_until, verification_requested_at
    ) values (p_student_id, p_email, p_code_hash, now() + interval '20 minutes', now())
    on conflict (student_id) do update set
      pending_email = excluded.pending_email,
      pending_code_hash = excluded.pending_code_hash,
      pending_until = excluded.pending_until,
      verification_requested_at = excluded.verification_requested_at
    where recovery.verification_requested_at is null
      or recovery.verification_requested_at < now() - interval '1 minute'
    returning student_id
  )
  select exists (select from updated);
$$;

revoke all on function public.request_student_recovery_verification(uuid, text, text) from public, anon, authenticated;
grant execute on function public.request_student_recovery_verification(uuid, text, text) to service_role;

create or replace function public.reserve_student_password_reset(p_login_email text)
returns table (student_id uuid, email text)
language sql security definer set search_path = '' as $$
  update public.student_recovery as recovery
  set reset_requested_at = now()
  from auth.users as account, public.profiles as profile
  where recovery.student_id = account.id
    and profile.id = account.id
    and profile.role = 'ogrenci'
    and account.email = p_login_email
    and recovery.email is not null
    and (recovery.reset_requested_at is null or recovery.reset_requested_at < now() - interval '1 minute')
  returning recovery.student_id, recovery.email;
$$;

revoke all on function public.reserve_student_password_reset(text) from public, anon, authenticated;
grant execute on function public.reserve_student_password_reset(text) to service_role;

notify pgrst, 'reload schema';
commit;
