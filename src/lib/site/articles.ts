// YALNIZCA SUNUCU: rehber yazılar ve özel sayfalar. Koddaki yazılar (marketing-content.ts) varsayılandır;
// panelde düzenlenen yazı 'article:<kategori>:<adres>' anahtarıyla onun yerine geçer, yeni yazı listeye eklenir.
// Özel sayfalar 'page:<adres>' anahtarıyla saklanır ve /sayfa/<adres> adresinde görünür.
import { ALL_ARTICLES, ARTICLE_CATEGORIES } from '@/lib/marketing-content';
import { getArticleCover } from '@/lib/marketing-images';
import { getContentMap } from './content';
import { safeImage } from './safe';
import {
  ARTICLE_CATS, ARTICLE_KEY_RE, PAGE_KEY_RE, articleKey, pageKey,
  type ArticleCat, type ArticleContent, type PageContent,
} from './article-types';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const paras = (body: string | string[]) => (Array.isArray(body) ? body : [body]).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');

/** Koddaki yazının panel biçimine çevrilmiş hâli (yoksa null) */
export function codeArticle(cat: string, slug: string): ArticleContent | null {
  const a = ALL_ARTICLES.find((x) => x.category === cat && x.slug === slug);
  if (!a) return null;
  const cover = getArticleCover(cat, slug);
  return {
    category: a.category as ArticleCat,
    slug: a.slug,
    title: a.title,
    description: a.description,
    hidden: false,
    introHtml: paras(a.intro),
    image: cover?.src,
    imageAlt: cover?.alt,
    sections: a.sections.map((s) => ({ title: s.title, html: paras(s.body) })),
    references: a.references ?? [],
  };
}

function asArticle(base: ArticleContent | null, saved: unknown, cat: ArticleCat, slug: string): ArticleContent | null {
  if (!saved || typeof saved !== 'object') return base;
  const s = saved as Partial<ArticleContent>;
  const b: ArticleContent = base ?? { category: cat, slug, title: '', description: '', hidden: false, introHtml: '', sections: [], references: [] };
  return {
    ...b,
    ...s,
    category: cat,
    slug,
    image: s.image === undefined ? b.image : safeImage(s.image),
    imageAlt: typeof s.imageAlt === 'string' ? s.imageAlt : b.imageAlt,
    sections: Array.isArray(s.sections) ? s.sections : b.sections,
    references: Array.isArray(s.references) ? s.references : b.references,
  };
}

/** Yayındaki (önizlemede taslak) yazı; gizliyse ya da yoksa null */
export async function getArticleContent(cat: string, slug: string): Promise<ArticleContent | null> {
  if (!ARTICLE_CATS.some((c) => c.slug === cat)) return null;
  const map = await getContentMap();
  const a = asArticle(codeArticle(cat, slug), map[articleKey(cat, slug)], cat as ArticleCat, slug);
  return a && !a.hidden && a.title ? a : null;
}

export type ArticleSummary = { slug: string; title: string; description: string };
export type ResolvedCategory = { slug: ArticleCat; label: string; description: string; articles: ArticleSummary[] };

/** Kategoriler ve görünür yazıları: koddaki sırayla, panelden eklenenler sonda */
export async function getResolvedCategories(): Promise<ResolvedCategory[]> {
  const map = await getContentMap();
  return ARTICLE_CATEGORIES.map((c) => {
    const cat = c.slug as ArticleCat;
    const list: ArticleSummary[] = [];
    for (const a of c.articles) {
      const merged = asArticle(codeArticle(cat, a.slug), map[articleKey(cat, a.slug)], cat, a.slug);
      if (merged && !merged.hidden) list.push({ slug: a.slug, title: merged.title, description: merged.description });
    }
    for (const [key, val] of Object.entries(map)) {
      const m = ARTICLE_KEY_RE.exec(key);
      if (!m || m[1] !== cat || c.articles.some((a) => a.slug === m[2])) continue;
      const merged = asArticle(null, val, cat, m[2]);
      if (merged && !merged.hidden && merged.title) list.push({ slug: m[2], title: merged.title, description: merged.description });
    }
    return { slug: cat, label: c.label, description: c.description, articles: list };
  });
}

export async function getCustomPage(slug: string): Promise<PageContent | null> {
  const v = (await getContentMap())[pageKey(slug)] as Partial<PageContent> | undefined;
  if (!v || typeof v !== 'object' || v.hidden) return null;
  return {
    slug,
    title: String(v.title ?? ''),
    hidden: false,
    seoTitle: String(v.seoTitle ?? v.title ?? ''),
    seoDescription: String(v.seoDescription ?? ''),
    sections: Array.isArray(v.sections) ? v.sections : [],
  };
}

export async function listCustomPages(): Promise<{ slug: string; title: string }[]> {
  const map = await getContentMap();
  return Object.entries(map).flatMap(([key, v]) => {
    const m = PAGE_KEY_RE.exec(key);
    const p = v as Partial<PageContent> | undefined;
    return m && p && !p.hidden ? [{ slug: m[1], title: String(p.title ?? m[1]) }] : [];
  });
}
