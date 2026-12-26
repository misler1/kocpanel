import { getSiteContent, getSitePreviewMode } from '@/lib/site/content';
import { resolveNav, cleanLinks } from '@/lib/site/menus';
import { safeHref, safeImage } from '@/lib/site/safe';
import { DEFAULT_THEME } from '@/lib/site/defaults';
import { getResolvedCategories } from '@/lib/site/articles';
import { MarketingHeaderClient } from './MarketingHeaderClient';
import { SiteTheme } from './SiteTheme';

// Tanıtım sitesinin üst menüsü: içerik Ayarlar > Web sitesi'nden (yoksa koddaki varsayılanlar).
// Sitenin renk ve yazı tipi ayarları da (SiteTheme) her sayfada buradan uygulanır.
export async function MarketingHeader() {
  const [header, theme, preview, cats] = await Promise.all([getSiteContent('header'), getSiteContent('theme'), getSitePreviewMode(), getResolvedCategories()]);
  const appHref = safeHref(header.appButtonHref);
  const logoUrl = safeImage(theme.logoUrl) || DEFAULT_THEME.logoUrl;
  return (
    <>
      <SiteTheme theme={theme} />
      {preview && (
        <div className="sticky top-0 z-[60] flex flex-wrap items-center justify-center gap-3 bg-amber-400 px-4 py-2 text-[13px] font-semibold text-amber-950">
          Önizleme: yayınlanmamış taslağı görüyorsunuz.
          <a href="/api/site/onizleme?kapat=1" className="rounded-full bg-amber-950 px-3 py-1 text-[12px] text-white">Önizlemeden çık</a>
        </div>
      )}
      <MarketingHeaderClient
        logoUrl={logoUrl === DEFAULT_THEME.logoUrl ? `${logoUrl}?v=2` : logoUrl}
        logoAlt={theme.logoAlt || 'KoçDefterim'}
        items={resolveNav(header.items, cats)}
        secondary={cleanLinks(header.secondary)}
        appButton={header.appButtonShow && appHref ? { label: header.appButtonLabel, href: appHref } : null}
        labels={{
          login: header.loginLabel || 'Giriş',
          coachLogin: header.coachLoginLabel || 'Koç Girişi',
          studentLogin: header.studentLoginLabel || 'Öğrenci Girişi',
          panel: header.panelLabel || 'Panelim',
        }}
      />
    </>
  );
}
