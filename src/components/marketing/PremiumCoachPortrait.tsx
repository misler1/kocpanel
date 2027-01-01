import Image from 'next/image';
import Link from 'next/link';
import { IconArrowUpRight } from '@tabler/icons-react';
import { marketingImages } from '@/lib/marketing-images';

/** Existing profile photo, presented as a compact editorial introduction. */
export function PremiumCoachPortrait({ className = '' }: { className?: string }) {
  return (
    <figure className={`kd-coach-feature kd-coach-feature--editorial ${className}`}>
      <div className="kd-editorial-portrait">
        <Image src={marketingImages.home.src} alt={marketingImages.home.alt}
          width={300} height={300} loading="eager" unoptimized
          className="kd-editorial-portrait-image" />
      </div>
      <div className="kd-coach-editorial-copy">
        <span className="kd-coach-feature-tag">Birebir rehberlik</span>
        <p className="kd-coach-editorial-statement">Her öğrencinin yolu farklı.</p>
        <figcaption>
          <span className="kd-coach-editorial-name">Musa İşler</span>
          <span className="kd-coach-editorial-role">Psikolojik Danışman · Eğitim Koçu</span>
          <Link href="/koclarimiz/musa-isler" aria-label="Musa İşler’i yakından tanıyın">Koçunuzla tanışın <IconArrowUpRight size={16} aria-hidden="true" /></Link>
        </figcaption>
      </div>
    </figure>
  );
}
