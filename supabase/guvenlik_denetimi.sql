-- ============================================================
-- GÜVENLİK DENETİMİ — YALNIZCA OKUR, HİÇBİR ŞEYİ DEĞİŞTİRMEZ.
-- Supabase SQL Editor'da çalıştırın; çıkan tabloyu (Results) kopyalayıp Claude'a gönderin.
-- Her satır bir bulgudur: tür, nesne ve ayrıntı. Boş sonuç = bu kontrollerde sorun yok.
-- ============================================================

with
-- 1) RLS'i kapalı tablolar (herkes, izin verildiyse, bütün satırları okuyup yazabilir)
no_rls as (
  select '1-RLS kapalı tablo' as tur, c.relname::text as nesne,
         'Satır güvenliği (RLS) açık değil' as ayrinti
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity
),
-- 2) Giriş yapmamış kullanıcıya (anon) verilmiş tablo yetkileri
anon_grants as (
  select '2-anon tablo yetkisi' as tur, table_name::text as nesne,
         string_agg(privilege_type, ', ' order by privilege_type) as ayrinti
  from information_schema.role_table_grants
  where table_schema = 'public' and grantee = 'anon'
  group by table_name
),
-- 3) Koşulsuz (true) kurallar: hangi rolde, hangi işlem
open_policies as (
  select '3-koşulsuz kural' as tur, tablename::text || ' / ' || policyname as nesne,
         cmd || ' · roller: ' || array_to_string(roles, ',') ||
         coalesce(' · using: ' || qual, '') || coalesce(' · check: ' || with_check, '') as ayrinti
  from pg_policies
  where schemaname = 'public'
    and (coalesce(trim(qual), '') in ('true', '(true)') or coalesce(trim(with_check), '') in ('true', '(true)'))
),
-- 4) Giriş yapmamış kullanıcının çalıştırabildiği yetkili (security definer) fonksiyonlar
anon_definer as (
  select '4-anon çalıştırabilir (definer)' as tur, p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as nesne,
         'security definer; anon EXECUTE yetkili' as ayrinti
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prosecdef and has_function_privilege('anon', p.oid, 'EXECUTE')
),
-- 5) Giriş yapmış herkesin çalıştırabildiği yetkili fonksiyonlar (içinde yetki kontrolü olmalı)
auth_definer as (
  select '5-authenticated çalıştırabilir (definer)' as tur, p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as nesne,
         case when pg_get_functiondef(p.oid) ~* '(auth\.uid\(\)|is_admin_user|_billing_admin_check|auth_is_staff)' then 'kontrol var gibi'
              else 'İÇİNDE auth.uid()/yönetici kontrolü YOK' end as ayrinti
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prosecdef and p.prokind = 'f'
    and has_function_privilege('authenticated', p.oid, 'EXECUTE')
    and pg_get_function_result(p.oid) <> 'trigger'
),
-- 6) Herkese açık dosya depoları
public_buckets as (
  select '6-herkese açık depo' as tur, id::text as nesne, 'public = true' as ayrinti
  from storage.buckets where public
),
-- 7) search_path'i sabitlenmemiş yetkili fonksiyonlar (araya sahte fonksiyon sokulabilir)
no_search_path as (
  select '7-search_path yok (definer)' as tur, p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as nesne,
         'security definer ama search_path ayarlı değil' as ayrinti
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prosecdef
    and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) cfg where cfg like 'search_path=%')
),
-- 8) Kendi profilini değiştiren kullanıcıdan korunan alanlar (tetikleyici var mı)
profile_guard as (
  select '8-profil koruması' as tur, 'profiles' as nesne,
         case when exists (select 1 from pg_trigger where tgname = 'trg_protect_profile_privileged_columns' and not tgisinternal)
              and exists (select 1 from pg_trigger where tgname = 'trg_protect_profile_insert' and not tgisinternal)
              then 'var (sorun yok)' else 'EKSİK: rol/yönetici/onay alanları korunmuyor' end as ayrinti
)
select * from no_rls
union all select * from anon_grants
union all select * from open_policies
union all select * from anon_definer
union all select * from auth_definer where ayrinti <> 'kontrol var gibi'
union all select * from public_buckets
union all select * from no_search_path
union all select * from profile_guard
order by 1, 2;
