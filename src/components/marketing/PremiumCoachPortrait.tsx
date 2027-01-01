import Image from 'next/image';
import Link from 'next/link';
import { IconArrowUpRight } from '@tabler/icons-react';

/** The existing, published coach portrait. Avoid invented client imagery or testimonials. */
export function PremiumCoachPortrait({ className = '' }: { className?: string }) {
  return (
    <figure className={`kd-coach-feature ${className}`}>
      <div className="kd-coach-feature-copy">
        <span className="kd-coach-feature-tag">Birebir rehberlik</span>
        <span className="kd-coach-feature-name">Musa<br />İşler</span>
        <span className="kd-coach-feature-role">Psikolojik Danışman<br />Eğitim Koçu</span>
      </div>
      <div className="kd-coach-feature-frame">
        <Image src="/images/musa-isler-portre.webp" alt="Psikolojik Danışman Musa İşler" width={320} height={400} loading="eager" sizes="(min-width: 768px) 300px, 48vw" className="kd-coach-feature-photo" />
      </div>
      <figcaption>
        <span>Marmara Üniversitesi · PDR</span>
        <Link href="/koclarimiz/musa-isler" aria-label="Musa İşler’in eğitimini ve deneyimini incele">Koçla tanış <IconArrowUpRight size={16} aria-hidden="true" /></Link>
      </figcaption>
    </figure>
  );
}
