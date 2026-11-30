-- ============================================================
-- GÜVENLİK DÜZELTMESİ (guvenlik_denetimi.sql + Security Advisor bulguları)
-- Supabase SQL Editor'da bir kez çalıştırın. Tekrar çalıştırmak zararsızdır.
--
-- 1) Anket yanıtları (ad + telefon) giriş yapmadan herkesçe okunabiliyordu -> yalnızca anketin sahibi koç okur.
--    Anket gönderme kuralları da sıkılaştı: yalnızca açık ankete, yanıt da yeni oluşturulmuş bir gönderime eklenir.
-- 2) Giriş yapmamış ziyaretçinin (anon) tablolardaki yetkileri kaldırıldı; yalnızca anket formunun ihtiyacı kaldı.
--    (Satır güvenliği zaten engelliyordu; bu ikinci kilit.) Ayrıca TRUNCATE/TRIGGER/REFERENCES yetkileri kalktı.
-- 3) Yetkili (security definer) fonksiyonları ziyaretçi çağıramaz; tetikleyici fonksiyonlarını kimse elle çağıramaz.
--    Ziyaretçiye açık kalan tek fonksiyon: kurum davet bilgisi (org_invite_info) ve anket kural yardımcıları.
-- 4) Bundan sonra eklenecek tablo ve fonksiyonlar ziyaretçiye kendiliğinden açılmaz.
-- 5) search_path'i sabit olmayan fonksiyonlar sabitlendi.
-- ============================================================

-- ---------- 1) ANKETLER ----------
create or replace function _survey_accepts(p_survey uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from surveys s where s.id = p_survey and (s.is_active or s.coach_id = auth.uid()));
$$;

-- Cevaplar yalnızca son 2 saatte oluşturulmuş ve hâlâ açık bir ankete ait gönderime eklenebilir
create or replace function _survey_response_open(p_response uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from survey_responses r
    where r.id = p_response
      and r.submitted_at > now() - interval '2 hours'
      and _survey_accepts(r.survey_id)
  );
$$;

revoke all on function _survey_accepts(uuid), _survey_response_open(uuid) from public;
grant execute on function _survey_accepts(uuid), _survey_response_open(uuid) to anon, authenticated, service_role;

drop policy if exists "anon can select own response" on survey_responses;
drop policy if exists "anon can insert responses" on survey_responses;
drop policy if exists "anyone can submit responses" on survey_responses;
drop policy if exists "anon can insert answers" on survey_answers;
drop policy if exists "anyone can submit answers" on survey_answers;

drop policy if exists survey_responses_submit on survey_responses;
create policy survey_responses_submit on survey_responses for insert to anon, authenticated
  with check (_survey_accepts(survey_id));

drop policy if exists survey_responses_owner_read on survey_responses;
create policy survey_responses_owner_read on survey_responses for select to authenticated
  using (exists (select 1 from surveys s where s.id = survey_id and s.coach_id = auth.uid()) or is_admin_user());

drop policy if exists survey_answers_submit on survey_answers;
create policy survey_answers_submit on survey_answers for insert to anon, authenticated
  with check (_survey_response_open(response_id));

-- ---------- 2) ZİYARETÇİ (anon) TABLO YETKİLERİ ----------
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('revoke all on table public.%I from anon', t.tablename);
    execute format('revoke truncate, trigger, references on table public.%I from authenticated', t.tablename);
  end loop;
end $$;

-- Anket formu (giriş gerektirmez): anketi okur, gönderimi ve cevapları ekler
grant select on surveys, survey_subjects, survey_topics, survey_options, survey_questions to anon;
grant insert on survey_responses, survey_answers to anon;

-- ---------- 3) YETKİLİ FONKSİYONLAR ----------
do $$
declare
  f record;
  anon_policy_text text;
begin
  -- Ziyaretçinin hâlâ eriştiği tabloların kurallarında geçen fonksiyonlar ziyaretçiye açık kalmalı
  select coalesce(string_agg(coalesce(qual, '') || ' ' || coalesce(with_check, ''), ' '), '') into anon_policy_text
  from pg_policies
  where schemaname = 'public'
    and tablename in ('surveys', 'survey_subjects', 'survey_topics', 'survey_options', 'survey_questions', 'survey_responses', 'survey_answers')
    and roles && array['public', 'anon']::name[];

  for f in
    select p.oid::regprocedure as sig, p.proname, pg_get_function_result(p.oid) as res
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef and p.prokind = 'f'
      and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
  loop
    if f.res in ('trigger', 'event_trigger') or f.proname = 'rls_auto_enable' then
      -- Tetikleyici çalışırken yetki aranmaz; elle (/rest/v1/rpc) çağrılmasına gerek yok
      execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
    elsif f.proname in ('org_invite_info', '_survey_accepts', '_survey_response_open')
       or anon_policy_text ~ ('\m' || f.proname || '\s*\(') then
      null; -- ziyaretçiye açık kalır
    else
      execute format('revoke execute on function %s from public, anon', f.sig);
      execute format('grant execute on function %s to authenticated, service_role', f.sig);
    end if;
  end loop;
end $$;

-- ---------- 4) YENİ NESNELER ZİYARETÇİYE KENDİLİĞİNDEN AÇILMASIN ----------
alter default privileges for role postgres in schema public revoke all on tables from anon;
alter default privileges for role postgres in schema public revoke execute on functions from public, anon;

-- ---------- 5) search_path SABİTLEME ----------
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prokind = 'f'
      and p.proname in ('_clear_appointment_request', '_billing_ref', '_task_date', 'handle_new_user',
                        '_normalize_for_filter', '_notif_pref_key', 'question_logs_done_clears_missed',
                        'protect_notification_update', 'contains_profanity')
      and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
      and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) cfg where cfg like 'search_path=%')
  loop
    execute format('alter function %s set search_path = public, extensions', f.sig);
  end loop;
end $$;

notify pgrst, 'reload schema';
