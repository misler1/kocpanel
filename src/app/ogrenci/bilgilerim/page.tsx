import { getStudentContext } from '@/lib/student-context';
import { OgrenciBilgilerClient } from './OgrenciBilgilerClient';
import { createAdminClient } from '@/lib/supabase/admin';
import { RecoveryEmailForm } from './RecoveryEmailForm';

export default async function OgrenciBilgilerimPage() {
  const { student, profile, user } = await getStudentContext();
  const recovery = process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.RESEND_API_KEY
    ? await createAdminClient().from('student_recovery').select('email').eq('student_id', user.id).maybeSingle()
    : null;

  return (
    <div className="space-y-3">
      {recovery && !recovery.error && <RecoveryEmailForm initialEmail={recovery.data?.email ?? null} />}
      {student ? <OgrenciBilgilerClient student={student} /> : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 text-center text-sm text-[var(--ink-muted)]">
          Merhaba {profile.full_name}. Hesabın henüz bir öğrenci kaydına bağlanmamış. Koçunla iletişime geç.
        </div>
      )}
    </div>
  );
}
