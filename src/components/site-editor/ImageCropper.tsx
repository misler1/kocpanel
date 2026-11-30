'use client';

import { useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { IconCrop, IconX } from '@tabler/icons-react';

// Görsel kırpma: oran seçilir, sürükleyip yakınlaştırarak alan belirlenir. Sonuç YENİ bir dosya olarak
// görsel kütüphanesine yüklenir (asıl görsel bozulmaz) ve adresi onDone ile döner.
const ASPECTS = [
  { label: 'Serbest', value: 0 },
  { label: 'Kare', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
  { label: '3:4 (dikey)', value: 3 / 4 },
];
const MAX_W = 2000;

async function cropToBlob(src: string, area: Area): Promise<Blob> {
  // Görsel önce indirilir (tuvalin "kirlenmemesi" için aynı kaynaktan nesne adresi kullanılır)
  const res = await fetch(src, { mode: 'cors' });
  if (!res.ok) throw new Error('Görsel indirilemedi');
  const url = URL.createObjectURL(await res.blob());
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Görsel açılamadı'));
      i.src = url;
    });
    const scale = Math.min(1, MAX_W / area.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(area.width * scale);
    canvas.height = Math.round(area.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Tarayıcı kırpmayı desteklemiyor');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.88));
    if (blob && blob.type === 'image/webp') return blob;
    const jpg = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.9));
    if (!jpg) throw new Error('Görsel kaydedilemedi');
    return jpg;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ImageCropper({ src, onClose, onDone }: { src: string; onClose: () => void; onDone: (url: string) => void }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState(0);
  const [mediaAspect, setMediaAspect] = useState(4 / 3);
  const [area, setArea] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!area) return;
    setBusy(true); setError(null);
    try {
      const blob = await cropToBlob(src, area);
      const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
      const base = decodeURIComponent(src.split('/').pop() ?? 'gorsel').replace(/\.[^.]+$/, '').replace(/-[a-z0-9]{6,}$/, '');
      const fd = new FormData();
      fd.append('file', new File([blob], `${base}-kirpilmis.${ext}`, { type: blob.type }));
      const res = await fetch('/api/site/medya', { method: 'POST', body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? 'Yüklenemedi');
      onDone(json.url);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Kırpılamadı');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-3">
          <IconCrop size={20} className="text-gray-500" />
          <h3 className="text-[15px] font-semibold text-gray-900">Görseli kırp</h3>
          <button type="button" onClick={onClose} aria-label="Kapat" className="ml-auto rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"><IconX size={18} /></button>
        </div>
        <div className="relative h-[55vh] min-h-[280px] bg-gray-900">
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={aspect || mediaAspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_, px) => setArea(px)}
            onMediaLoaded={(m) => setMediaAspect(m.naturalWidth / m.naturalHeight)}
            objectFit="contain"
          />
        </div>
        <div className="space-y-3 px-5 py-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[12.5px] font-medium text-gray-700">Oran:</span>
            {ASPECTS.map((a) => (
              <button key={a.label} type="button" onClick={() => setAspect(a.value)}
                className={`rounded-full px-3 py-1 text-[12.5px] ${aspect === a.value ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{a.label}</button>
            ))}
          </div>
          <label className="flex items-center gap-3 text-[12.5px] text-gray-700">
            Yakınlaştır
            <input type="range" min={1} max={4} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="flex-1 accent-[var(--accent)]" />
          </label>
          <p className="text-[11.5px] text-gray-400">Görseli sürükleyerek kırpılacak alanı kaydırın. &quot;Serbest&quot;te görselin kendi oranı kullanılır; yakınlaştırarak bir bölümünü seçebilirsiniz. Kırpılan görsel yeni bir dosya olarak kaydedilir, asıl görsel silinmez.</p>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-gray-200 px-4 py-2 text-[13px] text-gray-700 hover:bg-gray-50">Vazgeç</button>
            <button type="button" disabled={busy || !area} onClick={save} className="rounded-lg bg-gray-900 px-4 py-2 text-[13px] font-medium text-white disabled:opacity-50">
              {busy ? 'Kaydediliyor…' : 'Kırp ve kaydet'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
