import Image from 'next/image';
import Link from 'next/link';
import { IconArrowUpRight } from '@tabler/icons-react';
import { marketingImages } from '@/lib/marketing-images';

/** Reuse the site's existing published coaching-scene illustration. */
export function PremiumCoachPortrait({ className = '' }: { className?: string }) {
  return (
    <figure className={`kd-coach-feature kd-coach-feature--scene ${className}`}>
      <div className="kd-coach-feature-heading">
        <span className="kd-coach-feature-tag">Birebir rehberlik</span>
      </div>
      <div className="kd-coach-feature-frame">
        <Image
          src={marketingImages.home.src}
          alt="Bir koçluk görüşmesini temsil eden, öğrenci ve eğitim koçunun masa başında yer aldığı görsel"
          width={1440}
          height={960}
          loading="eager"
          sizes="(min-width: 950px) 600px, (min-width: 600px) 640px, 90vw"
          className="kd-coach-feature-photo"
        />
      </div>
      <div className="kd-coach-feature-copy">
        <span className="kd-coach-feature-name">Musa İşler</span>
        <span className="kd-coach-feature-role">Psikolojik Danışman · Eğitim Koçu</span>
      </div>
      <figcaption>
        <span>Marmara Üniversitesi · PDR</span>
        <Link href="/koclarimiz/musa-isler" aria-label="Musa İşler’in eğitimini ve deneyimini incele">Koçla tanış <IconArrowUpRight size={16} aria-hidden="true" /></Link>
      </figcaption>
    </figure>
  );
}
