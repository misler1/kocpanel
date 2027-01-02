import type { Metadata } from 'next';
import Link from 'next/link';
import { fraunces, inter } from '@/lib/fonts';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { EditorialImage } from '@/components/marketing/EditorialImage';
import { EditorialReferences } from '@/components/marketing/EditorialReferences';
import { learningReview } from '@/lib/editorial-sources';
import { marketingImages } from '@/lib/marketing-images';

export const metadata: Metadata = {
  title: 'KPSS, ALES, DGS ve YDS için Çalışma Planı | KoçDefterim',
  description: 'KPSS, ALES, DGS veya YDS’ye hazırlanırken ilk denemeyi nasıl değerlendireceğinizi ve iş ya da okul haftasına uyan bir çalışma planını nasıl kuracağınızı öğrenin.',
  alternates: { canonical: '/diger-sinavlar' },
  openGraph: { images: [{ url: marketingImages['diger-sinavlar'].src, alt: marketingImages['diger-sinavlar'].alt }] },
};

const exams = [
  { name: 'KPSS', body: 'Hedeflediğin kadro için hangi sınavın ve puan türünün arandığını ilgili duyurudan doğrula. Çalıştığın başlıkları kılavuzdaki kapsama göre ayır. Bilgi ağırlıklı bir başlığı çalıştıktan iki gün sonra, notları açmadan kısa bir soru setiyle ne kaldığını kontrol et.' },
  { name: 'ALES', body: 'İlk denemede yetişmeyen soruları işaretle. Ertesi gün süreyi kaldırıp tekrar çöz. Çözülebilenlerle hâlâ takıldıklarını ayırınca haftana süreli pratik mi, temel konu çalışması mı ekleyeceğin daha açık hale gelir.' },
  { name: 'DGS', body: 'Geçmek istediğin lisans programına ve ön lisans alanına uygun koşulları ÖSYM kılavuzundan incele. Denemede bir yanlışını seçip çözümün ilk adımını kendi cümlelerinle yaz. Birkaç gün sonra benzer bir soruda o adımı tekrar bulabiliyor musun, bak.' },
  { name: 'YDS ve YÖKDİL', body: 'Bir paragraf yanlışını aç. Bilmediğin sözcüğün mü, cümleler arasındaki ilişkinin mi seni yanılttığını bulmaya çalış. İlki için bağlam içinde kelime tekrarı yapabilirsin. İkincisi için paragrafı bağlaçlarıyla çözümlemeyi dene. Başvuracağın kurumun kabul ettiği sınav ve puanı kendi duyurusundan kontrol et.' },
];

export default function DigerSinavlarPage() {
  return (
    <div className={`${fraunces.variable} ${inter.variable} kd-premium kd-public-subpage min-h-screen bg-[#FBF9F4] font-[family-name:var(--font-body)]`}>
      <MarketingHeader />
      <main className="mx-auto max-w-6xl px-5 pb-16 pt-12 md:pt-16">
        <section className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-4xl leading-tight text-[#1D2B3A] md:text-5xl">
              KPSS, ALES, DGS ve dil sınavlarına nasıl çalışılır?
            </h1>
            <p className="mt-5 text-[17px] leading-relaxed text-[#51493D]">
              Mesai bitti. Eve geldin. Masana oturduğunda sınava aylar var ve hangi kitabı açacağın hâlâ belli değil. Hemen bir program tablosu yapmak cazip. Masaya önce son kılavuzu, sonra bir denemeyi koy. Haftanın ilk işi, o iki belgenin birlikte söylediği şeyi duymak.
            </p>
          </div>
          <EditorialImage image={marketingImages['diger-sinavlar']} sizes="(min-width: 1152px) 530px, (min-width: 768px) 46vw, calc(100vw - 40px)" />
        </section>
        <article className="mx-auto mt-12 max-w-3xl text-[17px] leading-relaxed text-[#51493D]">
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#1D2B3A]">İlk denemeden hangi notları çıkaracaksın?</h2>
          <p className="mt-4">Deneme bitince üç ayrı işaret koy. Konuyu bilmediğin sorulara bir işaret, çözümünü bildiğin halde süre bulamadıklarına bir tane daha. Üçüncüsü, aceleyle yanlış okudukların için. Kâğıdı bir gün sonra yeniden açınca hangisinin peşinden gideceğini seçebilirsin.</p>
          <div className="my-8 divide-y divide-[#D9D2C2] border-y border-[#D9D2C2]">
            {exams.map((exam) => (
              <section key={exam.name} className="py-6">
                <h2 className="font-[family-name:var(--font-display)] text-2xl text-[#1D2B3A]">{exam.name} hazırlığında ilk adım</h2>
                <p className="mt-2">{exam.body}</p>
              </section>
            ))}
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#1D2B3A]">İş veya okul haftasına sığan bir örnek</h2>
          <p className="mt-4">Salı bir konuya 30 dakika ayır, perşembe deftere bakmadan o konudan kısa bir set çöz. Cumartesi zamanın varsa bir deneme bölümünü süre tutarak yap. Pazar günü tek bir soru sor. Salı çalıştığın şeyi, perşembe başka bir soruda kullanabildin mi? Dunlosky ve arkadaşlarının incelediği aralıklı çalışma ve kendini sınama yöntemleri, böyle küçük oturumlarla da uygulanabilir.</p>
          <p className="mt-4">İki akşam da boşa çıktıysa aynı görevleri ertesi haftaya yığmadan önce neyi erteleyebileceğine bak. Takvim bazen bir türlü boşalmaz. Bu arada öğrenmek için küçük bir yer açabilirsin.</p>
          <Link className="mt-6 inline-block font-semibold text-[#9C3925] underline underline-offset-4" href="/ders-takibi">Haftalık ders takibi örneğini incele</Link>
          <EditorialReferences className="mt-12 border-t border-[#D9D2C2] pt-7" sources={[
            { title: 'ÖSYM sınav grupları ve duyuruları', detail: 'Başvuru koşulları, güncel kılavuzlar ve yayımlanan soru kitapçıkları.', url: 'https://www.osym.gov.tr/SinavGrubu/Hepsi' },
            learningReview,
          ]} />
        </article>
      </main>
      <MarketingFooter />
    </div>
  );
}
