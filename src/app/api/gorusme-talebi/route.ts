import { createAdminClient } from '@/lib/supabase/admin';
import { clientIp, looksLikeBot, rateLimit } from '@/lib/spam-guard';
import { parseRequest } from '@/lib/coaching-request';
import { notifyAdminsByEmail } from '@/lib/admin-email';

export async function POST(request: Request) {
  const fail = (status: number, error: string) => Response.json({ error }, { status });
  if (!rateLimit('gorusme:' + clientIp(request), 8, 3600000))
    return fail(429, 'Çok fazla deneme yapıldı. Lütfen daha sonra tekrar dene.');
  const body = await request.json().catch(() => null);
  if (!body || looksLikeBot(body)) return fail(400, 'Sayfayı yenile ve formu tekrar doldur.');
  const row = parseRequest(body);
  if (!row) return fail(400, 'Adını, telefonunu, beklenti seçimlerini ve iletişim iznini kontrol et.');
  const admin = createAdminClient();
  const table = admin.from('coaching_requests');
  const { count, error } = await table.select('id', { head: true, count: 'exact' })
    .gte('created_at', new Date(Date.now() - 600000).toISOString());
  if (error || count === null || count >= 20)
    return fail(503, 'Talebin kaydedilemedi. Lütfen birkaç dakika sonra tekrar dene.');
  const { data: saved, error: insertError } = await table.insert(row).select('id').single();
  if (insertError || !saved)
    return fail(503, 'Talebin kaydedilemedi. Lütfen birkaç dakika sonra tekrar dene.');
  await notifyAdminsByEmail(admin, {
    subject: 'Yeni koçluk görüşmesi talebi', heading: 'Koçluk görüşmesi istendi',
    lines: ['İletişim bilgileri ve beklentiler yönetim panelinde.'],
    linkPath: '/kocluk-talepleri', linkLabel: 'Talepleri aç',
  }).catch(() => false);
  return Response.json({ ok: true, conversionId: saved.id });
}
