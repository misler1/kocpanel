/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { removeStudentPhotos } from '@/lib/meeting-photos';

// Öğrenciyi siler (Öğrenci düzenle → Sil). Silme kullanıcının kendi yetkisiyle yapılır (veritabanı izinleri);
// silinirse öğrencinin görüşme defter fotoğrafları da depodan silinir (kayıtları veritabanında zaten silinir).
export async function POST(req: Request) {
  const { studentId } = await req.json().catch(() => ({}));
  if (typeof studentId !== 'string' || !/^[0-9a-f-]{36}$/.test(studentId)) return NextResponse.json({ error: 'Geçersiz istek' }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 });

  const { data, error } = await (supabase as any).from('students').delete().eq('id', studentId).select('id');
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data?.length) return NextResponse.json({ error: 'Öğrenci bulunamadı ya da silme yetkiniz yok.' }, { status: 404 });

  await removeStudentPhotos(createAdminClient(), [studentId]).catch(() => {});
  return NextResponse.json({ ok: true });
}
