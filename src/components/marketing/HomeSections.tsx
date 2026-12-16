/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { IconArrowRight } from '@tabler/icons-react';
import { EditorialImage } from './EditorialImage';
import type { MarketingImage } from '@/lib/marketing-images';
import type { ButtonItem, CardItem, HomeSection, SlideItem } from '@/lib/site/defaults';
import { cleanHtml } from '@/lib/site/sanitize';
import { safeHref, safeImage } from '@/lib/site/safe';
import { colorOf, iconOf } from '@/lib/site/visuals';

// Ana sayfa bölümleri: sıra, görünürlük ve içerik Ayarlar > Web sitesi > Ana sayfa'dan gelir.

const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const str = (v: unknown) => (typeof v === 'string' ? v : '');

function Buttons({ buttons, dark = false, center = false }: { buttons: ButtonItem[]; dark?: boolean; center?: boolean }) {
  const list = arr<ButtonItem>(buttons).map((b) => ({ ...b, href: safeHref(b?.href) })).filter((b) => b.label && b.href);
  if (!list.length) return null;
  return (
    <div className={`mt-8 flex flex-wrap gap-3 ${center ? 'justify-center' : ''}`}>
      {list.map((b, i) => {
        const primary = b.style !== 'secondary';
        const cls = dark
          ? primary ? 'bg-white text-navy-700 hover:bg-navy-50' : 'border border-white/40 text-white hover:bg-white/10'
          : primary ? 'bg-navy-600 text-white hover:bg-navy-700' : 'border border-gray-300 text-gray-700 hover:bg-gray-50';
        return (
          <Link key={i} href={b.href} className={`rounded-full px-6 py-3 text-[14px] font-medium transition ${cls}`}>{b.label}</Link>
        );
      })}
    </div>
  );
}

function RichText({ html, className = '' }: { html: string; className?: string }) {
  const clean = cleanHtml(html);
  if (!clean) return null;
  return <div className={`site-richtext ${className}`} dangerouslySetInnerHTML={{ __html: clean }} />;
}

function Hero({ s, fallback }: { s: Extract<HomeSection, { type: 'hero' }>; fallback?: MarketingImage }) {
  const image = safeImage(s.image);
  const appHref = safeHref(s.appLinkHref);
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-navy-50/80 via-white to-white">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-navy-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-20 h-96 w-96 rounded-full bg-aqua-200/40 blur-3xl" />
      <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-12 sm:pt-20">
        <div className={image || fallback ? 'grid items-center gap-12 lg:grid-cols-2' : 'max-w-3xl'}>
          <div>
            {s.badge && (
              <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-navy-100 bg-white/80 px-3.5 py-1.5 text-[12.5px] font-medium text-navy-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> {s.badge}
              </span>
            )}
            <h1 className="font-[family-name:var(--font-display)] text-4xl leading-tight text-gray-900 sm:text-5xl">
              {s.title}{s.highlight ? ' ' : ''}
              {s.highlight && <span className="bg-gradient-to-r from-navy-600 to-aqua-500 bg-clip-text text-transparent">{s.highlight}</span>}
            </h1>
            {s.text && <p className="mt-5 max-w-md whitespace-pre-line text-[16px] leading-relaxed text-gray-600">{s.text}</p>}
            <Buttons buttons={s.buttons} />
            {s.appLinkLabel && appHref && (
              <Link href={appHref} className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-navy-600 hover:underline">
                {s.appLinkLabel}
              </Link>
            )}
          </div>
          {image
            ? <img src={image} alt="" className="w-full rounded-3xl object-cover shadow-xl" />
            : fallback && <EditorialImage image={fallback} sizes="(min-width: 1152px) 532px, (min-width: 1024px) 47vw, calc(100vw - 40px)" />}
        </div>
      </div>
    </section>
  );
}

function Slider({ s }: { s: Extract<HomeSection, { type: 'slider' }> }) {
  const items = arr<SlideItem>(s.items);
  if (!items.length) return null;
  const speed = Math.min(Math.max(Number(s.speed) || 34, 8), 120);
  return (
    <section className="overflow-hidden border-y border-gray-100 bg-white py-8" aria-label={s.label || undefined}>
      <div className="mx-auto max-w-6xl px-5">
        <div className="relative overflow-hidden">
          <div className="kd-slider-track flex w-max gap-4" style={{ animationDuration: `${speed}s` }}>
            {[...items, ...items].map((slide, index) => {
              const Icon = iconOf(slide.icon);
              const color = colorOf(slide.color);
              const image = safeImage(slide.image);
              const href = safeHref(slide.href);
              const inner = (
                <>
                  {image
                    ? <img src={image} alt="" className="h-11 w-11 flex-shrink-0 rounded-xl object-cover shadow-md" />
                    : <span className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md ${color.badge}`}><Icon size={22} /></span>}
                  <span className="min-w-0">
                    <h2 className="font-[family-name:var(--font-display)] text-[17px] text-gray-900">{slide.title}</h2>
                    <p className="mt-1 text-[13px] leading-relaxed text-gray-600">{slide.text}</p>
                  </span>
                </>
              );
              const cls = `flex w-[290px] flex-shrink-0 gap-4 rounded-2xl border bg-gradient-to-br to-white px-5 py-4 shadow-sm sm:w-[360px] ${color.card}`;
              return href
                ? <Link key={index} href={href} aria-hidden={index >= items.length} tabIndex={index >= items.length ? -1 : undefined} className={`${cls} transition hover:shadow-md`}>{inner}</Link>
                : <article key={index} aria-hidden={index >= items.length} className={cls}>{inner}</article>;
            })}
          </div>
        </div>
      </div>
      <style>{`
        .kd-slider-track { animation: kd-slide 34s linear infinite; }
        .kd-slider-track:hover { animation-play-state: paused; }
        @keyframes kd-slide { from { transform: translateX(0); } to { transform: translateX(calc(-50% - 0.5rem)); } }
        @media (prefers-reduced-motion: reduce) { .kd-slider-track { animation: none; } }
      `}</style>
    </section>
  );
}

const STEP_BADGES = ['from-navy-500 to-navy-700', 'from-aqua-400 to-aqua-600', 'from-navy-600 to-aqua-500'];

function Steps({ s }: { s: Extract<HomeSection, { type: 'steps' }> }) {
  const items = arr<CardItem>(s.items);
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-navy-700 via-navy-600 to-aqua-600 px-5 py-16 sm:py-20">
      <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-aqua-400/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-aqua-300/30 blur-3xl" />
      <div className="relative mx-auto max-w-6xl">
        {s.title && <h2 className="font-[family-name:var(--font-display)] text-3xl text-white">{s.title}</h2>}
        {s.subtitle && <p className="mt-2 max-w-xl text-[15px] text-white/80">{s.subtitle}</p>}
        <div className={`mt-10 grid gap-5 ${items.length >= 3 ? 'sm:grid-cols-3' : items.length === 2 ? 'sm:grid-cols-2' : ''}`}>
          {items.map((it, i) => {
            const Icon = iconOf(it.icon);
            return (
              <div key={i} className="relative rounded-3xl bg-white p-6 shadow-[0_20px_40px_-20px_rgba(11,42,91,0.5)]">
                <div className="flex items-center justify-between">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md ${STEP_BADGES[i % 3]}`}>
                    <Icon size={24} />
                  </span>
                  <span className="font-[family-name:var(--font-display)] text-[44px] leading-none text-navy-100">{i + 1}</span>
                </div>
                <div className="mt-4 font-[family-name:var(--font-display)] text-[18px] text-gray-900">{it.title}</div>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-gray-500">{it.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Cards({ s }: { s: Extract<HomeSection, { type: 'cards' }> }) {
  const items = arr<CardItem>(s.items);
  const href = safeHref(s.linkHref);
  return (
    <section className="px-5 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between">
          {s.title && <h2 className="font-[family-name:var(--font-display)] text-2xl text-gray-900">{s.title}</h2>}
          {s.linkLabel && href && (
            <Link href={href} className="flex items-center gap-1 text-[13px] font-medium text-navy-600 hover:underline">
              {s.linkLabel} <IconArrowRight size={14} />
            </Link>
          )}
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {items.map((it, i) => {
            const Icon = iconOf(it.icon);
            return (
              <div key={i} className="rounded-2xl border border-gray-200 bg-white p-6">
                <Icon size={22} className="text-navy-600" />
                <div className="mt-3 font-[family-name:var(--font-display)] text-[16px] text-gray-900">{it.title}</div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-gray-500">{it.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function TextSection({ s }: { s: Extract<HomeSection, { type: 'text' }> }) {
  const href = safeHref(s.linkHref);
  return (
    <section className={`px-5 py-16 ${s.background === 'gray' ? 'border-t border-gray-100 bg-gray-50' : ''}`}>
      <div className="mx-auto max-w-3xl text-center">
        {s.title && <h2 className="font-[family-name:var(--font-display)] text-2xl text-gray-900">{s.title}</h2>}
        <RichText html={str(s.html)} className="mt-4 text-[15px] leading-relaxed text-gray-600" />
        {s.linkLabel && href && (
          <Link href={href} className="mt-5 inline-flex items-center gap-1 text-[13px] font-medium text-navy-600 hover:underline">
            {s.linkLabel} <IconArrowRight size={14} />
          </Link>
        )}
      </div>
    </section>
  );
}

function ImageText({ s }: { s: Extract<HomeSection, { type: 'imageText' }> }) {
  const image = safeImage(s.image);
  return (
    <section className="px-5 py-16">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
        {image && <img src={image} alt="" className={`w-full rounded-3xl object-cover shadow-lg ${s.imageSide === 'left' ? '' : 'lg:order-2'}`} />}
        <div className={!image ? 'lg:col-span-2' : ''}>
          {s.title && <h2 className="font-[family-name:var(--font-display)] text-2xl text-gray-900 sm:text-3xl">{s.title}</h2>}
          <RichText html={str(s.html)} className="mt-4 text-[15px] leading-relaxed text-gray-600" />
          <Buttons buttons={s.buttons} />
        </div>
      </div>
    </section>
  );
}

function Cta({ s }: { s: Extract<HomeSection, { type: 'cta' }> }) {
  return (
    <section className="px-5 py-16">
      <div className="mx-auto max-w-6xl rounded-2xl bg-navy-600 px-8 py-12 text-center sm:px-16">
        {s.title && <h2 className="font-[family-name:var(--font-display)] text-2xl text-white sm:text-3xl">{s.title}</h2>}
        {s.text && <p className="mx-auto mt-3 max-w-xl text-[15px] text-white/80">{s.text}</p>}
        <Buttons buttons={s.buttons} dark center />
      </div>
    </section>
  );
}

export function HomeSections({ sections, heroFallback }: { sections: HomeSection[]; heroFallback?: MarketingImage }) {
  const visible = arr<HomeSection>(sections).filter((s) => s && !s.hidden);
  const firstHero = visible.findIndex((s) => s.type === 'hero');
  return (
    <>
      {visible.map((s, i) => {
        const key = s.id || `${s.type}-${i}`;
        let el: React.ReactNode = null;
        switch (s.type) {
          case 'hero': el = <Hero s={s} fallback={i === firstHero ? heroFallback : undefined} />; break;
          case 'slider': el = <Slider s={s} />; break;
          case 'steps': el = <Steps s={s} />; break;
          case 'cards': el = <Cards s={s} />; break;
          case 'text': el = <TextSection s={s} />; break;
          case 'imageText': el = <ImageText s={s} />; break;
          case 'cta': el = <Cta s={s} />; break;
        }
        // Bağlantıyla (ve paneldeki önizlemeyle) doğrudan bu bölüme gidilebilsin: /#bolum-<id>
        return el && <div key={key} id={`bolum-${String(key).replace(/[^\w-]/g, '')}`} className="scroll-mt-24">{el}</div>;
      })}
    </>
  );
}
