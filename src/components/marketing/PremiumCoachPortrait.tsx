import Image from 'next/image';
import Link from 'next/link';
import { IconArrowUpRight } from '@tabler/icons-react';
import { marketingImages } from '@/lib/marketing-images';

/** Coach's existing profile portrait and biography; no staged session imagery. */
export function PremiumCoachPortrait({ className = '' }: { className?: string }) {
  return (
    <figure className={`kd-coach-feature kd-coach-feature--profile ${className}`}>
      <div className="kd-coach-feature-heading">
        <span className="kd-coach-feature-tag">Koçunuzla tanışın</span>
      </div>
      <div className="kd-coach-profile-main">
        <div className="kd-coach-feature-frame">
          <Image
            src={marketingImages.home.src}
            alt={marketingImages.home.alt}
            width={300}
            height={300}
            loading="eager"
            unoptimized
            className="kd-coach-feature-photo"
          />
        </div>
        <div className="kd-coach-feature-copy">
          <span className="kd-coach-feature-name">Musa İşler</span>
          <span className="kd-coach-feature-role">Psikolojik Danışman<br />Eğitim Koçu</span>
          <p className="kd-coach-profile-intro">Akademik planlama ve bireysel öğrenci takibi.</p>
        </div>
      </div>
      <div className="kd-coach-profile-credentials">
        <div>
          <span className="kd-coach-profile-label">Lisans · 2014</span>
          <strong>Marmara Üniversitesi</strong>
          <p>Psikolojik Danışmanlık ve Rehberlik</p>
        </div>
        <div>
          <span className="kd-coach-profile-label">Mesleki eğitim</span>
          <strong>Sınav ve akademik koçluk</strong>
          <p>Okul psikolojik danışmanlığı deneyimi</p>
        </div>
      </div>
      <figcaption>
        <span>YKS · LGS · Akademik takip</span>
        <Link href="/koclarimiz/musa-isler" aria-label="Musa İşler’in eğitimini ve deneyimini incele">Eğitim ve deneyim <IconArrowUpRight size={16} aria-hidden="true" /></Link>
      </figcaption>
    </figure>
  );
}
