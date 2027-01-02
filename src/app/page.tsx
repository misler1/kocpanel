import type { Metadata } from 'next';
import { publicViewport } from '@/lib/site/public-viewport';

export const viewport = publicViewport;
import { SITE_URL } from '@/lib/site';
import { fraunces, inter } from '@/lib/fonts';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { HomeSections } from '@/components/marketing/HomeSections';
import { getSiteContent } from '@/lib/site/content';
import { marketingImages } from '@/lib/marketing-images';
import { safeImage } from '@/lib/site/safe';

// Başlık ve açıklama Ayarlar > Web sitesi > Ana sayfa'dan (arama motoru)
export async function generateMetadata(): Promise<Metadata> {
  const home = await getSiteContent('home');
  const hero = Array.isArray(home.sections)
    ? home.sections.find((section) => section?.type === 'hero' && !section.hidden)
    : undefined;
  const selectedImage = hero?.type === 'hero' ? safeImage(hero.image) : '';
  return {
    title: home.seoTitle,
    description: home.seoDescription,
    alternates: { canonical: '/' },
    openGraph: {
      url: '/',
      title: home.seoTitle,
      description: home.seoDescription,
      images: [selectedImage ? { url: selectedImage } : { url: marketingImages.home.src, alt: marketingImages.home.alt }],
    },
  };
}

// Google'a marka adını (bitişik ve ayrı yazımıyla) ve sitenin kime ait olduğunu bildirir
const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Koç Defterim',
      alternateName: ['KoçDefterim', 'Koc Defterim', 'kocdefterim'],
      url: SITE_URL,
      logo: `${SITE_URL}/brand/kocdefterim-logo.png`,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'Koç Defterim',
      alternateName: ['KoçDefterim', 'Koc Defterim'],
      url: SITE_URL,
      inLanguage: 'tr-TR',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  ],
};

// Giriş yapmış kullanıcı da tanıtım sitesini görebilir; panele üst menüdeki "Panelim" ile döner.
export default async function Home() {
  const home = await getSiteContent('home');

  return (
    <div className={`${fraunces.variable} ${inter.variable} kd-premium kd-home min-h-screen bg-white font-[family-name:var(--font-body)]`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <MarketingHeader />

      <main><HomeSections sections={home.sections} heroFallback={marketingImages.home} /></main>

      <MarketingFooter />
    </div>
  );
}
