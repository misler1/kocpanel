// Yazı ve özel sayfa içerik tipleri, anahtar biçimleri (sunucu ve tarayıcıda ortak).
import type { HomeSection } from './defaults';
import type { EditorialSource } from '../editorial-sources';

export const ARTICLE_CATS = [
  { slug: 'yks', label: 'YKS' },
  { slug: 'lgs', label: 'LGS' },
  { slug: 'dil-sinav-koclugu', label: 'Dil Sınav Koçluğu' },
] as const;
export type ArticleCat = (typeof ARTICLE_CATS)[number]['slug'];

export type ArticleContent = {
  category: ArticleCat;
  slug: string;
  title: string;
  description: string;
  hidden: boolean;
  introHtml: string;
  image?: string;
  imageAlt?: string;
  sections: { title: string; html: string }[];
  references: EditorialSource[];
};

export type PageContent = {
  slug: string;
  title: string;
  hidden: boolean;
  seoTitle: string;
  seoDescription: string;
  sections: HomeSection[];
};

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const articleKey = (cat: string, slug: string) => `article:${cat}:${slug}`;
export const pageKey = (slug: string) => `page:${slug}`;
export const ARTICLE_KEY_RE = /^article:(yks|lgs|dil-sinav-koclugu):([a-z0-9]+(?:-[a-z0-9]+)*)$/;
export const PAGE_KEY_RE = /^page:([a-z0-9]+(?:-[a-z0-9]+)*)$/;

/** Türkçe başlıktan adres parçası: "Yeni Yazı Başlığı" -> "yeni-yazi-basligi" */
export function slugify(s: string) {
  return s.toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' } as Record<string, string>)[c])
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

export function blankArticle(category: ArticleCat, slug: string, title: string): ArticleContent {
  return { category, slug, title, description: '', hidden: false, introHtml: '<p>Giriş paragrafı…</p>', sections: [{ title: 'Ara başlık', html: '<p>Metin…</p>' }], references: [] };
}

export function blankPage(slug: string, title: string): PageContent {
  return {
    slug, title, hidden: false, seoTitle: `${title} | KoçDefterim`, seoDescription: '',
    sections: [{ id: `text-${Math.random().toString(36).slice(2, 8)}`, type: 'text', hidden: false, title, html: '<p>Sayfa metni…</p>', linkLabel: '', linkHref: '', background: 'white' }],
  };
}
