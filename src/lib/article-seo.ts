import type { Metadata } from 'next';
import { getArticleContent } from './site/articles';
import type { ArticleCat } from './site/article-types';

export async function articleMetadata(category: ArticleCat, slug: string): Promise<Metadata> {
  const article = await getArticleContent(category, slug);
  if (!article) return { robots: { index: false, follow: false } };
  const url = `/${category}/${slug}`;
  return {
    title: `${article.title} | KoçDefterim`,
    description: article.description || undefined,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: article.title,
      description: article.description || undefined,
      locale: 'tr_TR',
      siteName: 'KoçDefterim',
      images: article.image ? [{ url: article.image, alt: article.imageAlt }] : undefined,
    },
    twitter: article.image ? { card: 'summary_large_image', images: [article.image] } : undefined,
  };
}
