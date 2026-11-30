'use client';

import { useState, type ReactNode } from 'react';
import { useEditor, EditorContent, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import Image from '@tiptap/extension-image';
import Youtube from '@tiptap/extension-youtube';
import { TextStyle, Color, FontSize, BackgroundColor } from '@tiptap/extension-text-style';
import {
  IconBold, IconItalic, IconUnderline, IconStrikethrough, IconList, IconListNumbers, IconQuote, IconLink, IconLinkOff,
  IconPhoto, IconBrandYoutube, IconAlignLeft, IconAlignCenter, IconAlignRight, IconAlignJustified, IconArrowBackUp,
  IconArrowForwardUp, IconClearFormatting, IconSeparatorHorizontal, IconHighlight,
} from '@tabler/icons-react';
import { MediaPicker } from './MediaPicker';
import { ImageCropper } from './ImageCropper';
import { Field } from './fields';

// Zengin metin düzenleyici (TipTap): başlık, kalın/italik/altı çizili, renk, vurgu, yazı boyutu, hizalama,
// liste, alıntı, bağlantı, görsel ve YouTube. Çıktı HTML; sunucu kaydederken ve gösterirken temizler (sanitize.ts).

// Görsel: genişlik yüzde olarak (her ekranda orantılı) ve konum (sol/orta/sağ; solda/sağda metin yanından akar)
const IMG_SIZES = [
  { label: 'Küçük', value: '33%' },
  { label: 'Orta', value: '50%' },
  { label: 'Geniş', value: '75%' },
  { label: 'Tam', value: '100%' },
];
const SizedImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      size: {
        default: '100%',
        parseHTML: (el: HTMLElement) => (/^\d{1,3}%$/.test(el.style.width) ? el.style.width : '100%'),
        renderHTML: (a: { size?: string }) => ({ style: `width: ${a.size ?? '100%'}` }),
      },
      align: {
        default: 'center',
        parseHTML: (el: HTMLElement) => el.getAttribute('data-align') ?? 'center',
        renderHTML: (a: { align?: string }) => ({ 'data-align': a.align ?? 'center' }),
      },
    };
  },
});

const SIZES = [
  { label: 'Normal', value: '' },
  { label: 'Küçük', value: '14px' },
  { label: 'Büyük', value: '19px' },
  { label: 'Çok büyük', value: '24px' },
  { label: 'Dev', value: '32px' },
];

function Btn({ on, onClick, title, children, disabled }: { on?: boolean; onClick: () => void; title: string; children: ReactNode; disabled?: boolean }) {
  return (
    <button type="button" title={title} aria-label={title} disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} onClick={onClick}
      className={`rounded-md p-1.5 transition-colors disabled:opacity-30 ${on ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
      {children}
    </button>
  );
}

function Toolbar({ editor, onImage, onCrop }: { editor: Editor; onImage: () => void; onCrop: (src: string) => void }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive('heading', { level: 2 }) ? 'h2' : e.isActive('heading', { level: 3 }) ? 'h3' : e.isActive('heading', { level: 4 }) ? 'h4' : 'p',
      bold: e.isActive('bold'), italic: e.isActive('italic'), underline: e.isActive('underline'), strike: e.isActive('strike'),
      bullet: e.isActive('bulletList'), ordered: e.isActive('orderedList'), quote: e.isActive('blockquote'), link: e.isActive('link'),
      left: e.isActive({ textAlign: 'left' }), center: e.isActive({ textAlign: 'center' }), right: e.isActive({ textAlign: 'right' }), justify: e.isActive({ textAlign: 'justify' }),
      size: (e.getAttributes('textStyle').fontSize as string) ?? '',
      color: (e.getAttributes('textStyle').color as string) ?? '',
      canUndo: e.can().undo(), canRedo: e.can().redo(),
      image: e.isActive('image'),
      imgSize: (e.getAttributes('image').size as string) ?? '100%',
      imgAlign: (e.getAttributes('image').align as string) ?? 'center',
      imgSrc: (e.getAttributes('image').src as string) ?? '',
    }),
  });
  const c = () => editor.chain().focus();

  function setLink() {
    const prev = editor.getAttributes('link').href as string | undefined;
    const url = prompt('Bağlantı adresi (site içi: /hakkimizda · dış site: https://…)', prev ?? '');
    if (url === null) return;
    if (!url.trim()) { c().extendMarkRange('link').unsetLink().run(); return; }
    c().extendMarkRange('link').setLink({ href: url.trim() }).run();
  }
  function addYoutube() {
    const url = prompt('YouTube video bağlantısı');
    if (url?.trim()) c().setYoutubeVideo({ src: url.trim() }).run();
  }

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-gray-200 bg-white/95 px-2 py-1.5 backdrop-blur">
      <select value={s.block} onChange={(e) => {
        const v = e.target.value;
        if (v === 'p') c().setParagraph().run();
        else c().setHeading({ level: Number(v.slice(1)) as 2 | 3 | 4 }).run();
      }} className="mr-1 rounded-md border border-gray-200 px-1.5 py-1 text-[12.5px]">
        <option value="p">Paragraf</option>
        <option value="h2">Büyük başlık</option>
        <option value="h3">Orta başlık</option>
        <option value="h4">Küçük başlık</option>
      </select>
      <select value={s.size} onChange={(e) => (e.target.value ? c().setFontSize(e.target.value).run() : c().unsetFontSize().run())}
        title="Yazı boyutu" className="mr-1 rounded-md border border-gray-200 px-1.5 py-1 text-[12.5px]">
        {SIZES.map((z) => <option key={z.label} value={z.value}>{z.label}</option>)}
      </select>
      <Btn title="Kalın" on={s.bold} onClick={() => c().toggleBold().run()}><IconBold size={16} /></Btn>
      <Btn title="İtalik" on={s.italic} onClick={() => c().toggleItalic().run()}><IconItalic size={16} /></Btn>
      <Btn title="Altı çizili" on={s.underline} onClick={() => c().toggleUnderline().run()}><IconUnderline size={16} /></Btn>
      <Btn title="Üstü çizili" on={s.strike} onClick={() => c().toggleStrike().run()}><IconStrikethrough size={16} /></Btn>
      <label title="Yazı rengi" className="relative flex cursor-pointer items-center rounded-md p-1.5 hover:bg-gray-100">
        <span className="text-[14px] font-bold leading-none" style={{ color: s.color || '#111827', borderBottom: `3px solid ${s.color || '#111827'}` }}>A</span>
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(s.color) ? s.color : '#111827'} onChange={(e) => c().setColor(e.target.value).run()} className="absolute inset-0 cursor-pointer opacity-0" />
      </label>
      <label title="Vurgu (arka plan rengi)" className="relative flex cursor-pointer items-center rounded-md p-1.5 text-gray-600 hover:bg-gray-100">
        <IconHighlight size={16} />
        <input type="color" defaultValue="#fef08a" onChange={(e) => c().setBackgroundColor(e.target.value).run()} className="absolute inset-0 cursor-pointer opacity-0" />
      </label>
      <span className="mx-1 h-5 w-px bg-gray-200" />
      <Btn title="Sola hizala" on={s.left} onClick={() => c().setTextAlign('left').run()}><IconAlignLeft size={16} /></Btn>
      <Btn title="Ortala" on={s.center} onClick={() => c().setTextAlign('center').run()}><IconAlignCenter size={16} /></Btn>
      <Btn title="Sağa hizala" on={s.right} onClick={() => c().setTextAlign('right').run()}><IconAlignRight size={16} /></Btn>
      <Btn title="İki yana yasla" on={s.justify} onClick={() => c().setTextAlign('justify').run()}><IconAlignJustified size={16} /></Btn>
      <span className="mx-1 h-5 w-px bg-gray-200" />
      <Btn title="Madde işaretli liste" on={s.bullet} onClick={() => c().toggleBulletList().run()}><IconList size={16} /></Btn>
      <Btn title="Numaralı liste" on={s.ordered} onClick={() => c().toggleOrderedList().run()}><IconListNumbers size={16} /></Btn>
      <Btn title="Alıntı" on={s.quote} onClick={() => c().toggleBlockquote().run()}><IconQuote size={16} /></Btn>
      <Btn title="Ayırıcı çizgi" onClick={() => c().setHorizontalRule().run()}><IconSeparatorHorizontal size={16} /></Btn>
      <span className="mx-1 h-5 w-px bg-gray-200" />
      <Btn title="Bağlantı ekle" on={s.link} onClick={setLink}><IconLink size={16} /></Btn>
      {s.link && <Btn title="Bağlantıyı kaldır" onClick={() => c().unsetLink().run()}><IconLinkOff size={16} /></Btn>}
      <Btn title="Görsel ekle" onClick={onImage}><IconPhoto size={16} /></Btn>
      <Btn title="YouTube videosu ekle" onClick={addYoutube}><IconBrandYoutube size={16} /></Btn>
      {s.image && (
        <div className="mt-1 flex w-full flex-wrap items-center gap-1 rounded-lg bg-sky-50 px-2 py-1 text-[12px] text-sky-900">
          <span className="font-medium">Seçili görsel:</span>
          {IMG_SIZES.map((z) => (
            <button key={z.value} type="button" onMouseDown={(e) => e.preventDefault()}
              onClick={() => c().updateAttributes('image', { size: z.value }).run()}
              className={`rounded-md px-2 py-0.5 ${s.imgSize === z.value ? 'bg-sky-700 text-white' : 'hover:bg-sky-100'}`}>{z.label}</button>
          ))}
          <span className="mx-1 h-4 w-px bg-sky-200" />
          {[{ v: 'left', l: 'Solda (metin yanında)' }, { v: 'center', l: 'Ortada' }, { v: 'right', l: 'Sağda (metin yanında)' }].map((a) => (
            <button key={a.v} type="button" onMouseDown={(e) => e.preventDefault()}
              onClick={() => c().updateAttributes('image', { align: a.v }).run()}
              className={`rounded-md px-2 py-0.5 ${s.imgAlign === a.v ? 'bg-sky-700 text-white' : 'hover:bg-sky-100'}`}>{a.l}</button>
          ))}
          <span className="mx-1 h-4 w-px bg-sky-200" />
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => s.imgSrc && onCrop(s.imgSrc)}
            className="rounded-md px-2 py-0.5 hover:bg-sky-100">Kırp</button>
        </div>
      )}
      <span className="mx-1 h-5 w-px bg-gray-200" />
      <Btn title="Biçimi temizle" onClick={() => c().unsetAllMarks().clearNodes().run()}><IconClearFormatting size={16} /></Btn>
      <Btn title="Geri al" disabled={!s.canUndo} onClick={() => c().undo().run()}><IconArrowBackUp size={16} /></Btn>
      <Btn title="Yinele" disabled={!s.canRedo} onClick={() => c().redo().run()}><IconArrowForwardUp size={16} /></Btn>
    </div>
  );
}

export function RichTextEditor({ label, value, onChange }: { label: string; value: string; onChange: (html: string) => void }) {
  const [picker, setPicker] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
        code: false, codeBlock: false,
      }),
      TextStyle, Color, FontSize, BackgroundColor,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      SizedImage.configure({ inline: false }),
      Youtube.configure({ nocookie: true, controls: true }),
    ],
    content: value || '',
    editorProps: { attributes: { class: 'site-richtext min-h-[160px] px-4 py-3 text-[15px] leading-relaxed text-gray-700 focus:outline-none' } },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
  });

  return (
    <Field label={label}>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white focus-within:border-[var(--accent)]">
        {editor ? <Toolbar editor={editor} onImage={() => setPicker(true)} onCrop={setCropSrc} /> : <div className="h-10 border-b border-gray-200" />}
        <EditorContent editor={editor} />
      </div>
      <MediaPicker open={picker} onClose={() => setPicker(false)} onPick={(url) => editor?.chain().focus().setImage({ src: url }).run()} />
      {cropSrc && (
        <ImageCropper src={cropSrc} onClose={() => setCropSrc(null)}
          onDone={(url) => editor?.chain().focus().updateAttributes('image', { src: url }).run()} />
      )}
    </Field>
  );
}
