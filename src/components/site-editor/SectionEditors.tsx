'use client';

import { useState } from 'react';
import { IconEye, IconEyeOff, IconPlus } from '@tabler/icons-react';
import {
  TextInput, NumberInput, SelectInput, Toggle, ColorInput, ImageInput, ListEditor, LinksEditor, ButtonsEditor, inputCls,
} from './fields';
import { RichTextEditor } from './RichTextEditor';
import {
  newHomeSection, type AutoMenu, type CardItem, type ColorKey, type FontKey, type FooterContent, type HeaderContent,
  type HomeContent, type HomeSection, type HomeSectionType, type IconKey, type NavItem, type SlideItem, type ThemeContent,
} from '@/lib/site/defaults';
import { AUTO_MENU_LABELS } from '@/lib/site/menu-labels';
import { COLORS, FONT_LABELS, ICONS } from '@/lib/site/visuals';

const ICON_OPTIONS = (Object.keys(ICONS) as IconKey[]).map((k) => ({ value: k, label: ICONS[k].label }));
const COLOR_OPTIONS = (Object.keys(COLORS) as ColorKey[]).map((k) => ({ value: k, label: COLORS[k].label }));
const FONT_OPTIONS = (Object.keys(FONT_LABELS) as FontKey[]).map((k) => ({ value: k, label: FONT_LABELS[k] }));
const AUTO_OPTIONS = (Object.keys(AUTO_MENU_LABELS) as AutoMenu[]).map((k) => ({ value: k, label: AUTO_MENU_LABELS[k] }));

function Box({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5">
      <h3 className="text-[15px] font-semibold text-gray-900">{title}</h3>
      {desc && <p className="mt-0.5 text-[12.5px] text-gray-500">{desc}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

// ---------- Tema ----------
export function ThemeEditor({ value, onChange }: { value: ThemeContent; onChange: (v: ThemeContent) => void }) {
  const set = (p: Partial<ThemeContent>) => onChange({ ...value, ...p });
  return (
    <div className="space-y-4">
      <Box title="Logo" desc="Üst menüde görünür. Yatay, arka planı şeffaf (PNG) bir logo en iyi sonucu verir.">
        <ImageInput label="Logo görseli" value={value.logoUrl} onChange={(v) => set({ logoUrl: v || '/brand/kocdefterim-logo.png' })} />
        <TextInput label="Logo açıklaması" hint="Görme engelliler ve arama motorları için" value={value.logoAlt} onChange={(v) => set({ logoAlt: v })} />
      </Box>
      <Box title="Renkler" desc="Bütün tanıtım sayfalarındaki düğmeler, başlık vurguları ve renk geçişleri bu iki renkten türetilir.">
        <div className="grid gap-4 sm:grid-cols-2">
          <ColorInput label="Ana renk" hint="Varsayılan: #17427C (koyu mavi)" value={value.primary} onChange={(v) => set({ primary: v })} />
          <ColorInput label="İkinci renk" hint="Varsayılan: #00A3A6 (turkuaz)" value={value.accent} onChange={(v) => set({ accent: v })} />
        </div>
      </Box>
      <Box title="Yazı tipleri">
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectInput label="Başlık yazı tipi" value={value.displayFont} onChange={(v) => set({ displayFont: v })} options={FONT_OPTIONS} />
          <SelectInput label="Metin yazı tipi" value={value.bodyFont} onChange={(v) => set({ bodyFont: v })} options={FONT_OPTIONS} />
        </div>
      </Box>
    </div>
  );
}

// ---------- Üst menü ----------
export function HeaderEditor({ value, onChange }: { value: HeaderContent; onChange: (v: HeaderContent) => void }) {
  const set = (p: Partial<HeaderContent>) => onChange({ ...value, ...p });
  return (
    <div className="space-y-4">
      <Box title="Ana menü" desc="Soldan sağa sırayla görünür. Alt menü, ya elle yazdığınız bağlantılardan ya da sitedeki bir listeden kendiliğinden oluşur.">
        <ListEditor<NavItem> items={value.items} onChange={(items) => set({ items })} addLabel="Menü öğesi ekle" max={10}
          newItem={() => ({ label: 'Yeni öğe', href: '/', auto: '', children: [] })}
          itemTitle={(it) => `${it.label}${it.auto ? ' · ' + AUTO_MENU_LABELS[it.auto].replace(' (kendiliğinden)', '') : it.children?.length ? ` · ${it.children.length} alt bağlantı` : ''}`}
          render={(it, up) => (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <TextInput label="Yazı" value={it.label} onChange={(v) => up({ label: v })} />
                <TextInput label="Adres" value={it.href} onChange={(v) => up({ href: v })} />
              </div>
              <SelectInput label="Alt menü" value={it.auto ?? ''} onChange={(v) => up({ auto: v })} options={AUTO_OPTIONS} />
              {!it.auto && <LinksEditor label="Alt menü bağlantıları (boş bırakılırsa alt menü olmaz)" items={it.children ?? []} onChange={(children) => up({ children })} />}
            </>
          )} />
      </Box>
      <Box title="Kurumsal bağlantılar" desc="Ana menünün sağında, ince bir çizgiden sonra görünür.">
        <LinksEditor items={value.secondary} onChange={(secondary) => set({ secondary })} />
      </Box>
      <Box title="Sağdaki düğmeler">
        <Toggle label="Uygulama indirme düğmesini göster" value={value.appButtonShow} onChange={(v) => set({ appButtonShow: v })} />
        {value.appButtonShow && (
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput label="Düğme yazısı" value={value.appButtonLabel} onChange={(v) => set({ appButtonLabel: v })} />
            <TextInput label="Düğme adresi" value={value.appButtonHref} onChange={(v) => set({ appButtonHref: v })} />
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <TextInput label="Giriş düğmesi" value={value.loginLabel} onChange={(v) => set({ loginLabel: v })} />
          <TextInput label="Giriş yapmışken" value={value.panelLabel} onChange={(v) => set({ panelLabel: v })} />
          <TextInput label="Koç girişi yazısı" value={value.coachLoginLabel} onChange={(v) => set({ coachLoginLabel: v })} />
          <TextInput label="Öğrenci girişi yazısı" value={value.studentLoginLabel} onChange={(v) => set({ studentLoginLabel: v })} />
        </div>
      </Box>
    </div>
  );
}

// ---------- Alt bilgi ----------
export function FooterEditor({ value, onChange }: { value: FooterContent; onChange: (v: FooterContent) => void }) {
  const set = (p: Partial<FooterContent>) => onChange({ ...value, ...p });
  return (
    <div className="space-y-4">
      <Box title="Marka">
        <TextInput label="Ad" value={value.brand} onChange={(v) => set({ brand: v })} />
        <TextInput label="Kısa tanıtım" multiline value={value.tagline} onChange={(v) => set({ tagline: v })} />
        <TextInput label="Telif satırı" hint="{yil} yazdığınız yere bu yıl gelir" value={value.copyright} onChange={(v) => set({ copyright: v })} />
      </Box>
      <Box title="Sütunlar">
        <ListEditor items={value.columns} onChange={(columns) => set({ columns })} addLabel="Sütun ekle" max={6}
          newItem={() => ({ title: 'Yeni sütun', auto: '' as AutoMenu, links: [] })}
          itemTitle={(c) => c.title}
          render={(c, up) => (
            <>
              <TextInput label="Başlık" value={c.title} onChange={(v) => up({ title: v })} />
              <SelectInput label="Bağlantılar" value={c.auto ?? ''} onChange={(v) => up({ auto: v })} options={AUTO_OPTIONS} />
              {!c.auto && <LinksEditor items={c.links ?? []} onChange={(links) => up({ links })} />}
            </>
          )} />
      </Box>
    </div>
  );
}

// ---------- Ana sayfa ----------
const SECTION_TYPES: { value: HomeSectionType; label: string; desc: string }[] = [
  { value: 'hero', label: 'Giriş alanı', desc: 'Büyük başlık, açıklama, düğmeler ve görsel' },
  { value: 'slider', label: 'Kayan kartlar', desc: 'Yatay olarak kendiliğinden kayan kartlar' },
  { value: 'steps', label: 'Adımlar', desc: 'Numaralı adımlar (renkli zemin üzerinde)' },
  { value: 'cards', label: 'Kartlar', desc: 'Simgeli kısa kartlar ve "tümünü gör" bağlantısı' },
  { value: 'text', label: 'Metin', desc: 'Başlık ve biçimlendirilebilir metin' },
  { value: 'imageText', label: 'Görsel + metin', desc: 'Bir yanda görsel, bir yanda metin ve düğmeler' },
  { value: 'cta', label: 'Çağrı kutusu', desc: 'Renkli kutu içinde başlık ve düğmeler' },
];
const typeLabel = (t: string) => SECTION_TYPES.find((x) => x.value === t)?.label ?? t;

function CardsList({ items, onChange, label = 'Kartlar' }: { items: CardItem[]; onChange: (v: CardItem[]) => void; label?: string }) {
  return (
    <ListEditor<CardItem> label={label} items={items} onChange={onChange} addLabel="Kart ekle" max={12}
      newItem={() => ({ icon: 'star', title: 'Başlık', text: 'Açıklama' })}
      itemTitle={(c) => c.title}
      render={(c, up) => (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput label="Başlık" value={c.title} onChange={(v) => up({ title: v })} />
            <SelectInput label="Simge" value={c.icon} onChange={(v) => up({ icon: v })} options={ICON_OPTIONS} />
          </div>
          <TextInput label="Açıklama" multiline value={c.text} onChange={(v) => up({ text: v })} />
        </>
      )} />
  );
}

function SectionFields({ s, up }: { s: HomeSection; up: (p: Partial<HomeSection>) => void }) {
  const u = up as (p: Record<string, unknown>) => void;
  switch (s.type) {
    case 'hero':
      return (
        <>
          <TextInput label="Üstteki küçük etiket" value={s.badge} onChange={(v) => u({ badge: v })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput label="Başlık" value={s.title} onChange={(v) => u({ title: v })} />
            <TextInput label="Başlığın renkli devamı" value={s.highlight} onChange={(v) => u({ highlight: v })} />
          </div>
          <TextInput label="Açıklama" multiline value={s.text} onChange={(v) => u({ text: v })} />
          <ButtonsEditor items={s.buttons} onChange={(v) => u({ buttons: v })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput label="Alttaki bağlantı yazısı" value={s.appLinkLabel} onChange={(v) => u({ appLinkLabel: v })} />
            <TextInput label="Alttaki bağlantı adresi" value={s.appLinkHref} onChange={(v) => u({ appLinkHref: v })} />
          </div>
          <ImageInput label="Sağdaki görsel" hint="Boş bırakılırsa hazır telefon/çizelge çizimi görünür" value={s.image} onChange={(v) => u({ image: v })} />
        </>
      );
    case 'slider':
      return (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput label="Bölüm adı" hint="Görünmez; ekran okuyucular ve arama motoru için" value={s.label} onChange={(v) => u({ label: v })} />
            <NumberInput label="Bir tur süresi (saniye)" hint="Küçük sayı = daha hızlı (8-120)" value={s.speed} min={8} max={120} onChange={(v) => u({ speed: v })} />
          </div>
          <ListEditor<SlideItem> label="Kartlar" items={s.items} onChange={(v) => u({ items: v })} addLabel="Kart ekle" max={12}
            newItem={() => ({ icon: 'star', title: 'Başlık', text: 'Kısa açıklama', color: 'navy', image: '', href: '' })}
            itemTitle={(c) => c.title}
            render={(c, upc) => (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextInput label="Başlık" value={c.title} onChange={(v) => upc({ title: v })} />
                  <TextInput label="Tıklanınca gideceği adres (isteğe bağlı)" value={c.href} onChange={(v) => upc({ href: v })} />
                </div>
                <TextInput label="Açıklama" multiline value={c.text} onChange={(v) => upc({ text: v })} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <SelectInput label="Simge" value={c.icon} onChange={(v) => upc({ icon: v })} options={ICON_OPTIONS} />
                  <SelectInput label="Renk" value={c.color} onChange={(v) => upc({ color: v })} options={COLOR_OPTIONS} />
                </div>
                <ImageInput label="Simge yerine görsel (isteğe bağlı)" value={c.image} onChange={(v) => upc({ image: v })} />
              </>
            )} />
        </>
      );
    case 'steps':
      return (
        <>
          <TextInput label="Başlık" value={s.title} onChange={(v) => u({ title: v })} />
          <TextInput label="Alt başlık" value={s.subtitle} onChange={(v) => u({ subtitle: v })} />
          <CardsList label="Adımlar" items={s.items} onChange={(v) => u({ items: v })} />
        </>
      );
    case 'cards':
      return (
        <>
          <TextInput label="Başlık" value={s.title} onChange={(v) => u({ title: v })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput label="Sağdaki bağlantı yazısı" value={s.linkLabel} onChange={(v) => u({ linkLabel: v })} />
            <TextInput label="Sağdaki bağlantı adresi" value={s.linkHref} onChange={(v) => u({ linkHref: v })} />
          </div>
          <CardsList items={s.items} onChange={(v) => u({ items: v })} />
        </>
      );
    case 'text':
      return (
        <>
          <TextInput label="Başlık" value={s.title} onChange={(v) => u({ title: v })} />
          <RichTextEditor label="Metin" value={s.html} onChange={(v) => u({ html: v })} />
          <div className="grid gap-3 sm:grid-cols-3">
            <TextInput label="Bağlantı yazısı" value={s.linkLabel} onChange={(v) => u({ linkLabel: v })} />
            <TextInput label="Bağlantı adresi" value={s.linkHref} onChange={(v) => u({ linkHref: v })} />
            <SelectInput label="Zemin" value={s.background} onChange={(v) => u({ background: v })} options={[{ value: 'white', label: 'Beyaz' }, { value: 'gray', label: 'Açık gri' }]} />
          </div>
        </>
      );
    case 'imageText':
      return (
        <>
          <TextInput label="Başlık" value={s.title} onChange={(v) => u({ title: v })} />
          <RichTextEditor label="Metin" value={s.html} onChange={(v) => u({ html: v })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <ImageInput label="Görsel" value={s.image} onChange={(v) => u({ image: v })} />
            <SelectInput label="Görselin yeri" value={s.imageSide} onChange={(v) => u({ imageSide: v })} options={[{ value: 'left', label: 'Solda' }, { value: 'right', label: 'Sağda' }]} />
          </div>
          <ButtonsEditor items={s.buttons} onChange={(v) => u({ buttons: v })} />
        </>
      );
    case 'cta':
      return (
        <>
          <TextInput label="Başlık" value={s.title} onChange={(v) => u({ title: v })} />
          <TextInput label="Açıklama (isteğe bağlı)" multiline value={s.text} onChange={(v) => u({ text: v })} />
          <ButtonsEditor items={s.buttons} onChange={(v) => u({ buttons: v })} />
        </>
      );
    default:
      return <p className="text-[13px] text-gray-500">Bu bölüm türü düzenlenemiyor.</p>;
  }
}

export function HomeEditor({ value, onChange, onFocusSection }: { value: HomeContent; onChange: (v: HomeContent) => void; onFocusSection?: (id: string) => void }) {
  const set = (p: Partial<HomeContent>) => onChange({ ...value, ...p });
  const [addType, setAddType] = useState<HomeSectionType>('text');
  const sections = Array.isArray(value.sections) ? value.sections : [];
  return (
    <div className="space-y-4">
      <Box title="Bölümler" desc="Ana sayfada yukarıdan aşağı bu sırayla görünür. Okla sırasını değiştirin, gözle gizleyin, açıp içeriğini düzenleyin.">
        <ListEditor<HomeSection> items={sections} onChange={(s) => set({ sections: s })} hideAdd
          onOpen={(s) => onFocusSection?.(s.id)}
          newItem={() => newHomeSection('text')}
          itemTitle={(s) => `${typeLabel(s.type)}${'title' in s && s.title ? ' · ' + s.title : ''}${s.hidden ? ' (gizli)' : ''}`}
          render={(s, up) => (
            <>
              <button type="button" onClick={() => up({ hidden: !s.hidden } as Partial<HomeSection>)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[12.5px] font-medium ${s.hidden ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                {s.hidden ? <><IconEyeOff size={14} /> Gizli: sitede görünmüyor (göstermek için tıklayın)</> : <><IconEye size={14} /> Görünür (gizlemek için tıklayın)</>}
              </button>
              <SectionFields s={s} up={(p) => { onFocusSection?.(s.id); up(p); }} />
            </>
          )} />
        <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
          <select value={addType} onChange={(e) => setAddType(e.target.value as HomeSectionType)} className={`${inputCls} max-w-xs`}>
            {SECTION_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}: {t.desc}</option>)}
          </select>
          <button type="button" onClick={() => { const n = newHomeSection(addType); onFocusSection?.(n.id); set({ sections: [...sections, n] }); }}
            className="flex items-center gap-1 rounded-lg bg-gray-900 px-3 py-2 text-[13px] font-medium text-white">
            <IconPlus size={15} /> Bölüm ekle
          </button>
          <span className="text-[12px] text-gray-400">Yeni bölüm en alta eklenir; okla yukarı taşıyabilirsiniz.</span>
        </div>
      </Box>
      <Box title="Arama motoru" desc="Google'da ve paylaşılan bağlantılarda görünen başlık ve açıklama.">
        <TextInput label="Sayfa başlığı" hint={`${value.seoTitle?.length ?? 0} karakter · 60 civarı ideal`} value={value.seoTitle} onChange={(v) => set({ seoTitle: v })} />
        <TextInput label="Açıklama" multiline hint={`${value.seoDescription?.length ?? 0} karakter · 150-160 civarı ideal`} value={value.seoDescription} onChange={(v) => set({ seoDescription: v })} />
      </Box>
    </div>
  );
}
