'use client';

import { TextInput, Toggle, ListEditor, ImageInput } from './fields';
import { RichTextEditor } from './RichTextEditor';
import { HomeEditor } from './SectionEditors';
import type { ArticleContent, PageContent } from '@/lib/site/article-types';
import type { HomeContent } from '@/lib/site/defaults';

function Box({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5">
      <h3 className="text-[15px] font-semibold text-gray-900">{title}</h3>
      {desc && <p className="mt-0.5 text-[12.5px] text-gray-500">{desc}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

// ---------- Yazı ----------
export function ArticleEditor({ value, onChange }: { value: ArticleContent; onChange: (v: ArticleContent) => void }) {
  const set = (p: Partial<ArticleContent>) => onChange({ ...value, ...p });
  return (
    <div className="space-y-4">
      <Box title="Yazı" desc={`Adres: /${value.category}/${value.slug}`}>
        <Toggle label="Yazıyı gizle (sitede ve menülerde görünmez)" value={value.hidden} onChange={(v) => set({ hidden: v })} />
        <TextInput label="Başlık" value={value.title} onChange={(v) => set({ title: v })} />
        <TextInput label="Kısa açıklama" hint={`Yazı listesinde, başlığın altında ve Google'da görünür · ${value.description?.length ?? 0} karakter (150-160 ideal)`} multiline value={value.description} onChange={(v) => set({ description: v })} />
        <ImageInput label="Yazıya özel kapak görseli" value={value.image ?? ''} onChange={(image) => set({ image, imageAlt: '' })} />
        {value.image && <TextInput label="Görsel açıklaması" value={value.imageAlt ?? ''} onChange={(imageAlt) => set({ imageAlt })} />}
        <RichTextEditor label="Giriş" value={value.introHtml} onChange={(v) => set({ introHtml: v })} />
      </Box>
      <Box title="Bölümler" desc="Her bölüm ara başlıklı bir kutu olarak görünür.">
        <ListEditor<ArticleContent['sections'][number]> items={value.sections} onChange={(sections) => set({ sections })} addLabel="Bölüm ekle" max={40}
          newItem={() => ({ title: 'Ara başlık', html: '<p>Metin…</p>' })}
          itemTitle={(s) => s.title}
          render={(s, up) => (
            <>
              <TextInput label="Ara başlık" value={s.title} onChange={(v) => up({ title: v })} />
              <RichTextEditor label="Metin" value={s.html} onChange={(v) => up({ html: v })} />
            </>
          )} />
      </Box>
      <Box title="Kaynakça" desc="Boş bırakılırsa görünmez.">
        <ListEditor<ArticleContent['references'][number]> items={value.references} onChange={(references) => set({ references })} addLabel="Kaynak ekle" max={40}
          newItem={() => ({ title: 'Kaynak adı', detail: '' })}
          itemTitle={(r) => r.title}
          render={(r, up) => (
            <>
              <TextInput label="Kaynak" value={r.title} onChange={(v) => up({ title: v })} />
              <TextInput label="Açıklama" multiline value={r.detail} onChange={(v) => up({ detail: v })} />
              <TextInput label="Kaynak bağlantısı (isteğe bağlı)" value={r.url ?? ''} onChange={(v) => up({ url: v })} />
            </>
          )} />
      </Box>
    </div>
  );
}

// ---------- Sayfa ----------
export function PageEditor({ value, onChange, onFocusSection }: { value: PageContent; onChange: (v: PageContent) => void; onFocusSection?: (id: string) => void }) {
  const set = (p: Partial<PageContent>) => onChange({ ...value, ...p });
  return (
    <div className="space-y-4">
      <Box title="Sayfa" desc={`Adres: /sayfa/${value.slug} · Menüye eklemek için Üst menü ya da Alt bilgi sekmesine bu adresi yazın.`}>
        <Toggle label="Sayfayı gizle (adres açılmaz)" value={value.hidden} onChange={(v) => set({ hidden: v })} />
        <TextInput label="Sayfa adı" hint="Panelde ve bölüm yoksa sayfa başlığı olarak görünür" value={value.title} onChange={(v) => set({ title: v })} />
      </Box>
      <HomeEditor value={value as unknown as HomeContent} onChange={(h) => set({ sections: h.sections, seoTitle: h.seoTitle, seoDescription: h.seoDescription })} onFocusSection={onFocusSection} />
    </div>
  );
}
