'use client';

/* eslint-disable @next/next/no-img-element */
import { useState, type ReactNode } from 'react';
import { IconArrowDown, IconArrowUp, IconChevronDown, IconPhoto, IconPlus, IconTrash, IconX } from '@tabler/icons-react';
import { MediaPicker } from './MediaPicker';
import { ImageCropper } from './ImageCropper';
import type { ButtonItem, LinkItem } from '@/lib/site/defaults';

// Web sitesi panelindeki ortak form alanları

export const inputCls = 'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-[13.5px] text-gray-900 focus:border-[var(--accent)] focus:outline-none';

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    // label değil div: içindeki düğmeler ve görsel penceresi tıklamayı yanlış öğeye aktarmasın
    <div className="block">
      <span className="mb-1 block text-[12.5px] font-medium text-gray-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11.5px] text-gray-400">{hint}</span>}
    </div>
  );
}

export function TextInput({ label, hint, value, onChange, multiline, placeholder }: {
  label: string; hint?: string; value: string; onChange: (v: string) => void; multiline?: boolean; placeholder?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      {multiline
        ? <textarea value={value ?? ''} onChange={(e) => onChange(e.target.value)} rows={3} placeholder={placeholder} className={inputCls} />
        : <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={inputCls} />}
    </Field>
  );
}

export function NumberInput({ label, hint, value, onChange, min, max }: { label: string; hint?: string; value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <Field label={label} hint={hint}>
      <input type="number" value={Number.isFinite(value) ? value : ''} min={min} max={max} onChange={(e) => onChange(Number(e.target.value))} className={inputCls} />
    </Field>
  );
}

export function SelectInput<T extends string>({ label, hint, value, onChange, options }: {
  label: string; hint?: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[];
}) {
  return (
    <Field label={label} hint={hint}>
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className={inputCls}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}

export function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[13px] text-gray-700">
      <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
      {label}
    </label>
  );
}

export function ColorInput({ label, hint, value, onChange }: { label: string; hint?: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label} hint={hint}>
      <div className="flex items-center gap-2">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-gray-200" />
        <input value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} max-w-[120px] font-mono`} />
      </div>
    </Field>
  );
}

export function ImageInput({ label, hint, value, onChange }: { label: string; hint?: string; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [crop, setCrop] = useState(false);
  return (
    <Field label={label} hint={hint}>
      <div className="flex items-center gap-3">
        {value
          ? <img src={value} alt="" className="h-14 w-14 rounded-lg border border-gray-200 object-cover" />
          : <span className="flex h-14 w-14 items-center justify-center rounded-lg border border-dashed border-gray-300 text-gray-300"><IconPhoto size={22} /></span>}
        <button type="button" onClick={(e) => { e.preventDefault(); setOpen(true); }} className="rounded-lg border border-gray-200 px-3 py-1.5 text-[13px] text-gray-700 hover:bg-gray-50">
          {value ? 'Değiştir' : 'Görsel seç'}
        </button>
        {value && (
          <button type="button" onClick={(e) => { e.preventDefault(); setCrop(true); }} className="rounded-lg border border-gray-200 px-3 py-1.5 text-[13px] text-gray-700 hover:bg-gray-50">Kırp</button>
        )}
        {value && (
          <button type="button" onClick={(e) => { e.preventDefault(); onChange(''); }} className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-[12.5px] text-gray-500 hover:bg-gray-50">
            <IconX size={14} /> Kaldır
          </button>
        )}
      </div>
      <MediaPicker open={open} onClose={() => setOpen(false)} onPick={onChange} />
      {crop && value && <ImageCropper src={value} onClose={() => setCrop(false)} onDone={onChange} />}
    </Field>
  );
}

/** Sıralanabilir liste: ekle, sil, yukarı/aşağı taşı; her öğe katlanabilir */
export function ListEditor<T>({ label, items, onChange, newItem, itemTitle, render, addLabel = 'Ekle', max = 50, hideAdd = false, onOpen }: {
  label?: string;
  items: T[];
  onChange: (items: T[]) => void;
  newItem: () => T;
  itemTitle: (item: T, i: number) => string;
  render: (item: T, update: (patch: Partial<T>) => void, i: number) => ReactNode;
  addLabel?: string;
  max?: number;
  hideAdd?: boolean;
  onOpen?: (item: T, i: number) => void;
}) {
  const list = Array.isArray(items) ? items : [];
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
    setOpenIdx(openIdx === i ? j : openIdx);
  };
  return (
    <div>
      {label && <div className="mb-1.5 text-[12.5px] font-medium text-gray-700">{label}</div>}
      <div className="space-y-2">
        {list.map((item, i) => (
          <div key={i} className="rounded-xl border border-gray-200 bg-gray-50/50">
            <div className="flex items-center gap-1 px-3 py-2">
              <button type="button" onClick={() => { if (openIdx !== i) onOpen?.(item, i); setOpenIdx(openIdx === i ? null : i); }} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                <IconChevronDown size={15} className={`flex-shrink-0 text-gray-400 transition-transform ${openIdx === i ? '' : '-rotate-90'}`} />
                <span className="truncate text-[13px] font-medium text-gray-800">{itemTitle(item, i) || `#${i + 1}`}</span>
              </button>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Yukarı" className="rounded p-1 text-gray-400 hover:bg-white disabled:opacity-30"><IconArrowUp size={15} /></button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Aşağı" className="rounded p-1 text-gray-400 hover:bg-white disabled:opacity-30"><IconArrowDown size={15} /></button>
              <button type="button" onClick={() => { if (confirm('Silinsin mi?')) onChange(list.filter((_, k) => k !== i)); }} aria-label="Sil" className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"><IconTrash size={15} /></button>
            </div>
            {openIdx === i && (
              <div className="space-y-3 border-t border-gray-200 bg-white px-3 py-3">
                {render(item, (patch) => onChange(list.map((x, k) => (k === i ? { ...x, ...patch } : x))), i)}
              </div>
            )}
          </div>
        ))}
      </div>
      {!hideAdd && list.length < max && (
        <button type="button" onClick={() => { onChange([...list, newItem()]); setOpenIdx(list.length); }}
          className="mt-2 flex items-center gap-1 rounded-lg border border-dashed border-gray-300 px-3 py-1.5 text-[12.5px] text-gray-600 hover:bg-gray-50">
          <IconPlus size={14} /> {addLabel}
        </button>
      )}
    </div>
  );
}

export function LinksEditor({ label, items, onChange, addLabel = 'Bağlantı ekle' }: { label?: string; items: LinkItem[]; onChange: (v: LinkItem[]) => void; addLabel?: string }) {
  return (
    <ListEditor<LinkItem> label={label} items={items} onChange={onChange} addLabel={addLabel}
      newItem={() => ({ label: 'Yeni bağlantı', href: '/' })}
      itemTitle={(l) => `${l.label} → ${l.href}`}
      render={(l, up) => (
        <div className="grid gap-3 sm:grid-cols-2">
          <TextInput label="Yazı" value={l.label} onChange={(v) => up({ label: v })} />
          <TextInput label="Adres" hint="Site içi: /hakkimizda · Dış site: https://…" value={l.href} onChange={(v) => up({ href: v })} />
        </div>
      )} />
  );
}

export function ButtonsEditor({ label = 'Düğmeler', items, onChange }: { label?: string; items: ButtonItem[]; onChange: (v: ButtonItem[]) => void }) {
  return (
    <ListEditor<ButtonItem> label={label} items={items} onChange={onChange} addLabel="Düğme ekle" max={4}
      newItem={() => ({ label: 'Düğme', href: '/', style: 'primary' })}
      itemTitle={(b) => `${b.label} → ${b.href}`}
      render={(b, up) => (
        <div className="grid gap-3 sm:grid-cols-3">
          <TextInput label="Yazı" value={b.label} onChange={(v) => up({ label: v })} />
          <TextInput label="Adres" value={b.href} onChange={(v) => up({ href: v })} />
          <SelectInput label="Görünüm" value={b.style} onChange={(v) => up({ style: v })}
            options={[{ value: 'primary', label: 'Dolu (ana)' }, { value: 'secondary', label: 'Çerçeveli' }]} />
        </div>
      )} />
  );
}
