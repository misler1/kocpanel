-- ============================================================
-- 1) Koç kaydında anında deneme: yeni koç/öğretmen kaydı kendiliğinden onaylanır (hoş geldiniz mesajı ve e-postası
--    gider), ilk girişte deneme süresi başlar. ŞÜPHELİ kayıt (adda rakam/bağlantı, geçici e-posta adresi, son 1 saatte
--    çok sayıda kayıt) eskisi gibi yönetici onayına düşer. Yöneticiye her durumda "Yeni koç kaydı" bildirimi gider.
--    Ayarlar > Abonelikler > Fiyatlar ve banka > "Yeni koçları kendiliğinden onayla" ile kapatılabilir.
-- 2) Kurum daveti: kurumsal aboneliği yöneten koç, Abonelik sayfasından davet bağlantısı paylaşır
--    (kocdefterim.com/kayit?davet=KOD). Bağlantıyla kaydolan ya da hesabı olup bağlantıyı açan koç kuruma bağlanır
--    (koç sınırı kontrol edilir; davetle gelen kayıt şüpheli sayılmaz).
-- ÖNCE abonelik.sql, notifications.sql ve staff_approval_welcome.sql çalıştırılmış olmalı.
-- Supabase SQL Editor'da BİR KEZ çalıştırın; tekrar çalıştırmak zararsızdır.
--
-- Geri alma (eski davranış: her koç onay bekler):
--   update billing_settings set auto_approve = false;
-- ============================================================

alter table billing_settings add column if not exists auto_approve boolean not null default true;
alter table billing_orgs add column if not exists invite_code text unique;

-- Yetki alanı koruması: kendiliğinden onay (aşağıdaki tetikleyici) için işlem içi izin bayrağı
create or replace function protect_profile_privileged_columns()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or auth.role() = 'service_role' or current_setting('kd.auto_approve', true) = '1' then
    return new;
  end if;
  if (new.role is distinct from old.role
      or new.is_admin is distinct from old.is_admin
      or new.is_approved is distinct from old.is_approved)
     and not exists (select 1 from profiles p where p.id = auth.uid() and p.is_admin = true) then
    raise exception 'Bu alanları değiştirme yetkiniz yok';
  end if;
  return new;
end $$;

-- Kayıt şüpheli mi? Boş metin = şüpheli değil; değilse nedeni
create or replace function _signup_suspicion(p_id uuid, p_name text) returns text
language plpgsql stable security definer set search_path = public as $$
declare
  v_email text;
  v_domain text;
  v_recent int;
begin
  select email into v_email from auth.users where id = p_id;
  v_domain := lower(split_part(coalesce(v_email, ''), '@', 2));
  if length(trim(coalesce(p_name, ''))) < 5 or position(' ' in trim(coalesce(p_name, ''))) = 0 then return 'ad soyad eksik'; end if;
  if p_name ~ '[0-9]' or p_name ~* '(https?:|www\.|\.com|@)' then return 'adda rakam ya da bağlantı var'; end if;
  if v_domain = any (array['mailinator.com', 'yopmail.com', 'guerrillamail.com', 'sharklasers.com', '10minutemail.com',
       'tempmail.com', 'temp-mail.org', 'trashmail.com', 'getnada.com', 'dispostable.com', 'maildrop.cc', 'throwawaymail.com',
       'fakeinbox.com', 'mailnesia.com', 'moakt.com', 'emailondeck.com', 'mohmal.com', 'tempmailo.com', 'minuteinbox.com',
       'tempail.com', 'spamgourmet.com', 'grr.la', 'mintemail.com']) then
    return 'geçici e-posta adresi';
  end if;
  select count(*) into v_recent from profiles where role in ('koc', 'ogretmen') and created_at > now() - interval '1 hour';
  if v_recent > 10 then return 'son 1 saatte çok sayıda koç kaydı'; end if;
  return '';
end $$;
revoke all on function _signup_suspicion(uuid, text) from public, anon, authenticated;

-- Hesabı onayla (hoş geldiniz mesajı/e-postası trg_staff_approved ile gider)
create or replace function _approve_profile(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform set_config('kd.auto_approve', '1', true);
  update profiles set is_approved = true where id = p_id and not coalesce(is_approved, false);
  perform set_config('kd.auto_approve', '', true);
end $$;
revoke all on function _approve_profile(uuid) from public, anon, authenticated;

-- Yeni koç/öğretmen kaydı: kendiliğinden onay ya da yönetici onayı + yöneticiye bildirim
create or replace function trg_notify_new_coach()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_reason text;
  v_auto boolean;
begin
  if new.role not in ('koc', 'ogretmen') or coalesce(new.is_approved, false) or coalesce(new.is_system, false) then
    return new;
  end if;
  select auto_approve into v_auto from billing_settings where id = 1;
  v_reason := _signup_suspicion(new.id, new.full_name);
  if coalesce(v_auto, false) and v_reason = '' then
    perform _approve_profile(new.id);
    perform notify_admins('koc', 'Yeni koç kaydı',
      coalesce(new.full_name, 'Bir koç') || ' kayıt oldu; deneme süresi başladı.', '/ayarlar/abonelikler');
  else
    perform notify_admins('koc', 'Yeni koç kaydı',
      coalesce(new.full_name, 'Bir koç') || ' kayıt oldu, onayınızı bekliyor'
      || case when v_reason <> '' then ' (kontrol: ' || v_reason || ').' else '.' end, '/ayarlar');
  end if;
  return new;
exception when others then
  raise warning 'trg_notify_new_coach: %', sqlerrm; -- kayıt yine de tamamlanır (onay bekler)
  return new;
end $$;
drop trigger if exists trg_notify_new_coach on profiles;
create trigger trg_notify_new_coach after insert on profiles
  for each row execute function trg_notify_new_coach();

-- ─── Kurum daveti ──────────────────────────────────────────────
-- Herkese açık: davet kodunun kurum adı (kayıt sayfasında "X kurumuna katılıyorsunuz")
create or replace function org_invite_info(p_code text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('name', o.name,
    'full', o.coach_limit is not null and (select count(*) from billing_accounts a where a.org_id = o.id) >= o.coach_limit)
  from billing_orgs o where o.invite_code = upper(trim(p_code)) and length(trim(p_code)) >= 8;
$$;

-- Kurumu yöneten koç: davet kodu (yoksa oluşturur; p_new ile yenisi — eski bağlantı geçersiz olur)
create or replace function billing_org_invite(p_new boolean default false) returns text
language plpgsql security definer set search_path = public as $$
declare
  o billing_orgs%rowtype;
begin
  select bo.* into o from billing_orgs bo join billing_accounts a on a.org_id = bo.id
   where a.profile_id = auth.uid() and bo.owner_id = auth.uid();
  if not found then raise exception 'Yalnızca kurumu yöneten koç davet bağlantısı oluşturabilir'; end if;
  if o.invite_code is null or p_new then
    update billing_orgs set invite_code = upper(substr(md5(random()::text || clock_timestamp()::text), 1, 10))
    where id = o.id returning * into o;
  end if;
  return o.invite_code;
end $$;

-- Davet bağlantısıyla kuruma katıl (giriş yapmış koç). Kayıt onay bekliyorsa davetle onaylanır.
create or replace function billing_join_org(p_code text) returns text
language plpgsql security definer set search_path = public as $$
declare
  o billing_orgs%rowtype;
  v_count int;
begin
  if auth.uid() is null then raise exception 'Önce giriş yapın'; end if;
  if not exists (select 1 from profiles where id = auth.uid() and role in ('koc', 'ogretmen')) then
    raise exception 'Kuruma yalnızca koç ve öğretmen hesapları katılabilir';
  end if;
  select * into o from billing_orgs where invite_code = upper(trim(p_code));
  if not found then raise exception 'Davet bağlantısı geçersiz ya da yenilenmiş. Kurumunuzdan yeni bağlantı isteyin.'; end if;
  if exists (select 1 from billing_accounts where profile_id = auth.uid() and org_id = o.id) then return o.name; end if;
  select count(*) into v_count from billing_accounts where org_id = o.id;
  if o.coach_limit is not null and v_count >= o.coach_limit then
    raise exception 'Kurumun koç sınırı (%) dolu. Kurumu yöneten koç paketini büyütmeli.', o.coach_limit;
  end if;
  insert into billing_accounts (profile_id, plan, ends_at, org_id, ref_code, note)
  values (auth.uid(), 'trial', now(), o.id, _billing_ref(), 'Davetle kuruma katıldı')
  on conflict (profile_id) do update set org_id = o.id, updated_at = now();
  perform _approve_profile(auth.uid());
  if o.owner_id is not null and o.owner_id <> auth.uid() then
    perform notify_user(o.owner_id, 'odeme', 'Kurumunuza koç katıldı',
      coalesce((select full_name from profiles where id = auth.uid()), 'Bir koç') || ' davet bağlantınızla ' || o.name || ' kurumuna katıldı.',
      '/abonelik', 0);
  end if;
  return o.name;
end $$;

-- Kurumu yöneten koç: kurumdaki koçlar ve çıkarma
create or replace function billing_org_members() returns table (profile_id uuid, full_name text, students int, is_owner boolean)
language plpgsql stable security definer set search_path = public as $$
declare v_org uuid;
begin
  select bo.id into v_org from billing_orgs bo join billing_accounts a on a.org_id = bo.id
   where a.profile_id = auth.uid() and bo.owner_id = auth.uid();
  if v_org is null then return; end if;
  return query
  select p.id, p.full_name,
         (select count(*)::int from students s where s.coach_id = p.id and s.status::text <> 'pasif'),
         p.id = auth.uid()
  from billing_accounts a join profiles p on p.id = a.profile_id
  where a.org_id = v_org order by (p.id = auth.uid()) desc, p.full_name;
end $$;

create or replace function billing_org_remove(p_profile uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_org uuid;
begin
  select bo.id into v_org from billing_orgs bo join billing_accounts a on a.org_id = bo.id
   where a.profile_id = auth.uid() and bo.owner_id = auth.uid();
  if v_org is null then raise exception 'Yalnızca kurumu yöneten koç'; end if;
  if p_profile = auth.uid() then raise exception 'Kendinizi çıkaramazsınız'; end if;
  -- Kurumdan çıkan koç kendi hesabına döner (deneme süresi bitmiş sayılır; ödeme yapınca açılır)
  update billing_accounts set org_id = null, plan = case when plan = 'free' and ends_at is null then 'trial' else plan end,
    ends_at = least(coalesce(ends_at, now()), now()), updated_at = now()
  where profile_id = p_profile and org_id = v_org;
end $$;

-- Yönetici ayarı: kendiliğinden onay
create or replace function billing_admin_settings(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform _billing_admin_check();
  update billing_settings set
    tiers = coalesce(p->'tiers', tiers),
    yearly_discount = coalesce((p->>'yearly_discount')::int, yearly_discount),
    org_discounts = coalesce(p->'org_discounts', org_discounts),
    trial_days = coalesce((p->>'trial_days')::int, trial_days),
    grace_days = coalesce((p->>'grace_days')::int, grace_days),
    auto_approve = coalesce((p->>'auto_approve')::boolean, auto_approve),
    bank_name = case when p ? 'bank_name' then nullif(trim(p->>'bank_name'), '') else bank_name end,
    account_name = case when p ? 'account_name' then nullif(trim(p->>'account_name'), '') else account_name end,
    iban = case when p ? 'iban' then nullif(upper(replace(p->>'iban', ' ', '')), '') else iban end,
    updated_at = now()
  where id = 1;
end $$;

revoke all on function org_invite_info(text) from public;
grant execute on function org_invite_info(text) to anon, authenticated;
do $$
declare f text;
begin
  foreach f in array array['billing_org_invite(boolean)', 'billing_join_org(text)', 'billing_org_members()', 'billing_org_remove(uuid)'] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

notify pgrst, 'reload schema';
