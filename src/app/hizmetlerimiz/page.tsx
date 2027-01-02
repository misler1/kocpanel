import type { Metadata } from 'next';
import { fraunces, inter } from '@/lib/fonts';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { EditorialImage } from '@/components/marketing/EditorialImage';
import { marketingImages } from '@/lib/marketing-images';
import { COACHING_STEPS } from '@/lib/site/defaults';
import Link from 'next/link';
import {
  IconMessageCircle, IconChartBar, IconTarget, IconBook2, IconUsers, IconUserCheck, IconChecklist, IconSchool,
  IconBuildingCommunity, IconHelpCircle,
} from '@tabler/icons-react';

// Her hizmet kartı kendi renginde (SERVICES ile aynı sırada)
const SERVICE_THEMES = [
  { badge: 'from-navy-500 to-navy-700', bar: 'from-navy-500 to-navy-700' },
  { badge: 'from-aqua-400 to-aqua-600', bar: 'from-aqua-400 to-aqua-600' },
  { badge: 'from-navy-600 to-aqua-500', bar: 'from-navy-600 to-aqua-500' },
  { badge: 'from-amber-400 to-orange-500', bar: 'from-amber-400 to-orange-500' },
  { badge: 'from-navy-500 to-navy-700', bar: 'from-navy-500 to-navy-700' },
  { badge: 'from-aqua-400 to-aqua-600', bar: 'from-aqua-400 to-aqua-600' },
  { badge: 'from-navy-600 to-aqua-500', bar: 'from-navy-600 to-aqua-500' },
  { badge: 'from-emerald-500 to-teal-500', bar: 'from-emerald-500 to-teal-500' },
];

// Kimler için kartları (AUDIENCES ile aynı sırada)
const AUDIENCE_THEMES = [
  { icon: IconSchool, cls: 'from-navy-50 ring-navy-100', badge: 'from-navy-500 to-navy-700' },
  { icon: IconBook2, cls: 'from-aqua-50 ring-aqua-100', badge: 'from-aqua-400 to-aqua-600' },
  { icon: IconUsers, cls: 'from-amber-50 ring-amber-100', badge: 'from-amber-500 to-orange-500' },
  { icon: IconBuildingCommunity, cls: 'from-emerald-50 ring-emerald-100', badge: 'from-emerald-500 to-teal-500' },
];

export const metadata: Metadata = {
  title: 'Hizmetlerimiz | YKS ve LGS Öğrenci Koçluğu | KoçDefterim',
  description: 'KoçDefterim; YKS ve LGS öğrencileri için birebir öğrenci koçluğu, haftalık çalışma programı, deneme analizi, konu takibi, veli bilgilendirme ve tercih danışmanlığı sunar.',
  keywords: ['YKS öğrenci koçluğu', 'LGS öğrenci koçluğu', 'deneme analizi', 'haftalık çalışma programı', 'konu takibi', 'veli bilgilendirme', 'tercih danışmanlığı'],
  alternates: { canonical: '/hizmetlerimiz' },
  openGraph: { images: [{ url: marketingImages.hizmetlerimiz.src, alt: marketingImages.hizmetlerimiz.alt }] },
};

const SERVICES = [
  {
    icon: IconUserCheck,
    title: 'Birebir öğrenci koçluğu',
    desc: 'Koçluk görüşmelerinde öğrencinin yalnızca haftalık görevleri konuşulmaz. Hedefi, günlük çalışma ritmi, erteleme alışkanlığı, deneme sonrası moral durumu ve sınav kaygısı birlikte ele alınır. Bazen sorun konu eksiğidir, bazen de öğrenci nereden başlayacağını bilemediği için ilerleyemez. Görüşmeler bu ayrımı netleştirmek için yapılır.',
  },
  {
    icon: IconChecklist,
    title: 'Haftalık çalışma programı',
    desc: 'Haftalık program öğrencinin okul, kurs, etüt, ulaşım ve dinlenme düzeninden bağımsız hazırlanmaz. Ders, konu, kaynak, soru hedefi, başlangıç ve bitiş saatleri aynı planda görülür. Böylece öğrenci yalnızca “matematik çalış” gibi genel bir görevle kalmaz; hangi konuyu, hangi kaynakla, hangi zaman aralığında ele alacağını bilir.',
  },
  {
    icon: IconChartBar,
    title: 'TYT, AYT ve LGS deneme analizi',
    desc: 'Deneme sonucu tek başına bir karne değildir. Netlerin artması kadar yanlışların hangi derste toplandığı, boşların neden oluştuğu ve öğrencinin süreyi nasıl kullandığı da önemlidir. Analizden sonra amaç öğrenciyi yargılamak değil; bir sonraki haftanın çalışma başlıklarını daha doğru belirlemektir.',
  },
  {
    icon: IconBook2,
    title: 'Konu ilerleyişi takibi',
    desc: 'Başlanan, sürdürülen ve tamamlanan konular düzenli olarak işaretlenir. Yine de bir konu listede tamamlandı diye tamamen kapanmış sayılmaz. Denemede karşılığı zayıfsa tekrar programa alınabilir. Bu takip, öğrencinin “çok çalışıyorum ama ilerlemiyorum” hissini daha somut verilerle değerlendirmeye yardımcı olur.',
  },
  {
    icon: IconMessageCircle,
    title: 'Görüşme kayıtları',
    desc: 'Öğrenci ve veli görüşmeleri tarih, saat, konu, içerik ve görüşmeyi yapan kişi bilgisiyle kaydedilir. Önceki görüşmede alınan kararlar kaybolmadığı için her buluşmada aynı konulara geri dönmek zorunda kalınmaz. Süreç, küçük küçük ilerleyen ama iz bırakması gereken bir yolculuk gibi takip edilir.',
  },
  {
    icon: IconUsers,
    title: 'Veli bilgilendirme',
    desc: 'Veliler çoğu zaman çocuğunun ne kadar çalıştığını anlamaya çalışır ama evde görünen tablo her zaman yeterli bilgi vermez. KoçDefterim’de plan, deneme, konu ve görüşme notları birlikte tutulduğu için veli görüşmeleri daha somut ilerler. “Daha çok çalışmalı” demek yerine, nerede destek gerektiği konuşulur.',
  },
  {
    icon: IconTarget,
    title: 'Hedef ve tercih danışmanlığı',
    desc: 'Hedef okul, bölüm veya puan türü öğrencinin mevcut durumu ile birlikte değerlendirilir. YKS ve LGS sürecinde hedefin gerçekçi olup olmadığı, hangi dersin daha fazla ağırlık taşıdığı ve tercih döneminde nasıl bir yol izleneceği adım adım konuşulur. Hedef canlı kalır ama hayal ile plan birbirine karıştırılmaz.',
  },
  {
    icon: IconSchool,
    title: 'Kurum ve sınıf bazlı takip',
    desc: 'Okul, kurs, yurt veya rehberlik birimleri için kurum, sınıf/şube ve öğrenci bazlı takip yapılabilir. Rehber koç, stajyer öğretmen ve belletmen gibi farklı roller için yetkiler ayrıştırılabilir. Böylece herkes kendi sorumluluk alanını görür; özel görüşme kayıtları ve öğrenci bilgileri kontrolsüz biçimde dağılmaz.',
  },
];

const PROCESS = [
  { title: COACHING_STEPS[0].title, text: 'Öğrencinin hedefi, mevcut netleri, konu durumu, kaynakları ve haftalık zamanı birlikte görülür. İlk bakışta “çalışmıyor” gibi görünen durumun altında bazen plansızlık, bazen konu eksiği, bazen de sınav kaygısı olabilir.' },
  { title: COACHING_STEPS[1].title, text: 'Hazırlanan program okul ve ev düzeninden kopuk olmaz. Yoğun günlere daha hafif görev, uygun günlere daha derin çalışma konur. Plan gerçek hayata değmediğinde çok güzel görünse bile uzun süre yaşayamaz.' },
  { title: COACHING_STEPS[2].title, text: 'Her deneme, sadece sonuç değil bir sonraki haftanın pusulasıdır. Yanlışlar, boşlar ve süre kullanımı yeni haftanın çalışma başlıklarına bağlanır. Öğrenci neyi tekrar edeceğini daha net görür.' },
  { title: COACHING_STEPS[3].title, text: 'Koç, öğrenci ve veli aynı sürece farklı açılardan bakar. Kayıtlar düzenli tutulduğunda gelişim yalnızca hissedilmez; nerede hızlanıldığı, nerede yavaşlandığı daha rahat fark edilir.' },
];

const AUDIENCES = [
  { title: 'YKS öğrencileri', text: 'TYT ve AYT dengesini kurmak, alan derslerini takip etmek, deneme sonuçlarını yorumlamak ve tercih hedefini canlı tutmak isteyen öğrenciler için.' },
  { title: 'LGS öğrencileri', text: 'Okul, konu tekrarı, yeni nesil soru pratiği ve deneme takibini düzenli yürütmek isteyen ortaokul öğrencileri için.' },
  { title: 'Veliler', text: 'Çocuğunun sürecini yalnızca sonuçlara bakarak değil, çalışma düzeni ve gelişim adımlarıyla görmek isteyen veliler için.' },
  { title: 'Kurumlar', text: 'Rehberlik servisi, kurs, yurt veya eğitim kurumunda öğrencileri sınıf ve öğretmen bazlı izlemek isteyen ekipler için.' },
];

const FAQ = [
  { q: 'KoçDefterim kimler için uygundur?', a: 'YKS ve LGS hazırlığında düzenli takip, haftalık program, deneme analizi, konu ilerleyişi ve veli bilgilendirmesi isteyen öğrenciler, veliler ve eğitim kurumları için uygundur.' },
  { q: 'Öğrenci koçluğu sadece program hazırlamak mı?', a: 'Hayır. Program önemli bir parçadır ama tek başına yeterli değildir. Koçlukta görüşme notları, hedef takibi, deneme yorumları, kaynak kullanımı, motivasyon ve çalışma alışkanlığı birlikte ele alınır.' },
  { q: 'Deneme analizi ne işe yarar?', a: 'Deneme analizi, öğrencinin yalnızca kaç net yaptığına değil, hangi derste neden kayıp yaşadığına bakar. Bu sayede bir sonraki hafta için daha doğru konu, soru ve tekrar hedefi belirlenir.' },
  { q: 'Veliler süreci görebilir mi?', a: 'Evet. Görüşmeler, deneme sonuçları ve takip notları düzenli tutulduğu için veli bilgilendirmesi daha net ve somut hale gelir. Veli neyin iyi gittiğini, nerede destek gerektiğini daha rahat görür.' },
];

export default function HizmetlerimizPage() {
  return (
    <div className={[fraunces.variable, inter.variable, 'kd-premium kd-public-subpage min-h-screen bg-white font-[family-name:var(--font-body)]'].join(' ')}>
      <MarketingHeader />
      <main>
        <section className="kd-subpage-hero">
          <div className="kd-subpage-hero-inner">
            <div>
              <p className="kd-kicker">Hizmetlerimiz</p>
              <h1 className="kd-subpage-hero-title">Kişiye özel bir çalışma düzeni.</h1>
              <p className="kd-subpage-lead">Koçluk, haftalık çalışma programı, deneme analizi, konu takibi ve veli bilgilendirmesi bir arada.</p>
              <div className="kd-buttons flex flex-wrap gap-3">
                <Link href="/gorusme-talebi" className="kd-button kd-button--primary px-6 py-3">Koçluk görüşmesi iste</Link>
                <Link href="/online-yks-kocu" className="kd-button kd-button--secondary px-6 py-3">Online YKS koçluğu</Link>
              </div>
            </div>
            <EditorialImage image={marketingImages.hizmetlerimiz} sizes="(min-width:1024px) 560px, calc(100vw - 40px)" className="kd-subpage-hero-image" />
          </div>
        </section>
        <div className="kd-editorial-context mx-auto max-w-5xl px-5">
          <div className="kd-context-copy">
            <p>Sınav yılı bazen tek bir cümleye sıkışır: “Daha çok çalışmalısın.” Oysa her öğrenci için mesele bu kadar basit değildir. Kimi öğrenci çalışır ama yanlış yere ağırlık verir. Kimi plan yapar ama sürdüremez. Kimi de denemeden sonra neyi değiştirmesi gerektiğini bilemediği için aynı hataları tekrarlar.</p>
            <p>KoçDefterim; öğrenci koçluğu, haftalık çalışma programı, deneme analizi, konu ilerleyişi ve veli bilgilendirmesini aynı çatı altında toplar. Öğrenci ne yapacağını açıkça görsün, koç gelişimi veriye göre değerlendirsin, veli de sürecin neresinde olduğunu tahmin etmek zorunda kalmasın.</p>
          </div>
          <nav aria-label="Koçluk görüşmeleri" className="mt-5 flex flex-wrap gap-3">
            {[
              { href: '/yks-kocu', label: 'İstanbul YKS koçu' },
              { href: '/lgs-kocu', label: 'İstanbul LGS koçu' },
              { href: '/egitim-kocu', label: 'İstanbul eğitim koçluğu' },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="rounded-full border border-navy-200 bg-navy-50 px-4 py-2 text-sm font-semibold text-navy-700 hover:bg-navy-100">{item.label}</Link>
            ))}
          </nav>
        </div>

        <section className="mx-auto grid max-w-5xl gap-5 px-5 pb-16 sm:grid-cols-2">
          {SERVICES.map((service, i) => {
            const t = SERVICE_THEMES[i % SERVICE_THEMES.length];
            return (
              <article key={service.title} className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-gray-100 transition-shadow hover:shadow-md">
                <div className={`h-1.5 bg-gradient-to-r ${t.bar}`} />
                <div className="p-6">
                  <div className="flex items-center gap-3">
                    <span className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md ${t.badge}`}>
                      <service.icon size={22} />
                    </span>
                    <h2 className="font-[family-name:var(--font-display)] text-[19px] leading-snug text-gray-900">{service.title}</h2>
                  </div>
                  <p className="mt-3 text-[14px] leading-relaxed text-gray-600">{service.desc}</p>
                </div>
              </article>
            );
          })}
        </section>

        <section className="relative overflow-hidden bg-gradient-to-br from-navy-700 via-navy-600 to-aqua-600 text-white">
          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-aqua-400/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-aqua-300/30 blur-3xl" />
          <div className="relative mx-auto max-w-5xl px-5 py-16">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-amber-200">Çalışma biçimimiz</p>
            <h2 className="mt-2 max-w-2xl font-[family-name:var(--font-display)] text-3xl leading-tight">
              Takip, öğrenciyi sıkıştırmak için değil; yükünü görünür kılıp yönetilebilir hale getirmek için yapılır.
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {PROCESS.map((item, i) => (
                <article key={item.title} className="rounded-3xl bg-white p-6 text-gray-900 shadow-[0_20px_40px_-20px_rgba(11,42,91,0.5)]">
                  <div className="flex items-center gap-3">
                    <span className="kd-step-number">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className="font-semibold text-gray-900">{item.title}</h3>
                  </div>
                  <p className="mt-3 text-[14px] leading-relaxed text-gray-600">{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-5 py-16">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-aqua-600">Kimler için?</p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl text-gray-900">Farklı ihtiyaçlar için aynı düzenli takip mantığı</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES.map((item, i) => {
              const t = AUDIENCE_THEMES[i % AUDIENCE_THEMES.length];
              return (
                <article key={item.title} className={`rounded-3xl bg-gradient-to-br to-white p-5 ring-1 ${t.cls}`}>
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md ${t.badge}`}>
                    <t.icon size={22} />
                  </span>
                  <h3 className="mt-4 font-semibold text-gray-900">{item.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-gray-600">{item.text}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="bg-gradient-to-b from-aqua-50/70 to-white">
          <div className="mx-auto max-w-5xl px-5 py-16">
            <h2 className="font-[family-name:var(--font-display)] text-3xl text-gray-900">Sık sorulan sorular</h2>
            <div className="mt-8 space-y-4">
              {FAQ.map((item) => (
                <article key={item.q} className="flex gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-aqua-100">
                  <IconHelpCircle size={24} className="mt-0.5 flex-shrink-0 text-aqua-500" />
                  <div>
                    <h3 className="font-semibold text-gray-900">{item.q}</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-gray-600">{item.a}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
