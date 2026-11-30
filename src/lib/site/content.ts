// YALNIZCA SUNUCU: web sitesi içeriğini okur (site_content). Yayındaki içerik önbellekte tutulur;
// panelden yayınlanınca 'site-content' etiketi yenilenir. Önizleme (draft mode) açıksa taslak, önbelleksiz okunur.
import { unstable_cache } from 'next/cache';
import { draftMode } from 'next/headers';
import { createAdminClient } from '@/lib/supabase/admin';
import { SITE_DEFAULTS, type SiteContentMap, type SiteKey } from './defaults';

export const SITE_CONTENT_TAG = 'site-content';

type Row = { key: string; data: unknown; draft: unknown };

async function readRows(): Promise<Row[]> {
  try {
    const { data, error } = await (createAdminClient() as any).from('site_content').select('key, data, draft'); // eslint-disable-line @typescript-eslint/no-explicit-any
    if (error) return []; // tablo henüz yoksa (site_icerik.sql çalıştırılmadıysa) koddaki varsayılanlar
    return (data ?? []) as Row[];
  } catch {
    return [];
  }
}

const readPublished = unstable_cache(
  async () => Object.fromEntries((await readRows()).filter((r) => r.data != null).map((r) => [r.key, r.data])) as Record<string, unknown>,
  ['site-content-published-v1'],
  { tags: [SITE_CONTENT_TAG] },
);

function merge<T>(defaults: T, saved: unknown): T {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return defaults;
  return { ...defaults, ...(saved as object) } as T;
}

async function isPreview() {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

/** Bütün kayıtlar: anahtar -> içerik (önizlemede taslak öncelikli, değilse yalnızca yayındaki) */
export async function getContentMap(): Promise<Record<string, unknown>> {
  if (await isPreview()) {
    return Object.fromEntries((await readRows()).map((r) => [r.key, r.draft ?? r.data]).filter(([, v]) => v != null));
  }
  return readPublished();
}

/** Bir içerik bölümünü (tema, üst menü, ana sayfa...) varsayılanlarla birleştirerek döner */
export async function getSiteContent<K extends SiteKey>(key: K): Promise<SiteContentMap[K]> {
  return merge(SITE_DEFAULTS[key], (await getContentMap())[key]) as SiteContentMap[K];
}

export async function getSitePreviewMode() {
  return isPreview();
}
