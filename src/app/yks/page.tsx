import type { Metadata } from 'next';
import { ArticleCategoryPage } from '@/components/marketing/ArticleCategoryPage';
import { marketingImages } from '@/lib/marketing-images';

export const metadata: Metadata = {
  title: 'YKS Rehberi: TYT, AYT ve Tercihler | KoçDefterim',
  description: 'YKS hazırlığında TYT-AYT dengesi, net artışı, zaman yönetimi, üniversite ve bölüm tercihleri üzerine rehber yazılar.',
  alternates: { canonical: '/yks' },
  openGraph: { images: [{ url: marketingImages.yks.src, alt: marketingImages.yks.alt }] },
};

export default function YksPage() {
  return <ArticleCategoryPage categorySlug="yks" />;
}
