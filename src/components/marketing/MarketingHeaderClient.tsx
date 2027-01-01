'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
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
  const [activeMenu, setActiveMenu] = useState<{ key: string; locked: boolean } | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const loginTrigger = useRef<HTMLButtonElement>(null);
  const mobileTrigger = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const loginMenuId = `${menuId}-login`;
  const mobileMenuId = `${menuId}-mobile`;

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (headerRef.current?.contains(event.target as Node)) return;
      setActiveMenu(null);
      setGirisOpen(false);
      setMobileOpen(false);
    }
    // Hover-open menus must be dismissible even when the keyboard focus is
    // elsewhere. When focus is inside the header, handleEscape restores it.
    function dismissHover(event: globalThis.KeyboardEvent) {
      if (event.key !== 'Escape' || headerRef.current?.contains(event.target as Node)) return;
      setActiveMenu(null);
      setGirisOpen(false);
      setMobileOpen(false);
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', dismissHover);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', dismissHover);
    };
  }, []);

  function handleEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Escape') return;
    if (mobileOpen) {
      setMobileOpen(false);
      mobileTrigger.current?.focus();
    } else if (girisOpen) {
      setGirisOpen(false);
      loginTrigger.current?.focus();
    } else if (activeMenu) {
      const trigger = document.getElementById(`${activeMenu.key}-trigger`);
      setActiveMenu(null);
      trigger?.focus();
    } else {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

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
    <header
      ref={headerRef}
      onKeyDown={handleEscape}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setActiveMenu(null);
          setGirisOpen(false);
          setMobileOpen(false);
        }
      }}
      className="kd-header sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur"
    >
      <div className="kd-header-bar mx-auto flex max-w-[1440px] items-center gap-6 px-5 py-4">
        <Link href="/" className="kd-brand flex flex-shrink-0 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoUrl} alt={logoAlt} width={230} height={67} className="h-11 w-auto object-contain" />
        </Link>

        <nav aria-label="Ana gezinme" className="kd-desktop-nav ml-auto hidden items-center gap-4 whitespace-nowrap min-[1360px]:flex min-[1500px]:gap-5">
          {items.map((item, i) => {
            const key = `${menuId}-nav-${i}`;
            const expanded = activeMenu?.key === key;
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
                onMouseLeave={(event) => {
                  if (!event.currentTarget.contains(document.activeElement)) {
                    setActiveMenu((current) => current?.key === key && !current.locked ? null : current);
                  }
                }}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setActiveMenu((current) => current?.key === key ? null : current);
                  }
                }}
              >
                <div className="flex items-center gap-0.5">
                  <Link
                    href={item.href}
                    onClick={() => setActiveMenu(null)}
                    onMouseEnter={() => {
                      if (!girisOpen) setActiveMenu((current) => current?.locked ? current : { key, locked: false });
                    }}
                    className="text-[14px] font-medium text-gray-700 transition hover:text-gray-950"
                  >
                    {item.label}
                  </Link>
                  <button
                    id={`${key}-trigger`}
                    type="button"
                    aria-label={`${item.label} alt menüsü`}
                    aria-expanded={expanded}
                    aria-controls={key}
                    onClick={() => {
                      setGirisOpen(false);
                      setActiveMenu((current) => current?.key === key ? null : { key, locked: true });
                    }}
                    className="inline-flex min-h-6 min-w-6 items-center justify-center text-gray-700 hover:text-gray-950"
                  >
                    <IconChevronDown size={14} aria-hidden="true" className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
                  </button>
                </div>
                <div id={key} hidden={!expanded} className={`absolute left-0 top-full pt-3 ${item.heading ? 'w-80' : 'w-64'}`}>
                    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl">
                      {item.heading && (
                        <div className="border-b border-gray-100 px-4 py-3">
                          <Link href={item.heading.href} onClick={() => setActiveMenu(null)} className="font-[family-name:var(--font-display)] text-[17px] text-[#1D2B3A] hover:text-[#C1442A]">
                            {item.heading.label}
                          </Link>
                          <p className="mt-1 text-[12px] leading-relaxed text-gray-500">{item.heading.description}</p>
                        </div>
                      )}
                      <div className="max-h-[70vh] overflow-y-auto py-2">
                        {item.children.map((c, j) => (
                          <Link key={j} href={c.href} onClick={() => setActiveMenu(null)} className="block px-4 py-2.5 text-[13px] leading-snug text-gray-700 hover:bg-[#FBF9F4] hover:text-[#C1442A]">
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                </div>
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
          <div
            className="relative"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setGirisOpen(false);
            }}
          >
            <button
              type="button"
              ref={loginTrigger}
              aria-expanded={girisOpen}
              aria-controls={loginMenuId}
              onClick={() => {
                setActiveMenu(null);
                setGirisOpen((v) => !v);
              }}
              className="flex items-center gap-1.5 rounded-full bg-navy-600 px-5 py-2 text-[14px] font-medium text-white transition hover:bg-navy-700"
            >
              {labels.login}
              <IconChevronDown size={15} aria-hidden="true" className={`transition-transform ${girisOpen ? 'rotate-180' : ''}`} />
            </button>
            <div id={loginMenuId} hidden={!girisOpen} className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
              <Link href="/giris" onClick={() => setGirisOpen(false)} className="block px-4 py-3 text-[14px] text-gray-700 hover:bg-gray-50">
                {labels.coachLogin}
              </Link>
              <Link href="/giris/ogrenci" onClick={() => setGirisOpen(false)} className="block border-t border-gray-100 px-4 py-3 text-[14px] text-gray-700 hover:bg-gray-50">
                {labels.studentLogin}
              </Link>
            </div>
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
        <button
          type="button"
          ref={mobileTrigger}
          onClick={() => {
            setActiveMenu(null);
            setGirisOpen(false);
            setMobileOpen((v) => !v);
          }}
          aria-label="Menü"
          aria-expanded={mobileOpen}
          aria-controls={mobileMenuId}
        >
          {mobileOpen ? <IconX size={22} aria-hidden="true" /> : <IconMenu2 size={22} aria-hidden="true" />}
        </button>
        </div>
      </div>

      <div id={mobileMenuId} hidden={!mobileOpen} className="kd-mobile-menu max-h-[calc(100vh-76px)] overflow-y-auto border-t border-gray-200 bg-white px-5 py-4 min-[1360px]:hidden">
          <nav aria-label="Mobil gezinme" className="flex flex-col gap-5">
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
                <Link href="/giris" onClick={() => setMobileOpen(false)} className="mt-4 block rounded-full bg-navy-600 py-2 text-center text-[14px] text-white">
                  {labels.panel}
                </Link>
              ) : (
              <div className="mt-4 flex gap-2">
                <Link href="/giris" onClick={() => setMobileOpen(false)} className="flex-1 rounded-full border border-gray-300 py-2 text-center text-[14px] text-gray-700">
                  {labels.coachLogin}
                </Link>
                <Link href="/giris/ogrenci" onClick={() => setMobileOpen(false)} className="flex-1 rounded-full bg-navy-600 py-2 text-center text-[14px] text-white">
                  {labels.studentLogin}
                </Link>
              </div>
              )}
            </div>
          </nav>
      </div>
    </header>
  );
}
