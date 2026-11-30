import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fraunces, inter } from '@/lib/fonts';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { HomeSections } from '@/components/marketing/HomeSections';
import { getCustomPage } from '@/lib/site/articles';

// Web sitesi panelinden (Ayarlar > Web sitesi > Sayfalar) eklenen sayfalar: ana sayfadaki bölümlerle kurulur.
type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getCustomPage(slug);
  if (!page) return { title: 'Sayfa bulunamadı | KoçDefterim' };
  return {
    title: page.seoTitle || `${page.title} | KoçDefterim`,
    description: page.seoDescription || undefined,
    alternates: { canonical: `/sayfa/${slug}` },
  };
}

export default async function CustomPage({ params }: PageProps) {
  const { slug } = await params;
  const page = await getCustomPage(slug);
  if (!page) notFound();
  return (
    <div className={`${fraunces.variable} ${inter.variable} min-h-screen bg-white font-[family-name:var(--font-body)]`}>
      <MarketingHeader />
      <main>
        {page.sections.length > 0
          ? <HomeSections sections={page.sections} />
          : <h1 className="mx-auto max-w-4xl px-5 py-20 font-[family-name:var(--font-display)] text-4xl text-gray-900">{page.title}</h1>}
      </main>
      <MarketingFooter />
    </div>
  );
}
