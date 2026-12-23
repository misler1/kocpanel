import { after } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { studentEmailFromPhone } from '@/lib/student-account';
import { sendStudentRecoveryEmail } from '@/lib/student-recovery';
import { clientIp, rateLimit } from '@/lib/spam-guard';
import { SITE_URL } from '@/lib/site';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.phone === 'string' && body.phone.length <= 30 ? studentEmailFromPhone(body.phone) : null;
  if (!email) return Response.json({ error: 'Telefon numaranı 05XX XXX XX XX biçiminde yaz.' }, { status: 400 });
  const accepted = () => Response.json({ ok: true });
  if (!rateLimit(`student-password-reset:${clientIp(request)}`, 10, 60_000)) return accepted();
  if (!process.env.RESEND_API_KEY) {
    return Response.json({ error: 'Şifre sıfırlama hizmeti şu anda kullanılamıyor. Biraz sonra tekrar dene.' }, { status: 503 });
  }

  // Kayıtlı hesap ile bilinmeyen telefon için aynı yanıt sürecini kullan.
  after(() => sendResetLink(email));
  return accepted();
}

async function sendResetLink(email: string) {
  const admin = createAdminClient();
  const { data: recovery, error: recoveryError } = await admin.rpc('reserve_student_password_reset', {
    p_login_email: email,
  }).maybeSingle<{ student_id: string; email: string }>();
  if (recoveryError) console.error('Öğrenci şifre sıfırlama isteği kaydedilemedi.', recoveryError.code);
  if (!recovery?.email) return;

  const { data, error } = await admin.auth.admin.generateLink({ type: 'recovery', email });
  if (error || data.user.id !== recovery.student_id || !data.properties.hashed_token) return;
  const link = new URL('/sifre-sifirla?ogrenci=1', SITE_URL);
  link.hash = new URLSearchParams({ token_hash: data.properties.hashed_token, type: 'recovery' }).toString();
  await sendStudentRecoveryEmail(recovery.email, 'KoçDefterim öğrenci şifreni yenile',
    `Yeni bir öğrenci şifresi belirlemek için bağlantıyı aç:\n\n${link.href}\n\nBağlantı tek kullanımlıktır. Bu isteği sen yapmadıysan e-postayı yok sayabilirsin.`);
}
