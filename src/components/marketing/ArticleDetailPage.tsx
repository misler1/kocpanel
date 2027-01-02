import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fraunces, inter } from '@/lib/fonts';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { getCategory } from '@/lib/marketing-content';
import { getArticleContent, getResolvedCategories } from '@/lib/site/articles';
import { cleanHtml } from '@/lib/site/sanitize';
import { SITE_URL } from '@/lib/site';
import { EditorialImage } from './EditorialImage';
import { EditorialReferences } from './EditorialReferences';

const coachingLinks = {
  yks: { href: '/yks-kocu', label: 'İstanbul YKS koçluğunu incele' },
  lgs: { href: '/lgs-kocu', label: 'İstanbul LGS koçluğunu incele' },
  'dil-sinav-koclugu': { href: '/diger-sinavlar', label: 'Diğer sınavlar için çalışma rehberi' },
};

// İçerik Ayarlar > Web sitesi > Yazılar'dan (düzenlenmemişse koddaki yazı)
export async function ArticleDetailPage({ categorySlug, articleSlug }: { categorySlug: string; articleSlug: string }) {
  const article = await getArticleContent(categorySlug, articleSlug);
  const category = getCategory(categorySlug);

  if (!article || !category) notFound();

  const image = article.image ? { src: article.image, alt: article.imageAlt ?? '' } : null;
  const url = `${SITE_URL}/${category.slug}/${article.slug}`;
  const coaching = coachingLinks[category.slug];
  const visibleCategory = (await getResolvedCategories()).find((item) => item.slug === category.slug);
  const articles = visibleCategory?.articles ?? [];
  const currentIndex = articles.findIndex((item) => item.slug === article.slug);
  const related = [...articles.slice(currentIndex + 1), ...articles.slice(0, Math.max(currentIndex, 0))]
    .filter((item) => item.slug !== article.slug)
    .slice(0, 3);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article', '@id': `${url}#article`, headline: article.title,
        description: article.description, inLanguage: 'tr-TR', mainEntityOfPage: url,
        image: image ? new URL(image.src, SITE_URL).href : undefined,
        publisher: { '@type': 'Organization', name: 'KoçDefterim', url: SITE_URL },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'KoçDefterim', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: category.label, item: `${SITE_URL}/${category.slug}` },
          { '@type': 'ListItem', position: 3, name: article.title, item: url },
        ],
      },
    ],
  };

  return (
    <div className={[fraunces.variable, inter.variable, 'kd-premium kd-public-subpage min-h-screen bg-[#FBF9F4] font-[family-name:var(--font-body)]'].join(' ')}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <MarketingHeader />
      <main>
        <article className="mx-auto max-w-3xl px-5 pb-12 pt-12 md:pt-16">
          <Link href={`/${category.slug}`} className="text-[13px] font-semibold uppercase tracking-wide text-[#C1442A]">
            {category.label}
          </Link>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl leading-tight text-[#1D2B3A] md:text-5xl">
            {article.title}
          </h1>
          {article.description && <p className="mt-5 text-[17px] leading-relaxed text-[#6B6558]">{article.description}</p>}
          {image && <EditorialImage image={image} sizes="(min-width: 768px) 728px, calc(100vw - 40px)" className="mt-7" />}

          <div className="site-richtext mt-9 text-[17px] leading-relaxed text-[#4A4438]" dangerouslySetInnerHTML={{ __html: cleanHtml(article.introHtml) }} />

          <div className="mt-6 divide-y divide-[#D9D2C2]">
            {article.sections.map((section, i) => (
              <section key={i} className="py-7">
                {section.title && <h2 className="font-[family-name:var(--font-display)] text-3xl text-[#1D2B3A]">{section.title}</h2>}
                <div className="site-richtext mt-3 text-[17px] leading-relaxed text-[#4A4438]" dangerouslySetInnerHTML={{ __html: cleanHtml(section.html) }} />
              </section>
            ))}
          </div>

          <EditorialReferences sources={article.references} className="mt-4 border-t border-[#D9D2C2] pt-7" />
        </article>
        <nav aria-label="Okumaya devam et" className="mx-auto max-w-3xl px-5 pb-14">
          <div className="rounded-2xl bg-[#1D2B3A] p-6 text-white">
            <h2 className="font-[family-name:var(--font-display)] text-2xl">Okumaya devam et</h2>
            <ul className="mt-4 space-y-3">
              {related.map((item) => (
                <li key={item.slug}><Link className="underline decoration-white/50 underline-offset-4" href={`/${category.slug}/${item.slug}`}>{item.title}</Link></li>
              ))}
              <li><Link className="font-semibold underline decoration-white/70 underline-offset-4" href={coaching.href}>{coaching.label}</Link></li>
            </ul>
          </div>
        </nav>
      </main>
      <MarketingFooter />
    </div>
  );
}


