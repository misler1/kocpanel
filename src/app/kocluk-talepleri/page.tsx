import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getRequestUser } from '@/lib/supabase/request-cache';
import { createAdminClient } from '@/lib/supabase/admin';

async function requireAdmin() {
  const user = await getRequestUser();
  if (!user) redirect('/giris');
  const db = createAdminClient();
  const { data } = await db.from('profiles').select('is_admin').eq('id', user.id).single();
  if (!data?.is_admin) redirect('/anasayfa');
  return db;
}

async function markContacted(form: FormData) {
  'use server';
  const db = await requireAdmin();
  const { error } = await db.from('coaching_requests').update({ contacted: true }).eq('id', String(form.get('id')));
  if (error) throw new Error('Görüşme durumu güncellenemedi.');
  revalidatePath('/kocluk-talepleri');
}

export default async function Requests() {
  const db = await requireAdmin();
  const { data, error } = await db.from('coaching_requests')
    .select('id, name, phone, expectations, created_at, contacted')
    .order('contacted').order('created_at', { ascending: false });
  return <section className="mx-auto max-w-3xl space-y-4 p-5 text-[var(--ink)]">
    <h1 className="text-2xl font-semibold">Koçluk talepleri</h1>
    <p>Bu talepler öğrenci hesabı oluşturmaz. İletişim bekleyenler önce gösterilir.</p>
    {error ? <p role="alert">Talepler yüklenemedi. Veritabanı kurulumunu kontrol edin.</p> :
      !data?.length ? <p>Henüz talep yok.</p> : data.map(row =>
        <article key={row.id} className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
          <div className="flex flex-wrap justify-between gap-2"><h2 className="font-semibold">{row.name}</h2>
            <time className="text-sm">{new Date(row.created_at).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' })}</time></div>
          <a className="underline" href={'tel:' + row.phone}>{row.phone}</a>
          <ul className="list-inside list-disc">{row.expectations.map((value: string) => <li key={value}>{value}</li>)}</ul>
          {row.contacted ? <p>İletişime geçildi</p> : <form action={markContacted}>
            <input type="hidden" name="id" value={row.id} />
            <button className="rounded-lg bg-teal-800 px-4 py-2 text-white">İletişime geçildi olarak işaretle</button>
          </form>}
        </article>)}
  </section>;
}
