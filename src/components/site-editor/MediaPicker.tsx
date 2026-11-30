'use client';

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from 'react';
import { IconPhotoPlus, IconTrash, IconX, IconUpload, IconCrop } from '@tabler/icons-react';
import { ImageCropper } from './ImageCropper';

type MediaFile = { name: string; url: string; size: number; created_at: string };

// Görsel kütüphanesi: yüklenen görseller listelenir, yenisi yüklenir, biri seçilir (onPick) ya da silinir.
export function MediaPicker({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick?: (url: string) => void }) {
  const [files, setFiles] = useState<MediaFile[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/site/medya');
    const json = await res.json().catch(() => ({}));
    if (!res.ok) { setError(json.error ?? 'Görseller alınamadı'); setFiles([]); return; }
    setError(null);
    setFiles(json.files ?? []);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- pencere açılınca bir kez yüklenir; setState fetch bittikten sonra
  useEffect(() => { if (open && files === null) load(); }, [open, files, load]);

  async function upload(list: FileList | null) {
    if (!list?.length) return;
    setBusy(true); setError(null);
    for (const f of Array.from(list)) {
      const fd = new FormData();
      fd.append('file', f);
      const res = await fetch('/api/site/medya', { method: 'POST', body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { setError(json.error ?? 'Yüklenemedi'); break; }
    }
    setBusy(false);
    if (input.current) input.current.value = '';
    load();
  }

  async function remove(f: MediaFile) {
    if (!confirm(`"${f.name}" silinsin mi? Sitede kullanılıyorsa orada görünmez olur.`)) return;
    const res = await fetch(`/api/site/medya?ad=${encodeURIComponent(f.name)}`, { method: 'DELETE' });
    if (!res.ok) { setError((await res.json().catch(() => ({}))).error ?? 'Silinemedi'); return; }
    setFiles((p) => (p ?? []).filter((x) => x.name !== f.name));
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-3">
          <IconPhotoPlus size={20} className="text-gray-500" />
          <h3 className="text-[15px] font-semibold text-gray-900">Görseller</h3>
          <button type="button" disabled={busy} onClick={() => input.current?.click()}
            className="ml-auto flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[13px] font-medium text-white disabled:opacity-50">
            <IconUpload size={15} /> {busy ? 'Yükleniyor…' : 'Görsel yükle'}
          </button>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
          <button type="button" onClick={onClose} aria-label="Kapat" className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"><IconX size={18} /></button>
        </div>
        <p className="border-b border-gray-100 px-5 py-2 text-[12px] text-gray-500">JPG, PNG, WEBP ya da GIF · en fazla 5 MB. Büyük fotoğrafları yüklemeden önce küçültmek sayfayı hızlandırır.</p>
        {error && <p className="mx-5 mt-3 rounded-lg bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>}
        <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-4">
          {files === null && <p className="col-span-full text-[13px] text-gray-500">Yükleniyor…</p>}
          {files?.length === 0 && !error && <p className="col-span-full text-[13px] text-gray-500">Henüz görsel yok. Sağ üstten yükleyin.</p>}
          {files?.map((f) => (
            <div key={f.name} className="group relative overflow-hidden rounded-xl border border-gray-200">
              <button type="button" disabled={!onPick} onClick={() => { onPick?.(f.url); onClose(); }} className="block w-full">
                <img src={f.url} alt={f.name} className="aspect-square w-full object-cover" loading="lazy" />
              </button>
              <div className="flex items-center gap-1 px-2 py-1.5">
                <span className="min-w-0 flex-1 truncate text-[11px] text-gray-500" title={f.name}>{f.name}</span>
                <button type="button" onClick={() => setCropSrc(f.url)} aria-label="Kırp" title="Kırp (yeni dosya olarak kaydedilir)" className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"><IconCrop size={14} /></button>
                <button type="button" onClick={() => remove(f)} aria-label="Sil" className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"><IconTrash size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {cropSrc && <ImageCropper src={cropSrc} onClose={() => setCropSrc(null)} onDone={() => load()} />}
    </div>
  );
}
