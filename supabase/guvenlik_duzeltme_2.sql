-- ============================================================
-- GÜVENLİK DÜZELTMESİ 2 — guvenlik_duzeltme.sql'den SONRA çalıştırın (tekrar çalıştırmak zararsız).
-- guvenlik_duzeltme.sql, giriş yapmış kullanıcıya daha önce kapalı olan iç fonksiyonları
-- (_approve_profile, notify_user, _apply_student_program, billing_reminders ...) yanlışlıkla açtı.
-- Bu dosya izin listesi yöntemine geçer: giriş yapmış kullanıcı yalnızca aşağıdaki listedeki
-- yetkili (security definer) fonksiyonları çağırabilir; geri kalanları yalnızca veritabanının
-- kendisi (tetikleyiciler, zamanlanmış işler, diğer fonksiyonlar) çalıştırır.
-- Yeni bir RPC eklendiğinde bu listeye eklenmeli (ya da kendi dosyasında grant yazılmalı).
-- ============================================================

do $$
declare
  f record;
  allowed text[] := array[
    -- kural (RLS) yardımcıları
    '_scoped_staff_student', '_staff_can_log', '_staff_can_plan_student', '_staff_pair_ok', '_staff_status',
    'auth_is_staff', 'can_read_student', 'can_write_student', 'intern_can_access_student', 'is_admin',
    'is_admin_user', 'is_conversation_member', 'is_my_intern', 'mentor_can_see_student',
    '_survey_accepts', '_survey_response_open',
    -- abonelik
    'billing_admin_decide', 'billing_admin_delete_org', 'billing_admin_list', 'billing_admin_orgs',
    'billing_admin_payments', 'billing_admin_set', 'billing_admin_set_org', 'billing_admin_settings',
    'billing_admin_upsert_org', 'billing_cancel_payment', 'billing_join_org', 'billing_org_invite',
    'billing_org_members', 'billing_org_remove', 'billing_price', 'billing_report_payment', 'my_billing',
    'org_invite_info',
    -- mesajlaşma
    'conversation_members', 'conversation_read_state', 'create_group_conversation', 'edit_message',
    'hide_message', 'leave_conversation', 'mark_conversation_read', 'message_contacts', 'my_conversations',
    'my_reaction_alerts', 'my_read_receipts', 'react_message', 'send_bulk_message', 'send_message',
    'set_block', 'set_conversation_mute', 'set_conversation_receipts', 'set_read_receipts',
    'start_direct_conversation', 'unsend_message', 'update_group',
    -- pano / paylaşımlar
    'create_feed_post', 'feed_post_viewers', 'feed_suggestions', 'feed_view_summary', 'my_feed_students',
    'record_feed_view', 'set_feed_post_live', 'student_feed',
    -- geri bildirim
    'feedback_admin_delete', 'feedback_admin_list', 'feedback_admin_update',
    -- ajanda
    'cancel_appointment', 'dismiss_appointment_request', 'request_appointment_change', 'save_appointment',
    -- program / günlük / deneme
    'decide_student_program', 'decide_student_program_edited', 'submit_student_program',
    'withdraw_student_program', 'staff_log_study', 'staff_mark_missed', 'staff_submit_program',
    'staff_unlog_task', 'staff_withdraw_program', 'student_log_study', 'student_unlog_task',
    'student_set_target_net', 'save_exam_self_analysis', 'share_exam_analysis', 'student_exam_ranks',
    'students_signed_in', 'set_my_track', 'set_automation_prefs', 'postpone_task', 'unpostpone_task',
    'create_sample_student', 'delete_sample_student',
    -- kazanım havuzu (yönetici; içeride kontrol var)
    'merge_curriculum_topics', 'unmerge_curriculum_topics'
  ];
begin
  for f in
    select p.oid::regprocedure as sig, p.proname, pg_get_function_result(p.oid) as res
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef and p.prokind = 'f'
      and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
  loop
    if f.res in ('trigger', 'event_trigger') or not (f.proname = any(allowed)) then
      execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
      execute format('grant execute on function %s to service_role', f.sig);
    end if;
  end loop;
end $$;

notify pgrst, 'reload schema';
