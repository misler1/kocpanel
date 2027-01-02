import type { Metadata } from 'next';
import Link from 'next/link';
import { IconArrowRight, IconBell, IconCalendarCheck, IconChartBar, IconCheck, IconDeviceLaptop, IconFileText, IconListCheck, IconPhone, IconPlus, IconX } from '@tabler/icons-react';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { fraunces, inter } from '@/lib/fonts';
import { marketingImages } from '@/lib/marketing-images';
import { COACHING_STEPS } from '@/lib/site/defaults';

const title = 'Online YKS Koçluğu | Birebir TYT–AYT Takibi';
const description = 'Psikolojik Danışman Musa İşler ile Türkiye geneli online YKS koçluğu. Haftada 1, 40–45 dakikalık görüşme: 3.500 TL. TYT–AYT planı, deneme analizi ve konu takibi.';
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/online-yks-kocu' },
  openGraph: { title, description, url: '/online-yks-kocu', type: 'website', locale: 'tr_TR', siteName: 'KoçDefterim', images: [{ url: marketingImages.home.src, alt: marketingImages.home.alt }] },
};

const services = [
  { icon: IconDeviceLaptop, title: COACHING_STEPS[0].title, body: 'Online görüşmelerde tanışır, hedefleri, mevcut seviyeyi ve ihtiyaçları birlikte değerlendiririz.' },
  { icon: IconCalendarCheck, title: COACHING_STEPS[1].title, body: 'Öğrencinin seviyesine, hedeflerine ve haftalık düzenine uygun TYT–AYT planı hazırlanır.' },
  { icon: IconChartBar, title: COACHING_STEPS[2].title, body: 'Net, yanlış ve boşlar üzerinden çalışma öncelikleri belirlenir.' },
  { icon: IconListCheck, title: COACHING_STEPS[3].title, body: 'Çalışılan konular ve eksikler izlenir; plan ihtiyaca göre güncellenir.' },
];

const cadence = [
  { icon: IconDeviceLaptop, interval: 'Haftada 1', label: 'Online görüşme', detail: '40–45 dakika' },
  { icon: IconListCheck, interval: 'Her gün', label: 'Çalışma takibi', detail: 'KoçDefterim üzerinden' },
  { icon: IconPhone, interval: 'Ayda 1', label: 'Veli bilgilendirmesi', detail: 'Telefon görüşmesi ve rapor' },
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
            <p className="mt-4 text-[17px] leading-relaxed text-[#4A4538]"><Link href="/koclarimiz/musa-isler" className="kd-inline-coach">Psikolojik Danışman Musa İşler</Link> ile kişiye özel TYT–AYT planı, deneme analizi ve günlük çalışma takibi.</p>
            <div className="kd-price-panel mt-6 rounded-2xl border border-[#D9D2C2] bg-white p-5">
              <p className="text-sm font-medium text-[#6B6558]">Birebir online koçluk ücreti</p>
              <p className="mt-1 text-2xl font-semibold text-[#1D2B3A]">Haftalık 3.500 TL</p>
              <p className="mt-2 text-sm font-medium text-[var(--kd-ink)]">Haftada 1 birebir online seans · 40–45 dakika</p>
              <p className="mt-1 text-sm text-[var(--kd-muted)]">Günlük uygulama takibi · Aylık veli görüşmesi ve gelişim raporu.</p>
              <div className="mt-4"><ConsultationLink /></div>
              <p className="mt-3 text-sm leading-relaxed text-[#6B6558]">Öğrenci veya veli başvurabilir. Görüşme talebi kayıt yükümlülüğü oluşturmaz.</p>
            </div>
          </div>
          <aside className="kd-online-value kd-value-visual" aria-label="KoçDefterim online YKS koçluk hizmeti">
            <span className="kd-coach-feature-tag">Koçluk yaklaşımımız</span>
            <p className="kd-online-value-title">Her hafta görüşme.<br /><em>Her gün takip.</em></p>
            <ul className="kd-cadence" aria-label="Hizmet sıklığı">
              {cadence.map(({ icon: Icon, interval, label, detail }) => (
                <li key={label}>
                  <span className="kd-cadence-icon"><Icon size={25} stroke={1.5} aria-hidden="true" /></span>
                  <div>
                    <strong>{interval}</strong>
                    <span className="kd-cadence-label">{label}</span>
                    <span className="kd-cadence-detail">{detail}</span>
                  </div>
                </li>
              ))}
            </ul>
            <Link href="#kocluk-sureci" className="kd-value-more">Koçluk sürecini keşfedin <IconArrowRight size={18} aria-hidden="true" /></Link>
          </aside>
        </section>

        <section id="kocluk-sureci" className="kd-online-method border-y border-[#D9D2C2] bg-white/70" aria-labelledby="kd-method-heading">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
            <div className="kd-method-intro">
              <div>
                <p className="kd-kicker">Kişiye özel yaklaşım</p>
                <h2 id="kd-method-heading" className="mt-4 font-[family-name:var(--font-display)] text-3xl text-[#1D2B3A] md:text-4xl">Online koçluk nasıl ilerler?</h2>
              </div>
              <p>Dört temel adım, öğrencinin ihtiyaçlarına göre şekillenir. Görüşmeler ilerledikçe plan ve takip güncellenir.</p>
            </div>
            <div className="kd-method-grid">
              {services.map(({ icon: Icon, title, body }, i) => (
                <article key={title} className="kd-method-tile">
                  <span className="kd-method-icon"><Icon size={38} stroke={1.4} aria-hidden="true" /></span>
                  <div><h3 className="kd-step-title"><span className="kd-step-number">{String(i + 1).padStart(2, '0')}</span><span>{title}</span></h3><p>{body}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="kd-online-tracking kd-tracking-visual border-b border-[var(--kd-line)]" aria-labelledby="kd-track-heading">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
            <div className="kd-track-intro">
              <div>
                <p className="kd-kicker">Uygulama üzerinden günlük takip</p>
                <h2 id="kd-track-heading" className="mt-4 font-[family-name:var(--font-display)] text-3xl leading-tight text-[var(--kd-ink)] md:text-4xl">Plan kâğıtta kalmaz.</h2>
                <p className="mt-3 text-base leading-relaxed text-[var(--kd-muted)]">Öğrenci çalışmalarını kaydeder, koç süreci takip eder.</p>
              </div>
              <Link href="/koc-defterim" className="kd-online-system-link inline-flex items-center gap-2 text-sm font-semibold text-[var(--kd-ink)]">Takip sistemini inceleyin <IconArrowRight size={16} aria-hidden="true" /></Link>
            </div>

            <div className="kd-track-flow" aria-label="Günlük takip akışı">
              <article className="kd-track-stage">
                <div className="kd-track-illustration" aria-hidden="true">
                  <div className="kd-plan-symbol"><IconCalendarCheck size={54} stroke={1.25} /><span></span><span></span><span></span></div>
                </div>
                <h3>Haftalık plan</h3>
                <p>Koç, öğrencinin çalışma görevlerini uygulamaya tanımlar.</p>
              </article>
              <span className="kd-track-arrow" aria-hidden="true"><IconArrowRight size={22} stroke={1.4} /></span>
              <article className="kd-track-stage kd-track-stage--record">
                <div className="kd-track-illustration kd-status-illustration">
                  <span><IconCheck size={17} aria-hidden="true" /> Tamamladım</span>
                  <span><IconX size={17} aria-hidden="true" /> Yapamadım · Neden?</span>
                  <span><IconPlus size={17} aria-hidden="true" /> Ekstra çalışma</span>
                </div>
                <h3>Günlük görev kaydı</h3>
                <p>Öğrenci görevleri işaretler, soru sayılarını ve ek çalışmalarını kaydeder; eksiklerini not edebilir.</p>
              </article>
              <span className="kd-track-arrow" aria-hidden="true"><IconArrowRight size={22} stroke={1.4} /></span>
              <article className="kd-track-stage">
                <div className="kd-track-illustration" aria-hidden="true">
                  <div className="kd-review-symbol"><IconListCheck size={53} stroke={1.3} /><span><IconBell size={25} stroke={1.5} /></span></div>
                </div>
                <h3>Koçun kontrolü</h3>
                <p>Günlük girişler incelenir. İki–üç gün kayıt yapılmazsa öğrenciye uyarı mesajı gönderilir.</p>
              </article>
            </div>

            <div className="kd-reminder-band">
              <IconBell size={27} stroke={1.4} aria-hidden="true" />
              <div><strong>Kişiye uygun hatırlatmalar</strong><p>Koçun belirlediği gün ve saatte eksik girişler için bildirim gönderilir. Telefon bildirimleri açık olmalıdır.</p></div>
            </div>

            <div className="kd-parent-feature">
              <div>
                <p className="kd-kicker">Veli bilgilendirmesi</p>
                <h2>Veli de süreci takip edebilir.</h2>
                <p>Veliye ayrı hesap açılabilir. Aylık bilgilendirme ve gelişim raporu hizmet kapsamındadır.</p>
              </div>
              <div className="kd-parent-benefit">
                <IconPhone size={37} stroke={1.35} aria-hidden="true" />
                <span>Ayda 1</span><strong>Kısa telefon görüşmesi</strong>
              </div>
              <div className="kd-parent-benefit">
                <IconFileText size={37} stroke={1.35} aria-hidden="true" />
                <span>Ayda 1</span><strong>Gelişim raporu</strong>
              </div>
            </div>

            <p className="kd-tracking-note">Görüşmeler arasında takip uygulama üzerinden yürütülür; düzenli birebir mesajlaşma hizmetin parçası değildir.</p>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-12">
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#1D2B3A]">Sık sorulan sorular</h2>
          <div className="mt-6 space-y-4">
            <details className="rounded-2xl border border-[#D9D2C2] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#1D2B3A]">Koçluk görüşmeleri ne kadar sürer, ücreti nedir?</summary><p className="mt-2 text-[15px] leading-relaxed text-[#6B6558]">Haftada bir birebir online görüşme yapılır. Her görüşme 40–45 dakika sürer ve seans ücreti 3.500 TL’dir. Görüşmeler arasında uygulama üzerinden günlük takip, aylık kısa veli telefon görüşmesi ve ayda bir gelişim raporu da hizmet kapsamındadır.</p></details>
            <details className="rounded-2xl border border-[#D9D2C2] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#1D2B3A]">Mezun öğrenciler ve 12. sınıflar başvurabilir mi?</summary><p className="mt-2 text-[15px] leading-relaxed text-[#6B6558]">Evet. Haftalık plan öğrencinin hedefi ve mevcut çalışma düzeni doğrultusunda hazırlanır.</p></details>
            <details className="rounded-2xl border border-[#D9D2C2] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#1D2B3A]">İstanbul dışında da online görüşebilir miyim?</summary><p className="mt-2 text-[15px] leading-relaxed text-[#6B6558]">Evet, Türkiye’nin her yerinden birebir online görüşme yapılabilir.</p></details>
            <details className="rounded-2xl border border-[#D9D2C2] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#1D2B3A]">Görüşmeler arasındaki takip nasıl sağlanır?</summary><p className="mt-2 text-[15px] leading-relaxed text-[#6B6558]">Günlük çalışma kayıtları KoçDefterim üzerinden takip edilir. Tamamlanmayan görevler, öğrencinin notları ve ek çalışmaları izlenir. Girişler iki–üç gün yapılmadığında öğrenciye uyarı mesajı gönderilir; takip düzenli mesajlaşma biçiminde değildir.</p></details>
            <details className="rounded-2xl border border-[#D9D2C2] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#1D2B3A]">Veliler nasıl bilgilendirilir?</summary><p className="mt-2 text-[15px] leading-relaxed text-[#6B6558]">Ayda bir kısa telefon görüşmesiyle öğrencinin süreci konuşulur. Ayda bir KoçDefterim üzerinden gelişim raporu gönderilir.</p></details>
            <details className="rounded-2xl border border-[#D9D2C2] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#1D2B3A]">Veli olarak görüşme talep edebilir miyim?</summary><p className="mt-2 text-[15px] leading-relaxed text-[#6B6558]">Evet. Öğrenci adına görüşme talebi oluşturabilirsiniz. Öğrencinin ihtiyaçlarını ve veli bilgilendirmesini tanışma görüşmesinde konuşabilirsiniz.</p></details>
            <details className="rounded-2xl border border-[#D9D2C2] bg-white p-5"><summary className="cursor-pointer font-semibold text-[#1D2B3A]">İlk görüşmeye nasıl hazırlanabilirim?</summary><p className="mt-2 text-[15px] leading-relaxed text-[#6B6558]">Son deneme sonuçlarını, hedefini ve haftalık çalışma düzenini paylaşman iyi bir başlangıç olur.</p></details>
          </div>
          <Link href="/koclarimiz/musa-isler" className="mt-6 inline-flex items-center gap-1 font-medium text-[#9C3925] hover:underline">Koçla tanış <IconArrowRight size={16} aria-hidden="true" /></Link>
        </section>
        <section className="kd-online-cta border-t border-[#D9D2C2] bg-white">
          <div className="mx-auto max-w-4xl px-5 py-12 text-center">
            <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#1D2B3A]">YKS hazırlığını birlikte planlayalım.</h2>
            <p className="mt-3 text-lg font-semibold text-[#1D2B3A]">Haftalık 3.500 TL</p>
            <p className="mt-2 text-sm">40–45 dk online seans · Günlük takip · Aylık veli görüşmesi ve raporu</p>
            <div className="mt-5"><ConsultationLink /></div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
