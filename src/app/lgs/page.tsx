import type { Metadata } from 'next';
import { ArticleCategoryPage } from '@/components/marketing/ArticleCategoryPage';
import { marketingImages } from '@/lib/marketing-images';

export const metadata: Metadata = {
  title: 'LGS Rehberi: Çalışma, Deneme ve Lise Tercihi | KoçDefterim',
  description: 'LGS hazırlığında çalışma düzeni, ders stratejileri, sınav kaygısı, yüzdelik dilim ve lise tercihi üzerine rehber yazılar.',
  alternates: { canonical: '/lgs' },
  openGraph: { images: [{ url: marketingImages.lgs.src, alt: marketingImages.lgs.alt }] },
};

export default function LgsPage() {
  return <ArticleCategoryPage categorySlug="lgs" />;
}
