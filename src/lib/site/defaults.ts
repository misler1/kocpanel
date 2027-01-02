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

// Shared coaching sequence: the online YKS page uses the same four headings.
export const COACHING_STEPS: CardItem[] = [
  { icon: 'handshake', title: 'Birebir görüşmeler', text: 'Tanışma, hedef belirleme ve öğrencinin mevcut durumunu değerlendirme.' },
  { icon: 'calendar', title: 'Kişiye özel çalışma planı', text: 'Öğrencinin seviyesine ve hedeflerine uygun haftalık program.' },
  { icon: 'chart-line', title: 'Deneme analizi', text: 'Netler, yanlışlar ve boşlar üzerinden çalışma öncelikleri belirlenir.' },
  { icon: 'check', title: 'Konu takibi', text: 'Günlük çalışmalar, tamamlanan konular ve eksikler izlenir; plan güncellenir.' },
];
export const COACHING_STEPS_SUBTITLE = 'Dört temel adım, öğrencinin ihtiyaçlarına göre şekillenir.';

// Replace only the original, unedited three-step starter content. Keep custom CMS sections.
export function normalizeCoachingSteps(section: Extract<HomeSection, { type: 'steps' }>) {
  const legacy = [
    { icon: 'handshake', title: 'Tanışma ve hedef belirleme', text: 'Öğrencinin seviyesi ve hedefleri birlikte değerlendirilir.' },
    { icon: 'calendar', title: 'Haftalık çalışma ve takip', text: 'Günlük çalışmalar kaydedilir, hedefler izlenir.' },
    { icon: 'chart-line', title: 'Deneme analizi ve yönlendirme', text: 'Sonuçlar ders ders incelenir, sonraki adım netleşir.' },
  ];
  const match = section.id === 'steps' && section.subtitle === 'Üç adımda, her hafta ölçülebilir bir ilerleme.'
    && Array.isArray(section.items) && section.items.length === legacy.length
    && legacy.every((item, i) => section.items[i]?.title === item.title
      && section.items[i]?.text === item.text && section.items[i]?.icon === item.icon);
  return match ? { ...section, subtitle: COACHING_STEPS_SUBTITLE, items: COACHING_STEPS } : section;
}

export const DEFAULT_HOME: HomeContent = {
  seoTitle: 'KoçDefterim | YKS ve LGS Koçluğu, Öğrenci Takibi',
  seoDescription: 'YKS ve LGS için birebir koçluk ve dijital çalışma defteri. İstanbul Ümraniye’de yüz yüze ve online görüşme, deneme analizi ve veli takibi.',
  sections: [
    {
      id: 'hero', type: 'hero', hidden: false,
      badge: 'YKS · LGS · YDT öğrenci koçluğu',
      title: 'Sınav yolculuğunda',
      highlight: 'birebir rehberlik.',
      text: 'Psikolojik Danışman Musa İşler ile YKS ve LGS koçluğu: kişiye özel çalışma planı, deneme analizi ve gelişim takibi. Ümraniye’de yüz yüze veya Türkiye genelinde online.',
      buttons: [
        { label: 'Koçluk görüşmesi iste', href: '/gorusme-talebi', style: 'primary' },
        { label: 'Öğrenci Girişi', href: '/giris/ogrenci', style: 'secondary' },
      ],
      appLinkLabel: 'Uygulama kurulum rehberi',
      appLinkHref: '/uygulama',
      image: '',
    },
    {
      id: 'slider', type: 'slider', hidden: false, label: 'KoçDefterim hizmet başlıkları', speed: 34,
      items: [
        { icon: 'school', title: 'YKS koçluğu', text: 'TYT ve AYT’yi aynı haftaya sığdıran bir plan, deneme sonrası birlikte alınan kararlar.', color: 'navy', image: '', href: '/yks-kocu' },
        { icon: 'book', title: 'LGS koçluğu', text: 'Okul düzenine uyan çalışma planı, denemeler ve veli görüşmeleri.', color: 'aqua', image: '', href: '/lgs-kocu' },
        { icon: 'language', title: 'Dil sınavları rehberi', text: 'Kelime tekrarından süreli paragraf çözümüne, YDT için çalışma önerileri.', color: 'emerald', image: '', href: '/dil-sinav-koclugu' },
        { icon: 'users', title: 'Veli bilgilendirme', text: 'Öğrencinin çalışma temposu ve gelişimi veliler için daha anlaşılır hale gelir.', color: 'amber', image: '', href: '' },
      ],
    },
    {
      id: 'steps', type: 'steps', hidden: false,
      title: 'Nasıl çalışıyoruz',
      subtitle: COACHING_STEPS_SUBTITLE,
      items: COACHING_STEPS,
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
      title: 'İlk görüşmede öğrencinin haftasını konuşalım', text: 'Ümraniye’de yüz yüze ya da online görüşme için öğrenci görüşme formunu doldurabilirsiniz.',
      buttons: [
        { label: 'Koçluk görüşmesi iste', href: '/gorusme-talebi', style: 'primary' },
        { label: 'Koçla tanışın', href: '/koclarimiz/musa-isler', style: 'secondary' },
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
