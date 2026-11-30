/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireSiteAdmin } from '@/lib/site/admin-guard';

// Web sitesi görselleri (yalnızca yönetici): listele / yükle / sil. Depo: site-media (herkes görebilir).
const BUCKET = 'site-media';
const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
const MAX = 5 * 1024 * 1024;

function publicUrl(db: any, name: string) {
  return db.storage.from(BUCKET).getPublicUrl(name).data.publicUrl as string;
}

export async function GET() {
  if (!(await requireSiteAdmin())) return NextResponse.json({ error: 'Yetkiniz yok' }, { status: 403 });
  const db = createAdminClient() as any;
  const { data, error } = await db.storage.from(BUCKET).list('', { limit: 500, sortBy: { column: 'created_at', order: 'desc' } });
  if (error) return NextResponse.json({ error: 'Görsel deposu yok: supabase/site_icerik.sql çalıştırılmalı.' }, { status: 500 });
  const files = (data ?? []).filter((f: any) => f.id).map((f: any) => ({
    name: f.name, url: publicUrl(db, f.name), size: f.metadata?.size ?? 0, created_at: f.created_at,
  }));
  return NextResponse.json({ files });
}

export async function POST(req: Request) {
  if (!(await requireSiteAdmin())) return NextResponse.json({ error: 'Yetkiniz yok' }, { status: 403 });
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'Dosya seçilmedi' }, { status: 400 });
  const ext = TYPES[file.type];
  if (!ext) return NextResponse.json({ error: 'Yalnızca JPG, PNG, WEBP ya da GIF yüklenebilir.' }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: 'Görsel en fazla 5 MB olabilir.' }, { status: 400 });
  const base = file.name.replace(/\.[^.]+$/, '').toLocaleLowerCase('tr')
    .replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' } as Record<string, string>)[c])
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'gorsel';
  const name = `${base}-${Date.now().toString(36)}.${ext}`;
  const db = createAdminClient() as any;
  const { error } = await db.storage.from(BUCKET).upload(name, Buffer.from(await file.arrayBuffer()), {
    contentType: file.type, cacheControl: '31536000', upsert: false,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, name, url: publicUrl(db, name) });
}

export async function DELETE(req: Request) {
  if (!(await requireSiteAdmin())) return NextResponse.json({ error: 'Yetkiniz yok' }, { status: 403 });
  const name = new URL(req.url).searchParams.get('ad') ?? '';
  if (!/^[a-z0-9-]+\.(jpg|png|webp|gif)$/.test(name)) return NextResponse.json({ error: 'Geçersiz dosya' }, { status: 400 });
  const { error } = await (createAdminClient() as any).storage.from(BUCKET).remove([name]);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
