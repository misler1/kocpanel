'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IconChevronDown, IconDeviceMobileDown, IconMenu2, IconX } from '@tabler/icons-react';
import { createClient } from '@/lib/supabase/client';
import type { LinkItem } from '@/lib/site/defaults';
import type { ResolvedNavItem } from '@/lib/site/menus';

export type HeaderProps = {
  logoUrl: string;
  logoAlt: string;
  items: ResolvedNavItem[];
  secondary: LinkItem[];
  appButton: LinkItem | null;
  labels: { login: string; coachLogin: string; studentLogin: string; panel: string };
};

// İçerik Ayarlar > Web sitesi > Üst menü'den gelir (MarketingHeader.tsx sunucuda hazırlar)
export function MarketingHeaderClient({ logoUrl, logoAlt, items, secondary, appButton, labels }: HeaderProps) {
  const [girisOpen, setGirisOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  // Oturum açıksa "Giriş" yerine "Panelim" gösterilir. /giris, giriş yapmış kullanıcıyı rolüne göre
  // kendi paneline (koç, öğrenci, veli) yönlendirdiği için tek bağlantı herkes için doğru yere gider.
  const [loggedIn, setLoggedIn] = useState(false);
  useEffect(() => {
    // Session display is optional: a runtime without WebSocket must still
    // render the navigation and the normal sign-in link.
    if (typeof WebSocket !== 'function') return;
    createClient().auth.getSession().then(({ data }) => setLoggedIn(!!data.session)).catch(() => {});
  }, []);

  return (
    <header className="kd-header sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="kd-header-bar mx-auto flex max-w-[1440px] items-center gap-6 px-5 py-4">
        <Link href="/" className="kd-brand flex flex-shrink-0 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoUrl} alt={logoAlt} width={230} height={67} className="h-11 w-auto object-contain" />
        </Link>

        <nav className="kd-desktop-nav ml-auto hidden items-center gap-4 whitespace-nowrap min-[1360px]:flex min-[1500px]:gap-5">
          {items.map((item, i) => {
            const key = `${i}-${item.label}`;
            if (item.children.length === 0) {
              return (
                <Link key={key} href={item.href} className="text-[14px] font-medium text-gray-700 transition hover:text-gray-950">
                  {item.label}
                </Link>
              );
            }
            return (
              <div
                key={key}
                className="relative"
                onMouseEnter={() => setActiveMenu(key)}
                onMouseLeave={() => setActiveMenu((current) => (current === key ? null : current))}
              >
                <Link href={item.href} className="flex items-center gap-1 text-[14px] font-medium text-gray-700 transition hover:text-gray-950">
                  {item.label}
                  <IconChevronDown size={14} className={`transition-transform ${activeMenu === key ? 'rotate-180' : ''}`} />
                </Link>
                {activeMenu === key && (
                  <div className={`absolute left-0 top-full pt-3 ${item.heading ? 'w-80' : 'w-64'}`}>
                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
                      {item.heading && (
                        <div className="border-b border-gray-100 px-4 py-3">
                          <Link href={item.heading.href} className="font-[family-name:var(--font-display)] text-[17px] text-[#1D2B3A] hover:text-[#C1442A]">
                            {item.heading.label}
                          </Link>
                          <p className="mt-1 text-[12px] leading-relaxed text-gray-500">{item.heading.description}</p>
                        </div>
                      )}
                      <div className="max-h-[70vh] overflow-y-auto py-2">
                        {item.children.map((c, j) => (
                          <Link key={j} href={c.href} className="block px-4 py-2.5 text-[13px] leading-snug text-gray-700 hover:bg-[#FBF9F4] hover:text-[#C1442A]">
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {secondary.length > 0 && <span className="h-5 w-px bg-gray-200" />}
          {secondary.map((l, i) => (
            <Link key={i} href={l.href} className="text-[14px] text-gray-600 transition hover:text-gray-900">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="kd-header-actions hidden flex-shrink-0 items-center gap-2 min-[1360px]:flex">
          <Link href="/gorusme-talebi" className="kd-header-consult whitespace-nowrap rounded-full px-4 py-2 text-[14px] font-medium">
            Görüşme talep et
          </Link>
          {appButton && (
            // Giriş düğmesiyle aynı boy: kenarlık dahil yükseklik eşit olsun diye dikey boşluk 1px az
            <Link href={appButton.href} className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-gray-300 px-5 py-[7px] text-[14px] font-medium text-gray-700 transition hover:border-gray-400 hover:text-gray-950">
              <IconDeviceMobileDown size={16} /> {appButton.label}
            </Link>
          )}
          {loggedIn ? (
            <Link href="/giris" className="rounded-full bg-navy-600 px-5 py-2 text-[14px] font-medium text-white transition hover:bg-navy-700">
              {labels.panel}
            </Link>
          ) : (
          <div className="relative">
            <button
              onClick={() => setGirisOpen((v) => !v)}
              onBlur={() => setTimeout(() => setGirisOpen(false), 150)}
              className="flex items-center gap-1.5 rounded-full bg-navy-600 px-5 py-2 text-[14px] font-medium text-white transition hover:bg-navy-700"
            >
              {labels.login}
              <IconChevronDown size={15} className={`transition-transform ${girisOpen ? 'rotate-180' : ''}`} />
            </button>
            {girisOpen && (
              <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
                <Link href="/giris" className="block px-4 py-3 text-[14px] text-gray-700 hover:bg-gray-50">
                  {labels.coachLogin}
                </Link>
                <Link href="/giris/ogrenci" className="block border-t border-gray-100 px-4 py-3 text-[14px] text-gray-700 hover:bg-gray-50">
                  {labels.studentLogin}
                </Link>
              </div>
            )}
          </div>
          )}
        </div>

        <div className="kd-mobile-actions ml-auto flex items-center gap-3 min-[1360px]:hidden">
          <Link href="/gorusme-talebi" className="kd-header-consult whitespace-nowrap rounded-full px-3 py-2 text-[12px] font-medium">Görüşme</Link>
          {appButton && (
            <Link href={appButton.href} className="kd-mobile-download hidden items-center gap-1 rounded-full bg-navy-600 px-3 py-1.5 text-[13px] font-medium text-white sm:flex">
              <IconDeviceMobileDown size={15} /> İndir
            </Link>
          )}
        <button onClick={() => setMobileOpen((v) => !v)} aria-label="Menü" aria-expanded={mobileOpen}>
          {mobileOpen ? <IconX size={22} /> : <IconMenu2 size={22} />}
        </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="kd-mobile-menu max-h-[calc(100vh-76px)] overflow-y-auto border-t border-gray-200 bg-white px-5 py-4 min-[1360px]:hidden">
          <nav className="flex flex-col gap-5">
            {items.map((item, i) => (
              <div key={i}>
                <Link href={item.href} onClick={() => setMobileOpen(false)} className="text-[15px] font-semibold text-gray-950">
                  {item.label}
                </Link>
                {item.children.length > 0 && (
                  <div className="mt-2 flex flex-col gap-2 border-l border-gray-200 pl-3">
                    {item.children.map((c, j) => (
                      <Link key={j} href={c.href} onClick={() => setMobileOpen(false)} className="text-[13px] leading-snug text-gray-600">
                        {c.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="border-t border-gray-100 pt-4">
              <div className="flex flex-col gap-3">
                <Link href="/" onClick={() => setMobileOpen(false)} className="text-[15px] text-gray-900">Anasayfa</Link>
                {appButton && <Link href={appButton.href} onClick={() => setMobileOpen(false)} className="text-[15px] text-gray-900">{appButton.label}</Link>}
                {secondary.map((l, i) => (
                  <Link key={i} href={l.href} onClick={() => setMobileOpen(false)} className="text-[15px] text-gray-900">
                    {l.label}
                  </Link>
                ))}
              </div>
              {loggedIn ? (
                <Link href="/giris" className="mt-4 block rounded-full bg-navy-600 py-2 text-center text-[14px] text-white">
                  {labels.panel}
                </Link>
              ) : (
              <div className="mt-4 flex gap-2">
                <Link href="/giris" className="flex-1 rounded-full border border-gray-300 py-2 text-center text-[14px] text-gray-700">
                  {labels.coachLogin}
                </Link>
                <Link href="/giris/ogrenci" className="flex-1 rounded-full bg-navy-600 py-2 text-center text-[14px] text-white">
                  {labels.studentLogin}
                </Link>
              </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
