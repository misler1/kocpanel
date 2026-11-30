import { NextResponse } from 'next/server';
import { draftMode } from 'next/headers';
import { requireSiteAdmin } from '@/lib/site/admin-guard';
import { safeHref } from '@/lib/site/safe';

// Taslak önizleme: yönetici açar, site yayınlanmamış taslakla görünür (yalnızca o tarayıcıda).
// ?yol=/hakkimizda -> o sayfaya gider; ?kapat=1 -> önizlemeyi kapatır.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const dm = await draftMode();
  if (url.searchParams.get('kapat')) {
    dm.disable();
    return NextResponse.redirect(new URL('/', url));
  }
  if (!(await requireSiteAdmin())) return NextResponse.json({ error: 'Yetkiniz yok' }, { status: 403 });
  dm.enable();
  const path = safeHref(url.searchParams.get('yol'));
  return NextResponse.redirect(new URL(path.startsWith('/') ? path : '/', url));
}
