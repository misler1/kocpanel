/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireSiteAdmin } from '@/lib/site/admin-guard';
import { sanitizeContent } from '@/lib/site/sanitize';
import { SITE_KEYS, type SiteKey } from '@/lib/site/defaults';
import { SITE_CONTENT_TAG } from '@/lib/site/content';
import { codeArticle } from '@/lib/site/articles';
import { ALL_ARTICLES } from '@/lib/marketing-content';
import { ARTICLE_KEY_RE, PAGE_KEY_RE, articleKey } from '@/lib/site/article-types';

// Web sitesi paneli (yalnızca yönetici):
// GET                 -> bütün bölümlerin yayındaki ve taslak içeriği
// GET ?gecmis=KEY     -> o bölümün yayın geçmişi (son 30)
// GET ?varsayilan=KEY -> koddaki yazının panel biçimi (article:...)
// POST { key, data, action: 'taslak' | 'yayinla' | 'varsayilan' | 'sil' }
// Anahtarlar: theme/header/footer/home, article:<kategori>:<adres>, page:<adres>
const MAX_BYTES = 600_000;
const NOT_READY = 'Web sitesi paneli henüz kurulmadı: supabase/site_icerik.sql dosyasını Supabase SQL Editor\'da çalıştırın.';

// Tablo yoksa kurulum uyarısı; başka bir hatada veritabanının mesajı da gösterilir (yetki vb.)
function dbError(error: { message?: string; code?: string }) {
  const missing = error.code === '42P01' || error.code === 'PGRST205' || /does not exist|schema cache/i.test(error.message ?? '');
  return NextResponse.json({ error: missing ? NOT_READY : `Veritabanı hatası: ${error.message ?? error.code}` }, { status: 500 });
}

function isKey(k: unknown): k is string {
  return typeof k === 'string' && ((SITE_KEYS as string[]).includes(k as SiteKey) || ARTICLE_KEY_RE.test(k) || PAGE_KEY_RE.test(k));
}
const isCodeArticle = (k: string) => {
  const m = ARTICLE_KEY_RE.exec(k);
  return !!m && !!codeArticle(m[1], m[2]);
};

/** Yazı/sayfa içeriğinde adres ve kategori anahtardan gelir (içerikle anahtar çelişmesin) */
function bindKey(key: string, data: any) {
  const a = ARTICLE_KEY_RE.exec(key);
  if (a) return { ...data, category: a[1], slug: a[2] };
  const p = PAGE_KEY_RE.exec(key);
  if (p) return { ...data, slug: p[1] };
  return data;
}

export async function GET(req: Request) {
  if (!(await requireSiteAdmin())) return NextResponse.json({ error: 'Yetkiniz yok' }, { status: 403 });
  const db = createAdminClient() as any;
  const params = new URL(req.url).searchParams;
  const def = params.get('varsayilan');
  if (def) {
    const m = ARTICLE_KEY_RE.exec(def);
    return NextResponse.json({ data: m ? codeArticle(m[1], m[2]) : null });
  }
  const key = params.get('gecmis');
  if (key) {
    if (!isKey(key)) return NextResponse.json({ error: 'Geçersiz bölüm' }, { status: 400 });
    const { data, error } = await db.from('site_content_versions')
      .select('id, data, created_at, profiles:created_by(full_name)').eq('key', key)
      .order('created_at', { ascending: false }).limit(30);
    if (error) return dbError(error);
    return NextResponse.json({ versions: data ?? [] });
  }
  const { data, error } = await db.from('site_content').select('key, data, draft, updated_at, published_at');
  if (error) return dbError(error);
  // Koddaki yazıların listesi (panelde düzenlenmemiş olanlar da görünsün)
  const catalog = ALL_ARTICLES.map((a) => ({ key: articleKey(a.category, a.slug), category: a.category, slug: a.slug, title: a.title }));
  return NextResponse.json({ rows: data ?? [], catalog });
}

export async function POST(req: Request) {
  const admin = await requireSiteAdmin();
  if (!admin) return NextResponse.json({ error: 'Yetkiniz yok' }, { status: 403 });
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return NextResponse.json({ error: 'İçerik çok büyük. Görselleri metne yapıştırmak yerine "Görsel ekle" ile yükleyin.' }, { status: 413 });
  let body: any;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Geçersiz veri' }, { status: 400 }); }
  const { key, action } = body ?? {};
  if (!isKey(key) || !['taslak', 'yayinla', 'varsayilan', 'sil'].includes(action)) {
    return NextResponse.json({ error: 'Geçersiz istek' }, { status: 400 });
  }
  const db = createAdminClient() as any;
  const now = new Date().toISOString();

  const { data: current, error: readErr } = await db.from('site_content').select('data').eq('key', key).maybeSingle();
  if (readErr) return dbError(readErr);

  // Panelden eklenen yazı/sayfa tamamen silinir (koddaki yazılar silinemez, gizlenir)
  if (action === 'sil') {
    if (!(ARTICLE_KEY_RE.test(key) || PAGE_KEY_RE.test(key)) || isCodeArticle(key)) {
      return NextResponse.json({ error: 'Bu içerik silinemez; gizleyebilirsiniz.' }, { status: 400 });
    }
    const { error } = await db.from('site_content').delete().eq('key', key);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    await db.from('site_content_versions').delete().eq('key', key);
    revalidateTag(SITE_CONTENT_TAG, { expire: 0 });
    revalidatePath('/', 'layout');
    return NextResponse.json({ ok: true });
  }

  if (action === 'taslak') {
    const data = bindKey(key, sanitizeContent(body.data));
    if (!data || typeof data !== 'object') return NextResponse.json({ error: 'Geçersiz içerik' }, { status: 400 });
    const { error } = await db.from('site_content').upsert({ key, draft: data, updated_at: now, updated_by: admin.userId });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, updated_at: now });
  }

  // Yayınla / varsayılana dön: önceki yayındaki hâl geçmişe yazılır
  if (action === 'varsayilan' && (ARTICLE_KEY_RE.test(key) || PAGE_KEY_RE.test(key)) && !isCodeArticle(key)) {
    return NextResponse.json({ error: 'Bu içeriğin koddaki bir ilk hâli yok.' }, { status: 400 });
  }
  const data = action === 'varsayilan' ? null : bindKey(key, sanitizeContent(body.data));
  if (action === 'yayinla' && (!data || typeof data !== 'object')) return NextResponse.json({ error: 'Geçersiz içerik' }, { status: 400 });
  // Yayındaki hâl geçmişe yazılır; hiç değiştirilmemişse data=null ("sitenin ilk hâli") olarak
  if (!(action === 'varsayilan' && current?.data == null)) {
    await db.from('site_content_versions').insert({ key, data: current?.data ?? null, created_by: admin.userId });
    // anahtar başına son 30 kayıt kalsın
    const { data: old } = await db.from('site_content_versions').select('id').eq('key', key)
      .order('created_at', { ascending: false }).range(30, 200);
    if (old?.length) await db.from('site_content_versions').delete().in('id', old.map((o: any) => o.id));
  }
  const { error } = await db.from('site_content').upsert({
    key, data, draft: null, updated_at: now, updated_by: admin.userId, published_at: now, published_by: admin.userId,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  revalidateTag(SITE_CONTENT_TAG, { expire: 0 });
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, published_at: now });
}
