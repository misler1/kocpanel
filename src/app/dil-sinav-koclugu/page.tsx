import type { Metadata } from 'next';
import { ArticleCategoryPage } from '@/components/marketing/ArticleCategoryPage';
import { marketingImages } from '@/lib/marketing-images';

export const metadata: Metadata = {
  title: 'YDT ve Dil Sınavları Rehberi | KoçDefterim',
  description: 'YDT hazırlığında kelime, reading, soru çözümü, net artışı ve dil puanıyla tercih edilebilecek bölümler üzerine rehber yazılar.',
  alternates: { canonical: '/dil-sinav-koclugu' },
  openGraph: { images: [{ url: marketingImages['dil-sinav-koclugu'].src, alt: marketingImages['dil-sinav-koclugu'].alt }] },
};

export default function DilSinavKocluguPage() {
  return <ArticleCategoryPage categorySlug="dil-sinav-koclugu" />;
}
