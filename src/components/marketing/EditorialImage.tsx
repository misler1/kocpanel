import Image from 'next/image';
import type { MarketingImage } from '@/lib/marketing-images';

export function EditorialImage({ image, sizes, className }: {
  image: MarketingImage;
  sizes: string;
  className?: string;
}) {
  return (
    <div className={`kd-editorial-image relative aspect-[3/2] overflow-hidden rounded-3xl bg-[#EEE9DF] ${className ?? ''}`}>
      <Image src={image.src} alt={image.alt} fill sizes={sizes} unoptimized={/^https:/i.test(image.src)} className="object-cover" />
    </div>
  );
}
