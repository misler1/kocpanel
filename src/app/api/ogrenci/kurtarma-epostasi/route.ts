import { randomBytes } from 'node:crypto';
import { createClient as createAuthClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isPlaceholderEmail } from '@/lib/student-account';
import { recoveryCodeHash, sendStudentRecoveryEmail } from '@/lib/student-recovery';
import { rateLimit } from '@/lib/spam-guard';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return Response.json({ error: 'Öğrenci girişi yapın.' }, { status: 401 });
  const admin = createAdminClient();
  const { data: profile } = await admin.from('profiles').select('role,is_approved,must_change_password').eq('id', user.id).single();
  if (profile?.role !== 'ogrenci' || !profile.is_approved || profile.must_change_password) {
    return Response.json({ error: 'Öğrenci hesabınızı etkinleştirip ilk şifrenizi değiştirin.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (typeof body?.code === 'string') {
    const code = body.code.trim();
    const invalid = () => Response.json({ error: 'Kod geçersiz veya süresi dolmuş. Yeni bir kod iste.' }, { status: 400 });
    if (!/^[a-f0-9]{32}$/.test(code)) return invalid();
    const hash = recoveryCodeHash(code);
    const { data: pending, error: lookupError } = await admin.from('student_recovery').select('pending_email')
      .eq('student_id', user.id).eq('pending_code_hash', hash).gt('pending_until', new Date().toISOString()).maybeSingle();
    if (lookupError) return unavailable();
    if (!pending?.pending_email) return invalid();
    const { data, error } = await admin.from('student_recovery').update({
      email: pending.pending_email, pending_email: null, pending_code_hash: null, pending_until: null,
    }).eq('student_id', user.id).eq('pending_code_hash', hash).gt('pending_until', new Date().toISOString()).select('email').maybeSingle();
    if (error) return unavailable();
    return data ? Response.json({ email: data.email }) : invalid();
  }

  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || isPlaceholderEmail(email)) {
    return Response.json({ error: 'Geçerli bir e-posta adresi yaz.' }, { status: 400 });
  }
  if (typeof body?.password !== 'string' || !body.password || body.password.length > 1024) {
    return Response.json({ error: 'Mevcut şifreni yaz.' }, { status: 400 });
  }
  if (!process.env.RESEND_API_KEY) return unavailable();
  if (!rateLimit(`student-recovery-verify:${user.id}`, 5, 60_000)) return waitBeforeRetry();

  const auth = createAuthClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data: verified, error: authError } = await auth.auth.signInWithPassword({ email: user.email, password: body.password });
  if (authError || verified.user?.id !== user.id) {
    return Response.json({ error: 'Mevcut şifren doğrulanamadı.' }, { status: 400 });
  }
  await auth.auth.signOut({ scope: 'local' });

  const code = randomBytes(16).toString('hex');
  const { data: reserved, error } = await admin.rpc('request_student_recovery_verification', {
    p_student_id: user.id, p_email: email, p_code_hash: recoveryCodeHash(code),
  });
  if (error) return unavailable();
  if (!reserved) return waitBeforeRetry();
  const sent = await sendStudentRecoveryEmail(email, 'KoçDefterim kurtarma e-postasını doğrula',
    `Kurtarma e-postanı doğrulamak için aşağıdaki kodu KoçDefterim'deki Bilgilerim sayfasına yapıştır. Kod 20 dakika geçerli.\n\n${code}\n\nBu işlemi sen başlatmadıysan e-postayı yok sayabilirsin.`);
  return sent ? Response.json({ ok: true }) : unavailable();
}

function unavailable() {
  return Response.json({ error: 'Kurtarma e-postası işlemi şu anda tamamlanamadı. Biraz sonra tekrar dene.' }, { status: 503 });
}

function waitBeforeRetry() {
  return Response.json({ error: 'Yeni bir kod istemeden önce bir dakika bekle.' }, { status: 429 });
}
