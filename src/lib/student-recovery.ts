import { createHash } from 'node:crypto';

export function recoveryCodeHash(code: string) {
  return createHash('sha256').update(code).digest('hex');
}

export async function sendStudentRecoveryEmail(to: string, subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM || 'KoçDefterim <bilgi@kocdefterim.com.tr>',
      to: [to], subject, text,
    }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!response?.ok) console.error('Öğrenci kurtarma e-postası gönderilemedi.', response?.status);
  return !!response?.ok;
}
