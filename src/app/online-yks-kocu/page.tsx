import type { Metadata } from 'next';
import Link from 'next/link';
import { IconArrowRight, IconCalendarCheck, IconChartBar, IconDeviceLaptop, IconListCheck } from '@tabler/icons-react';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { PremiumCoachPortrait } from '@/components/marketing/PremiumCoachPortrait';
import { fraunces, inter } from '@/lib/fonts';
import { marketingImages } from '@/lib/marketing-images';

const title = 'Online YKS Koçluğu | Birebir TYT–AYT Takibi';
const description = 'Psikolojik Danışman Musa İşler ile Türkiye genelinde birebir online YKS koçluğu. Kişiye özel TYT–AYT planı, deneme analizi ve konu takibi. Haftalık 3.500 TL.';
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/online-yks-kocu' },
  openGraph: { title, description, url: '/online-yks-kocu', type: 'website', locale: 'tr_TR', siteName: 'KoçDefterim', images: [{ url: marketingImages.home.src, alt: marketingImages.home.alt }] },
};

const services = [
  { icon: IconDeviceLaptop, title: 'Birebir online görüşmeler', body: 'Öğrencinin hedefi, çalışma düzeni ve zorlandığı noktalar psikolojik danışmanla birebir değerlendirilir.' },
  { icon: IconCalendarCheck, title: 'Kişiye özel TYT–AYT planı', body: 'Haftalık program öğrencinin seviyesine, hedef bölümüne ve okul ya da mezuniyet düzenine göre hazırlanır.' },
  { icon: IconChartBar, title: 'Deneme analizi', body: 'TYT ve AYT denemelerindeki netler, yanlışlar ve boşlar incelenir; çalışma öncelikleri belirlenir.' },
  { icon: IconListCheck, title: 'Konu takibi', body: 'Çalışılan konular ve eksikler takip edilir; sonraki çalışma planı öğrencinin ihtiyacına göre güncellenir.' },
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
            <p className="mt-4 text-[17px] leading-relaxed text-[#4A4538]">Psikolojik Danışman Musa İşler ile kişiye özel TYT–AYT planı, birebir online görüşmeler, deneme analizi ve konu takibi.</p>
            <div className="kd-price-panel mt-6 rounded-2xl border border-[#D9D2C2] bg-white p-5">
              <p className="text-sm font-medium text-[#6B6558]">Birebir online koçluk ücreti</p>
              <p className="mt-1 text-2xl font-semibold text-[#1D2B3A]">Haftalık 3.500 TL</p>
              <div className="mt-4"><ConsultationLink /></div>
              <p className="mt-3 text-sm leading-relaxed text-[#6B6558]">Öğrenci veya veli olarak tanışma görüşmesi talep edebilirsiniz. Talep oluşturmak kayıt yükümlülüğü doğurmaz.</p>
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

        <section className="kd-online-tracking border-b border-[var(--kd-line)]">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
            <div className="grid gap-8 md:grid-cols-[0.85fr_1.15fr] md:gap-14">
              <div>
                <p className="kd-kicker">Öğrenci ve veli</p>
                <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl leading-tight text-[var(--kd-ink)] md:text-4xl">Koçluk, görüşmenin ötesinde devam eder.</h2>
                <p className="mt-4 text-base leading-relaxed text-[var(--kd-muted)]">KoçDefterim, öğrenci ve koçun haftalık planı, çalışma kayıtlarını ve deneme sonuçlarını aynı sistemde takip etmesini sağlar.</p>
                <Link href="/koc-defterim" className="kd-online-system-link mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--kd-ink)]">Takip sistemini inceleyin <IconArrowRight size={16} aria-hidden="true" /></Link>
              </div>
              <div className="kd-online-tracking-details">
                <div>
                  <h3>Öğrenci için</h3>
                  <p>Haftalık program, çalışma kayıtları ve deneme sonuçları bir arada. Görüşmede alınan kararlar sonraki çalışma planına yansır.</p>
                </div>
                <div>
                  <h3>Veli için</h3>
                  <p>Veliye ayrı hesap açılabilir. Bu hesaptan yalnızca kendisine bağlanan öğrencinin program ve gelişim özeti görüntülenebilir.</p>
                </div>
                <div>
                  <h3>İlk tanışma görüşmesi</h3>
                  <p>Öğrencinin hedefini, son denemelerini ve çalışma düzenini konuşun. Görüşmelerin sıklığı, süresi ve ücretin kapsamı da bu görüşmede netleştirilebilir.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-12">
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#1D2B3A]">Sık sorulan sorular</h2>
          <div className="mt-6 space-y-4">
            <details className="rounded-2xl border border-[#D9D2C2] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#1D2B3A]">Mezun öğrenciler ve 12. sınıflar başvurabilir mi?</summary><p className="mt-2 text-[15px] leading-relaxed text-[#6B6558]">Evet. Haftalık plan öğrencinin hedefi ve mevcut çalışma düzeni doğrultusunda hazırlanır.</p></details>
            <details className="rounded-2xl border border-[#D9D2C2] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#1D2B3A]">İstanbul dışında da online görüşebilir miyim?</summary><p className="mt-2 text-[15px] leading-relaxed text-[#6B6558]">Evet, Türkiye’nin her yerinden birebir online görüşme yapılabilir.</p></details>
            <details className="rounded-2xl border border-[#D9D2C2] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#1D2B3A]">Veli olarak görüşme talep edebilir miyim?</summary><p className="mt-2 text-[15px] leading-relaxed text-[#6B6558]">Evet. Öğrenci adına görüşme talebi oluşturabilirsiniz. Öğrencinin ihtiyaçlarını ve veli bilgilendirmesini tanışma görüşmesinde konuşabilirsiniz.</p></details>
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
