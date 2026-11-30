// Menülerdeki "kendiliğinden" alt listeleri (tanıtım sayfaları, yazılar, yasal metinler) bağlantılara çevirir.
import { LANDING_PAGES } from '@/lib/landing-content';
import { ARTICLE_CATEGORIES } from '@/lib/marketing-content';
import { LEGAL_PAGES } from '@/lib/legal';
import type { AutoMenu, LinkItem } from './defaults';
import { safeHref } from './safe';

export const AUTO_MENU_LABELS: Record<AutoMenu, string> = {
  '': 'Elle yazılan bağlantılar',
  landing: 'Koç Defterim tanıtım sayfaları (kendiliğinden)',
  yks: 'YKS yazıları (kendiliğinden)',
  lgs: 'LGS yazıları (kendiliğinden)',
  'dil-sinav-koclugu': 'Dil sınavı yazıları (kendiliğinden)',
  legal: 'Yasal metinler (kendiliğinden)',
};

export type MenuHeading = { label: string; href: string; description: string };

export function autoLinks(auto: AutoMenu | undefined): { links: LinkItem[]; heading?: MenuHeading } | null {
  if (!auto) return null;
  if (auto === 'landing') return { links: LANDING_PAGES.map((p) => ({ label: p.navLabel, href: `/${p.slug}` })) };
  if (auto === 'legal') return { links: LEGAL_PAGES.map((p) => ({ label: p.label, href: p.href })) };
  const cat = ARTICLE_CATEGORIES.find((c) => c.slug === auto);
  if (!cat) return null;
  return {
    links: cat.articles.map((a) => ({ label: a.title, href: `/${cat.slug}/${a.slug}` })),
    heading: { label: cat.label, href: `/${cat.slug}`, description: cat.description },
  };
}

/** Elle yazılan bağlantıları süzer (boş ya da güvensiz olanlar atılır) */
export function cleanLinks(links: unknown): LinkItem[] {
  if (!Array.isArray(links)) return [];
  return links
    .map((l) => ({ label: String(l?.label ?? '').trim(), href: safeHref(l?.href) }))
    .filter((l) => l.label && l.href);
}

export type ResolvedNavItem = { label: string; href: string; children: LinkItem[]; heading?: MenuHeading };

export function resolveNav(items: unknown): ResolvedNavItem[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((it) => {
      const auto = autoLinks(it?.auto);
      return {
        label: String(it?.label ?? '').trim(),
        href: safeHref(it?.href) || '#',
        children: auto ? auto.links : cleanLinks(it?.children),
        heading: auto?.heading,
      };
    })
    .filter((it) => it.label);
}
