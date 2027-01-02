import Link from 'next/link';
import { fraunces, inter } from '@/lib/fonts';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import type { ArticleCategorySlug } from '@/lib/marketing-content';
import { getResolvedCategories } from '@/lib/site/articles';
import { marketingImages } from '@/lib/marketing-images';
import { EditorialImage } from './EditorialImage';

const introductions = {
  yks: { title: 'YKS rehberi', href: '/yks-kocu', link: 'İstanbul YKS koçluğu' },
  lgs: { title: 'LGS rehberi', href: '/lgs-kocu', link: 'İstanbul LGS koçluğu' },
  'dil-sinav-koclugu': { title: 'YDT ve dil sınavları rehberi', href: '/diger-sinavlar', link: 'Diğer sınavlarda hazırlık' },
};

// Yazı listesi: koddaki yazılar + panelden eklenenler; gizlenenler görünmez
export async function ArticleCategoryPage({ categorySlug }: { categorySlug: ArticleCategorySlug }) {
  const category = (await getResolvedCategories()).find((c) => c.slug === categorySlug);

  if (!category) return null;
  const introduction = introductions[categorySlug];

  return (
    <div className={[fraunces.variable, inter.variable, 'kd-premium kd-public-subpage min-h-screen bg-[#FBF9F4] font-[family-name:var(--font-body)]'].join(' ')}>
      <MarketingHeader />
      <main>
        <section className="mx-auto grid max-w-5xl items-center gap-8 px-5 pb-12 pt-12 md:grid-cols-2 md:gap-12 md:pt-16">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-4xl leading-tight text-[#1D2B3A] md:text-5xl">{introduction.title}</h1>
            <p className="mt-5 text-[17px] leading-relaxed text-[#6B6558]">{category.description}</p>
            <Link href={introduction.href} className="mt-5 inline-block font-semibold text-[#9C3925] underline underline-offset-4">{introduction.link}</Link>
          </div>
          <EditorialImage image={marketingImages[categorySlug]} sizes="(min-width: 1024px) 470px, (min-width: 768px) 46vw, calc(100vw - 40px)" />
        </section>

        <section className="mx-auto grid max-w-5xl gap-5 px-5 pb-14 sm:grid-cols-2">
          {category.articles.map((article) => (
            <Link
              key={article.slug}
              href={`/${category.slug}/${article.slug}`}
              className="group rounded-2xl border border-[#D9D2C2] bg-white p-6 transition hover:border-[#C1442A]/50 hover:shadow-sm"
            >
              <h2 className="font-[family-name:var(--font-display)] text-[21px] leading-snug text-[#1D2B3A] group-hover:text-[#C1442A]">{article.title}</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[#6B6558]">{article.description}</p>
            </Link>
          ))}
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
