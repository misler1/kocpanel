import type { Metadata } from 'next';
import Link from 'next/link';
import { IconArrowRight, IconCalendarCheck, IconChartBar, IconDeviceLaptop, IconListCheck } from '@tabler/icons-react';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { PremiumCoachPortrait } from '@/components/marketing/PremiumCoachPortrait';
import { fraunces, inter } from '@/lib/fonts';
import { marketingImages } from '@/lib/marketing-images';

const title = 'Online YKS Koçluğu | Birebir TYT–AYT Takibi';
const description = 'Psikolojik Danışman Musa İşler ile Türkiye genelinde birebir online YKS koçluğu. Kişiye özel TYT–AYT planı ve deneme takibi. Haftalık 3.500 TL.';
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/online-yks-kocu' },
  openGraph: { title, description, url: '/online-yks-kocu', type: 'website', locale: 'tr_TR', siteName: 'KoçDefterim', images: [{ url: marketingImages['yks-kocu'].src, alt: marketingImages['yks-kocu'].alt }] },
};

const services = [
  { icon: IconDeviceLaptop, title: 'Birebir online görüşmeler', body: 'Psikolojik Danışman Musa İşler ile hedefini, çalışma düzenini ve zorlandığın noktaları birlikte değerlendir.' },
  { icon: IconCalendarCheck, title: 'Kişiye özel TYT–AYT planı', body: 'Okul veya mezuniyet düzenine, mevcut seviyene ve hedef bölümüne göre haftalık çalışma planı oluştur.' },
  { icon: IconChartBar, title: 'Deneme analizi', body: 'TYT ve AYT denemelerindeki netleri, yanlışları ve boşları değerlendirerek geliştirilmesi gereken alanları belirle.' },
  { icon: IconListCheck, title: 'Konu takibi', body: 'Çalışılan ve eksik kalan konuları takip et; bir sonraki çalışma planını ihtiyaçlarına göre şekillendir.' },
];

function ConsultationLink() {
  return <Link href="/gorusme-talebi" className="kd-button kd-button--primary inline-flex items-center justify-center gap-2 rounded-full bg-[#A13D29] px-6 py-3.5 text-[15px] font-semibold text-white transition hover:bg-[#85321F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A13D29]">Koçluk görüşmesi iste <IconArrowRight size={18} aria-hidden="true" /></Link>;
}

export default function OnlineYksKocuPage() {
  return (
    <div className={[fraunces.variable, inter.variable, 'kd-premium kd-online-yks min-h-screen bg-[#FBF9F4] font-[family-name:var(--font-body)]'].join(' ')}>
      <MarketingHeader />
      <main>
        <section className="kd-online-hero mx-auto grid max-w-6xl items-center gap-8 px-5 pb-12 pt-10 md:grid-cols-2 md:gap-12 md:pt-16">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-wide text-[#9C3925]">Türkiye geneli · Birebir online</p>
            <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl leading-tight text-[#1D2B3A] md:text-5xl">Birebir online YKS koçluğu</h1>
            <p className="mt-4 text-[17px] leading-relaxed text-[#4A4538]">TYT ve AYT hazırlığını hedefine uygun bir planla sürdür. Psikolojik Danışman Musa İşler ile online görüşmeler, kişiye özel çalışma programı ve deneme takibi.</p>
            <div className="kd-price-panel mt-6 rounded-2xl border border-[#D9D2C2] bg-white p-5">
              <p className="text-sm font-medium text-[#6B6558]">Birebir online koçluk ücreti</p>
              <p className="mt-1 text-2xl font-semibold text-[#1D2B3A]">Haftalık 3.500 TL</p>
              <div className="mt-4"><ConsultationLink /></div>
              <p className="mt-3 text-sm leading-relaxed text-[#6B6558]">Öğrenci veya veli olarak görüşme talep edebilirsiniz; tanışma görüşmesi için sizinle iletişime geçiyoruz.</p>
            </div>
          </div>
          <PremiumCoachPortrait />
        </section>

        <section className="kd-online-method border-y border-[#D9D2C2] bg-white/70">
          <div className="mx-auto max-w-6xl px-5 py-12">
            <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#1D2B3A]">Online koçluk nasıl ilerler?</h2>
            <div className="mt-6 grid gap-x-7 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
              {services.map(({ icon: Icon, title, body }) => <article key={title} className="rounded-2xl border border-[#D9D2C2] bg-white p-6"><Icon className="text-[#9C3925]" size={28} aria-hidden="true" /><h3 className="mt-4 text-lg font-semibold text-[#1D2B3A]">{title}</h3><p className="mt-2 text-[15px] leading-relaxed text-[#4A4538]">{body}</p></article>)}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-12">
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#1D2B3A]">Sık sorulan sorular</h2>
          <div className="mt-6 space-y-4">
            <details className="rounded-2xl border border-[#D9D2C2] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#1D2B3A]">Mezun öğrenciler ve 12. sınıflar başvurabilir mi?</summary><p className="mt-2 text-[15px] leading-relaxed text-[#6B6558]">Evet. Haftalık plan öğrencinin hedefi ve mevcut çalışma düzeni doğrultusunda hazırlanır.</p></details>
            <details className="rounded-2xl border border-[#D9D2C2] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#1D2B3A]">İstanbul dışında da online görüşebilir miyim?</summary><p className="mt-2 text-[15px] leading-relaxed text-[#6B6558]">Evet, Türkiye’nin her yerinden birebir online görüşme yapılabilir.</p></details>
            <details className="rounded-2xl border border-[#D9D2C2] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#1D2B3A]">İlk görüşmeye nasıl hazırlanabilirim?</summary><p className="mt-2 text-[15px] leading-relaxed text-[#6B6558]">Son deneme sonuçlarını, hedefini ve haftalık çalışma düzenini paylaşman iyi bir başlangıç olur.</p></details>
          </div>
          <Link href="/koclarimiz/musa-isler" className="mt-6 inline-flex items-center gap-1 font-medium text-[#9C3925] hover:underline">Koçla tanış <IconArrowRight size={16} aria-hidden="true" /></Link>
        </section>
        <section className="kd-online-cta border-t border-[#D9D2C2] bg-white">
          <div className="mx-auto max-w-4xl px-5 py-12 text-center">
            <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#1D2B3A]">YKS hazırlığını birlikte planlayalım.</h2>
            <p className="mt-3 text-lg font-semibold text-[#1D2B3A]">Haftalık 3.500 TL</p>
            <div className="mt-5"><ConsultationLink /></div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
