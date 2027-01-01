import Link from 'next/link';
import { getSiteContent } from '@/lib/site/content';
import { autoLinks, cleanLinks } from '@/lib/site/menus';
import { getResolvedCategories } from '@/lib/site/articles';
import { COMPANY } from '@/lib/legal';
import { MeasurementPreferencesButton } from '@/components/SiteMeasurement';

// Tanıtım sitesinin alt bilgisi: içerik Ayarlar > Web sitesi > Alt bilgi'den (yoksa koddaki varsayılanlar)
export async function MarketingFooter() {
  const [footer, cats] = await Promise.all([getSiteContent('footer'), getResolvedCategories()]);
  const columns = (Array.isArray(footer.columns) ? footer.columns : [])
    .map((c) => ({ title: String(c?.title ?? ''), links: autoLinks(c?.auto, cats)?.links ?? cleanLinks(c?.links) }))
    .filter((c) => c.title || c.links.length);
  const copyright = String(footer.copyright ?? '').replace('{yil}', String(new Date().getFullYear()));

  return (
    <footer className="kd-footer border-t border-[#D9D2C2] bg-[#FBF9F4] px-5 py-10">
      <div className="kd-footer-inner mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="font-[family-name:var(--font-display)] text-lg font-semibold text-[#1D2B3A]">{footer.brand}</div>
          {footer.tagline && <p className="mt-2 max-w-xs text-[13px] text-[#6B6558]">{footer.tagline}</p>}
          <address className="mt-4 flex flex-col items-start gap-1 text-[13px] not-italic text-[#51493D]">
            <span className="font-medium">{COMPANY.title}</span>
            <span>{COMPANY.serviceArea}</span>
            <a href={`mailto:${COMPANY.email}`} className="underline underline-offset-4">{COMPANY.email}</a>
            <a href={`mailto:${COMPANY.secondaryEmail}`} className="underline underline-offset-4">{COMPANY.secondaryEmail}</a>
          </address>
          <MeasurementPreferencesButton className="mt-3 text-[13px] text-[#51493D] underline underline-offset-4" />
        </div>
        <div className="kd-footer-links flex flex-wrap gap-x-12 gap-y-6 text-[13px]">
          {columns.map((col, i) => (
            <div key={i} className="flex flex-col gap-2">
              <span className="font-medium text-[#1D2B3A]">{col.title}</span>
              {col.links.map((l, j) => (
                <Link key={j} href={l.href} className="text-[#6B6558] hover:text-[#1D2B3A]">{l.label}</Link>
              ))}
            </div>
          ))}
        </div>
      </div>
      {copyright && <p className="mx-auto mt-8 max-w-6xl text-[12px] text-[#9A927E]">{copyright}</p>}
    </footer>
  );
}
