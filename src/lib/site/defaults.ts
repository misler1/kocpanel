// Web sitesi içeriğinin yapısı ve koddaki varsayılanları.
// Panelden (Ayarlar > Web sitesi) kaydedilen içerik veritabanında (site_content) saklanır ve bunların yerine geçer;
// hiç kaydedilmemiş alan için buradaki değer kullanılır. Yeni alan eklerken varsayılanını da buraya yazın.

export type LinkItem = { label: string; href: string };
export type ButtonItem = LinkItem & { style: 'primary' | 'secondary' };

/** Alt menünün kaynağı: elle yazılan bağlantılar ya da sitedeki bir listeden kendiliğinden */
export type AutoMenu = '' | 'landing' | 'yks' | 'lgs' | 'dil-sinav-koclugu' | 'legal';

export type FontKey = 'fraunces' | 'playfair' | 'merriweather' | 'lora' | 'inter' | 'poppins' | 'montserrat' | 'open-sans' | 'nunito-sans' | 'roboto';

export type ThemeContent = {
  logoUrl: string;
  logoAlt: string;
  primary: string;   // ana renk (koyu mavi): düğmeler, başlık vurguları
  accent: string;    // ikinci renk (turkuaz): geçişler, rozetler
  displayFont: FontKey; // başlık yazı tipi
  bodyFont: FontKey;    // metin yazı tipi
};

export type NavItem = { label: string; href: string; auto: AutoMenu; children: LinkItem[] };

export type HeaderContent = {
  items: NavItem[];          // ana menü (alt menülü olabilir)
  secondary: LinkItem[];     // çizginin sağındaki kurumsal bağlantılar
  appButtonShow: boolean;
  appButtonLabel: string;
  appButtonHref: string;
  loginLabel: string;
  coachLoginLabel: string;
  studentLoginLabel: string;
  panelLabel: string;
};

export type FooterColumn = { title: string; auto: AutoMenu; links: LinkItem[] };
export type FooterContent = {
  brand: string;
  tagline: string;
  columns: FooterColumn[];
  copyright: string; // {yil} yazılan yere yıl gelir
};

export type IconKey =
  | 'school' | 'book' | 'language' | 'users' | 'handshake' | 'calendar' | 'chart-line' | 'chart-bar' | 'message'
  | 'target' | 'clock' | 'star' | 'heart' | 'bulb' | 'trophy' | 'rocket' | 'check' | 'device-mobile' | 'shield'
  | 'notebook' | 'pencil' | 'brain' | 'map' | 'sparkles';

export type ColorKey = 'navy' | 'aqua' | 'emerald' | 'amber' | 'rose' | 'violet' | 'slate';

export type CardItem = { icon: IconKey; title: string; text: string };
export type SlideItem = CardItem & { color: ColorKey; image: string; href: string };

export type HomeSection =
  | { id: string; type: 'hero'; hidden: boolean; badge: string; title: string; highlight: string; text: string; buttons: ButtonItem[]; appLinkLabel: string; appLinkHref: string; image: string }
  | { id: string; type: 'slider'; hidden: boolean; label: string; speed: number; items: SlideItem[] }
  | { id: string; type: 'steps'; hidden: boolean; title: string; subtitle: string; items: CardItem[] }
  | { id: string; type: 'cards'; hidden: boolean; title: string; linkLabel: string; linkHref: string; items: CardItem[] }
  | { id: string; type: 'text'; hidden: boolean; title: string; html: string; linkLabel: string; linkHref: string; background: 'white' | 'gray' }
  | { id: string; type: 'imageText'; hidden: boolean; title: string; html: string; image: string; imageSide: 'left' | 'right'; buttons: ButtonItem[] }
  | { id: string; type: 'cta'; hidden: boolean; title: string; text: string; buttons: ButtonItem[] };

export type HomeSectionType = HomeSection['type'];

export type HomeContent = {
  seoTitle: string;
  seoDescription: string;
  sections: HomeSection[];
};

export const DEFAULT_THEME: ThemeContent = {
  logoUrl: '/brand/kocdefterim-logo.png',
  logoAlt: 'KoçDefterim',
  primary: '#17427C',
  accent: '#00A3A6',
  displayFont: 'fraunces',
  bodyFont: 'inter',
};

export const DEFAULT_HEADER: HeaderContent = {
  items: [
    { label: 'Koç Defterim', href: '/koc-defterim', auto: 'landing', children: [] },
    { label: 'YKS', href: '/yks', auto: 'yks', children: [] },
    { label: 'LGS', href: '/lgs', auto: 'lgs', children: [] },
    { label: 'Dil Sınavları', href: '/dil-sinav-koclugu', auto: 'dil-sinav-koclugu', children: [] },
    { label: 'Diğer Sınavlar', href: '/diger-sinavlar', auto: '', children: [] },
  ],
  secondary: [
    { label: 'Hakkımızda', href: '/hakkimizda' },
    { label: 'Koçlarımız', href: '/koclarimiz' },
    { label: 'Hizmetlerimiz', href: '/hizmetlerimiz' },
  ],
  appButtonShow: true,
  appButtonLabel: 'Uygulamayı İndir',
  appButtonHref: '/uygulama',
  loginLabel: 'Giriş',
  coachLoginLabel: 'Koç Girişi',
  studentLoginLabel: 'Öğrenci Girişi',
  panelLabel: 'Panelim',
};

export const DEFAULT_FOOTER: FooterContent = {
  brand: 'KoçDefterim',
  tagline: 'YKS ve LGS hazırlık sürecinde her öğrenciye özel takip ve rehberlik.',
  columns: [
    { title: 'Kurumsal', auto: '', links: [
      { label: 'Hakkımızda', href: '/hakkimizda' },
      { label: 'Koçlarımız', href: '/koclarimiz' },
      { label: 'Hizmetlerimiz', href: '/hizmetlerimiz' },
    ] },
    { title: 'Koç Defterim', auto: 'landing', links: [] },
    { title: 'Giriş', auto: '', links: [
      { label: 'Koç Girişi', href: '/giris' },
      { label: 'Öğrenci Girişi', href: '/giris/ogrenci' },
      { label: 'Uygulamayı Yükle', href: '/uygulama' },
    ] },
    { title: 'Yasal', auto: 'legal', links: [] },
  ],
  copyright: '© {yil} KoçDefterim. Tüm hakları saklıdır.',
};

export const DEFAULT_HOME: HomeContent = {
  seoTitle: 'Koç Defterim | YKS ve LGS Öğrenci Koçluğu, Deneme Analizi ve Takip',
  seoDescription: 'Koç Defterim (KoçDefterim); YKS ve LGS öğrencileri için birebir eğitim koçluğu, haftalık çalışma programı, deneme analizi, konu takibi ve veli bilgilendirmesi sunar.',
  sections: [
    {
      id: 'hero', type: 'hero', hidden: false,
      badge: 'YKS · LGS · YDT öğrenci koçluğu',
      title: 'Öğrencinizin çalışma defteri,',
      highlight: 'artık dijital.',
      text: 'KoçDefterim; günlük çalışmaları, deneme sonuçlarını ve hedefleri tek yerde toplar. Koçlarımız her öğrenciyi yakından takip eder, siz de sürecin her adımını görürsünüz.',
      buttons: [
        { label: 'Koç Girişi', href: '/giris', style: 'primary' },
        { label: 'Öğrenci Girişi', href: '/giris/ogrenci', style: 'secondary' },
      ],
      appLinkLabel: '📲 Uygulamayı telefonuna ücretsiz indir →',
      appLinkHref: '/uygulama',
      image: '',
    },
    {
      id: 'slider', type: 'slider', hidden: false, label: 'KoçDefterim hizmet başlıkları', speed: 34,
      items: [
        { icon: 'school', title: 'YKS koçluğu', text: 'TYT ve AYT sürecinde deneme analizi, haftalık plan ve net takibi birlikte ilerler.', color: 'navy', image: '', href: '' },
        { icon: 'book', title: 'LGS takip sistemi', text: 'Sınıf düzeyi, ders eksikleri ve deneme sonuçları sade bir akışla izlenir.', color: 'aqua', image: '', href: '' },
        { icon: 'language', title: 'Dil sınav koçluğu', text: 'YDT hazırlığında kelime, reading ve soru çözüm ritmi düzenli takip edilir.', color: 'emerald', image: '', href: '' },
        { icon: 'users', title: 'Veli bilgilendirme', text: 'Öğrencinin çalışma temposu ve gelişimi veliler için daha anlaşılır hale gelir.', color: 'amber', image: '', href: '' },
      ],
    },
    {
      id: 'steps', type: 'steps', hidden: false,
      title: 'Nasıl çalışıyoruz',
      subtitle: 'Üç adımda, her hafta ölçülebilir bir ilerleme.',
      items: [
        { icon: 'handshake', title: 'Tanışma ve hedef belirleme', text: 'Öğrencinin seviyesi ve hedefleri birlikte değerlendirilir.' },
        { icon: 'calendar', title: 'Haftalık çalışma ve takip', text: 'Günlük çalışmalar kaydedilir, hedefler izlenir.' },
        { icon: 'chart-line', title: 'Deneme analizi ve yönlendirme', text: 'Sonuçlar ders ders incelenir, sonraki adım netleşir.' },
      ],
    },
    {
      id: 'services', type: 'cards', hidden: false,
      title: 'Hizmetlerimiz', linkLabel: 'Tümünü gör', linkHref: '/hizmetlerimiz',
      items: [
        { icon: 'message', title: 'Günlük Çalışma Takibi', text: 'Günlük çalışmaların kaydı ve analizi.' },
        { icon: 'chart-bar', title: 'Deneme Sonuç Analizi', text: 'TYT, AYT, LGS sonuçları ders ders takip edilir.' },
        { icon: 'target', title: 'Haftalık Hedef Planlama', text: 'Net hedefler, görsel ilerleme takibi.' },
      ],
    },
    {
      id: 'about', type: 'text', hidden: false, background: 'gray',
      title: 'Hakkımızda',
      html: '<p>KoçDefterim, öğrencilerin YKS ve LGS hazırlık sürecini düzenli, ölçülebilir ve şeffaf hale getirmek için kuruldu. Her öğrencinin kendine ait bir koçu, kendine özel bir takip sistemi var.</p>',
      linkLabel: 'Devamını okuyun', linkHref: '/hakkimizda',
    },
    {
      id: 'cta', type: 'cta', hidden: false,
      title: 'Sürece bugün başlayın.', text: '',
      buttons: [
        { label: 'Koç Girişi', href: '/giris', style: 'primary' },
        { label: 'Öğrenci Girişi', href: '/giris/ogrenci', style: 'secondary' },
      ],
    },
  ],
};

export const SITE_DEFAULTS = {
  theme: DEFAULT_THEME,
  header: DEFAULT_HEADER,
  footer: DEFAULT_FOOTER,
  home: DEFAULT_HOME,
};
export type SiteKey = keyof typeof SITE_DEFAULTS;
export type SiteContentMap = { [K in SiteKey]: (typeof SITE_DEFAULTS)[K] };
export const SITE_KEYS = Object.keys(SITE_DEFAULTS) as SiteKey[];

/** Yeni bölüm eklerken başlangıç değerleri */
export function newHomeSection(type: HomeSectionType): HomeSection {
  const id = `${type}-${Math.random().toString(36).slice(2, 8)}`;
  switch (type) {
    case 'hero': return { ...(DEFAULT_HOME.sections[0] as Extract<HomeSection, { type: 'hero' }>), id };
    case 'slider': return { id, type, hidden: false, label: 'Kayan kartlar', speed: 34, items: [{ icon: 'star', title: 'Başlık', text: 'Kısa açıklama', color: 'navy', image: '', href: '' }] };
    case 'steps': return { id, type, hidden: false, title: 'Başlık', subtitle: '', items: [{ icon: 'check', title: 'Adım', text: 'Açıklama' }] };
    case 'cards': return { id, type, hidden: false, title: 'Başlık', linkLabel: '', linkHref: '', items: [{ icon: 'star', title: 'Kart', text: 'Açıklama' }] };
    case 'text': return { id, type, hidden: false, title: 'Başlık', html: '<p>Metninizi buraya yazın.</p>', linkLabel: '', linkHref: '', background: 'white' };
    case 'imageText': return { id, type, hidden: false, title: 'Başlık', html: '<p>Metninizi buraya yazın.</p>', image: '', imageSide: 'right', buttons: [] };
    case 'cta': return { id, type, hidden: false, title: 'Başlık', text: '', buttons: [{ label: 'Hemen başla', href: '/kayit', style: 'primary' }] };
  }
}
