import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { getResolvedCategories, listCustomPages } from '@/lib/site/articles';
import { LANDING_PAGES } from '@/lib/landing-content';

// Google'a dizine alınacak tanıtım sayfalarını bildirir. Yeni bir tanıtım sayfası eklenirse buraya da eklenmeli;
// rehber yazılar (panelden eklenenler dahil) ve panelden eklenen sayfalar otomatik gelir.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: { path: string; priority: number }[] = [
    { path: '', priority: 1 },
    { path: '/hizmetlerimiz', priority: 0.9 },
    { path: '/hakkimizda', priority: 0.8 },
    { path: '/koclarimiz', priority: 0.8 },
    { path: '/koclarimiz/musa-isler', priority: 0.7 },
    { path: '/yks', priority: 0.8 },
    { path: '/online-yks-kocu', priority: 0.9 },
    { path: '/lgs', priority: 0.8 },
    { path: '/dil-sinav-koclugu', priority: 0.7 },
    { path: '/diger-sinavlar', priority: 0.6 },
    { path: '/uygulama', priority: 0.6 },
    { path: '/kvkk', priority: 0.2 },
    { path: '/acik-riza', priority: 0.2 },
    { path: '/gizlilik', priority: 0.2 },
    { path: '/kullanim-kosullari', priority: 0.2 },
  ];
  const landings = LANDING_PAGES.map((p) => ({ path: `/${p.slug}`, priority: 0.9 }));
  const articles = (await getResolvedCategories()).flatMap((c) =>
    c.articles.map((a) => ({ path: `/${c.slug}/${a.slug}`, priority: 0.6 })),
  );
  const custom = (await listCustomPages()).map((p) => ({ path: `/sayfa/${p.slug}`, priority: 0.6 }));

  return [...pages, ...landings, ...articles, ...custom].map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: 'monthly',
    priority,
  }));
}
