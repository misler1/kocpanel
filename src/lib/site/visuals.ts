// Panelde seçilebilen simgeler, kart renkleri ve yazı tipi adları (sunucu ve tarayıcıda ortak).
import {
  IconSchool, IconBook2, IconLanguage, IconUsersGroup, IconHeartHandshake, IconCalendarCheck, IconChartLine, IconChartBar,
  IconMessageCircle, IconTarget, IconClock, IconStar, IconHeart, IconBulb, IconTrophy, IconRocket, IconCircleCheck,
  IconDeviceMobile, IconShieldCheck, IconNotebook, IconPencil, IconBrain, IconMap2, IconSparkles,
} from '@tabler/icons-react';
import type { ColorKey, FontKey, IconKey } from './defaults';

export const ICONS: Record<IconKey, { label: string; Icon: typeof IconSchool }> = {
  school: { label: 'Okul', Icon: IconSchool },
  book: { label: 'Kitap', Icon: IconBook2 },
  language: { label: 'Dil', Icon: IconLanguage },
  users: { label: 'Kişiler', Icon: IconUsersGroup },
  handshake: { label: 'Tanışma', Icon: IconHeartHandshake },
  calendar: { label: 'Takvim', Icon: IconCalendarCheck },
  'chart-line': { label: 'Gelişim grafiği', Icon: IconChartLine },
  'chart-bar': { label: 'Sütun grafik', Icon: IconChartBar },
  message: { label: 'Mesaj', Icon: IconMessageCircle },
  target: { label: 'Hedef', Icon: IconTarget },
  clock: { label: 'Saat', Icon: IconClock },
  star: { label: 'Yıldız', Icon: IconStar },
  heart: { label: 'Kalp', Icon: IconHeart },
  bulb: { label: 'Fikir', Icon: IconBulb },
  trophy: { label: 'Kupa', Icon: IconTrophy },
  rocket: { label: 'Roket', Icon: IconRocket },
  check: { label: 'Onay', Icon: IconCircleCheck },
  'device-mobile': { label: 'Telefon', Icon: IconDeviceMobile },
  shield: { label: 'Kalkan', Icon: IconShieldCheck },
  notebook: { label: 'Defter', Icon: IconNotebook },
  pencil: { label: 'Kalem', Icon: IconPencil },
  brain: { label: 'Beyin', Icon: IconBrain },
  map: { label: 'Harita', Icon: IconMap2 },
  sparkles: { label: 'Parıltı', Icon: IconSparkles },
};

export function iconOf(key: unknown) {
  return (ICONS[key as IconKey] ?? ICONS.star).Icon;
}

// Tailwind sınıfları burada tam yazılı olmalı (dosya taranarak üretiliyor)
export const COLORS: Record<ColorKey, { label: string; card: string; badge: string }> = {
  navy: { label: 'Mavi', card: 'border-navy-100 from-navy-50', badge: 'from-navy-500 to-navy-700' },
  aqua: { label: 'Turkuaz', card: 'border-aqua-100 from-aqua-50', badge: 'from-aqua-400 to-aqua-600' },
  emerald: { label: 'Yeşil', card: 'border-emerald-100 from-emerald-50', badge: 'from-emerald-500 to-teal-500' },
  amber: { label: 'Turuncu', card: 'border-amber-100 from-amber-50', badge: 'from-amber-500 to-orange-500' },
  rose: { label: 'Pembe', card: 'border-rose-100 from-rose-50', badge: 'from-rose-500 to-pink-500' },
  violet: { label: 'Mor', card: 'border-violet-100 from-violet-50', badge: 'from-violet-500 to-purple-600' },
  slate: { label: 'Gri', card: 'border-slate-200 from-slate-50', badge: 'from-slate-500 to-slate-700' },
};

export function colorOf(key: unknown) {
  return COLORS[key as ColorKey] ?? COLORS.navy;
}

export const FONT_LABELS: Record<FontKey, string> = {
  fraunces: 'Fraunces (zarif, tırnaklı)',
  playfair: 'Playfair Display (klasik, tırnaklı)',
  merriweather: 'Merriweather (okunaklı, tırnaklı)',
  lora: 'Lora (yumuşak, tırnaklı)',
  inter: 'Inter (sade, modern)',
  poppins: 'Poppins (yuvarlak, modern)',
  montserrat: 'Montserrat (geniş, modern)',
  'open-sans': 'Open Sans (nötr)',
  'nunito-sans': 'Nunito Sans (samimi)',
  roboto: 'Roboto (nötr)',
};
