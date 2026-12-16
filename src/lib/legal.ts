// Yasal metinlerin (KVKK aydınlatma, açık rıza, gizlilik/çerez, kullanım koşulları) ortak bilgileri.
// Metin değişince LEGAL_VERSION güncellenir: kayıt olurken kabul edilen sürüm kullanıcı hesabına yazılır.

export const LEGAL_VERSION = '2026-12-16';
export const LEGAL_UPDATED = '16 Aralık 2026';

export const COMPANY = {
  brand: 'Koç Defterim',
  title: 'Psikolojik Danışman Musa İşler',
  serviceArea: 'Üsküdar ve Ümraniye, İstanbul',
  email: 'bilgi@kocdefterim.com.tr',
  secondaryEmail: 'musaisler1@gmail.com',
  site: 'www.kocdefterim.com.tr',
};

export const LEGAL_PAGES = [
  { href: '/kvkk', label: 'KVKK Aydınlatma Metni' },
  { href: '/acik-riza', label: 'Açık Rıza Metni' },
  { href: '/gizlilik', label: 'Gizlilik ve Çerez Politikası' },
  { href: '/kullanim-kosullari', label: 'Kullanım Koşulları' },
] as const;

/** Doğum tarihinden (YYYY-AA-GG) 18 yaşından küçük mü */
export function isMinor(birthDate: string, now = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
  if (!m) return false;
  const eighteen = new Date(Number(m[1]) + 18, Number(m[2]) - 1, Number(m[3]));
  return eighteen > now;
}
