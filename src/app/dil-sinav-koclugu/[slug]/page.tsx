import type { Metadata } from 'next';
import { ArticleDetailPage } from '@/components/marketing/ArticleDetailPage';
import { ARTICLE_CATEGORIES } from '@/lib/marketing-content';
import { articleMetadata } from '@/lib/article-seo';

const CATEGORY = 'dil-sinav-koclugu';

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ARTICLE_CATEGORIES.find((category) => category.slug === CATEGORY)?.articles.map((article) => ({ slug: article.slug })) ?? [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return articleMetadata(CATEGORY, slug);
}

export default async function DilArticlePage({ params }: PageProps) {
  const { slug } = await params;
  return <ArticleDetailPage categorySlug={CATEGORY} articleSlug={slug} />;
}
