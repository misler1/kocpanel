'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  IconPalette, IconLayoutNavbar, IconLayoutBottombar, IconHome, IconPhoto, IconDeviceFloppy, IconEye, IconWorldUpload,
  IconHistory, IconRestore, IconX, IconExternalLink,
} from '@tabler/icons-react';
import { SITE_DEFAULTS, type SiteContentMap, type SiteKey } from '@/lib/site/defaults';
import { ThemeEditor, HeaderEditor, FooterEditor, HomeEditor } from '@/components/site-editor/SectionEditors';
import { MediaPicker } from '@/components/site-editor/MediaPicker';

type Tab = SiteKey | 'media';
const TABS: { key: Tab; label: string; icon: typeof IconHome }[] = [
  { key: 'home', label: 'Ana sayfa', icon: IconHome },
  { key: 'header', label: 'Üst menü', icon: IconLayoutNavbar },
  { key: 'footer', label: 'Alt bilgi', icon: IconLayoutBottombar },
  { key: 'theme', label: 'Tema', icon: IconPalette },
  { key: 'media', label: 'Görseller', icon: IconPhoto },
];

type Row = { key: string; data: any; draft: any; updated_at: string | null; published_at: string | null };
type State = { value: any; hasDraft: boolean; dirty: boolean; publishedAt: string | null; customized: boolean };

const fmt = (d: string | null) => (d ? new Date(d).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }) : '');
const merge = (k: SiteKey, saved: any) => ({ ...SITE_DEFAULTS[k], ...(saved && typeof saved === 'object' ? saved : {}) });

export function SiteEditorClient() {
  const [tab, setTab] = useState<Tab>('home');
  const [state, setState] = useState<Record<SiteKey, State> | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [revision, setRevision] = useState(0); // geçmişten yüklenince düzenleyiciler yeniden kurulur
  const [history, setHistory] = useState<any[] | null>(null);
  const focusSection = useRef<string | null>(null); // önizleme, ana sayfada en son düzenlenen bölüme kayar

  const load = useCallback(async () => {
    const res = await fetch('/api/site/icerik');
    const json = await res.json().catch(() => ({}));
    if (!res.ok) { setLoadError(json.error ?? 'İçerik alınamadı'); return; }
    const rows: Row[] = json.rows ?? [];
    const next = {} as Record<SiteKey, State>;
    for (const k of Object.keys(SITE_DEFAULTS) as SiteKey[]) {
      const r = rows.find((x) => x.key === k);
      next[k] = { value: merge(k, r?.draft ?? r?.data), hasDraft: r?.draft != null, dirty: false, publishedAt: r?.published_at ?? null, customized: r?.data != null };
    }
    setState(next);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- ilk yükleme: setState fetch bittikten sonra çalışır
  useEffect(() => { load(); }, [load]);

  const anyDirty = useMemo(() => !!state && Object.values(state).some((s) => s.dirty), [state]);
  useEffect(() => {
    if (!anyDirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [anyDirty]);

  const key = tab === 'media' ? null : tab;
  const cur = key && state ? state[key] : null;

  function update(k: SiteKey, value: any) {
    setState((p) => (p ? { ...p, [k]: { ...p[k], value, dirty: true } } : p));
    setMsg(null);
  }

  async function post(action: 'taslak' | 'yayinla' | 'varsayilan') {
    if (!key || !cur) return false;
    setBusy(true); setMsg(null);
    const res = await fetch('/api/site/icerik', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, action, data: action === 'varsayilan' ? null : cur.value }),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setMsg({ ok: false, text: json.error ?? 'Kaydedilemedi' }); return false; }
    setState((p) => {
      if (!p) return p;
      const s = p[key];
      if (action === 'taslak') return { ...p, [key]: { ...s, dirty: false, hasDraft: true } };
      if (action === 'varsayilan') return { ...p, [key]: { value: merge(key, null), dirty: false, hasDraft: false, publishedAt: json.published_at, customized: false } };
      return { ...p, [key]: { ...s, dirty: false, hasDraft: false, publishedAt: json.published_at, customized: true } };
    });
    if (action === 'varsayilan') setRevision((r) => r + 1);
    return true;
  }

  async function saveDraft() {
    if (await post('taslak')) setMsg({ ok: true, text: 'Taslak kaydedildi. Sitede henüz görünmüyor; "Önizle" ile bakıp "Yayınla" ile yayına alın.' });
  }
  async function preview() {
    const win = window.open('about:blank', '_blank');
    if (cur?.dirty && !(await post('taslak'))) { win?.close(); return; }
    const path = tab === 'home' && focusSection.current ? `/#bolum-${focusSection.current}` : '/';
    if (win) win.location.href = `/api/site/onizleme?yol=${encodeURIComponent(path)}`;
    setMsg({ ok: true, text: 'Önizleme yeni sekmede açıldı. Önizleme yalnızca sizin tarayıcınızda görünür.' });
  }
  async function publish() {
    if (!confirm('Bu bölüm sitede herkese görünecek şekilde yayınlansın mı?')) return;
    if (await post('yayinla')) setMsg({ ok: true, text: 'Yayınlandı. Site birkaç saniye içinde güncellenir.' });
  }
  async function resetDefault() {
    if (!confirm('Bu bölüm sitenin ilk (koddaki) hâline döndürülsün ve yayınlansın mı? Şimdiki hâli geçmişe kaydedilir.')) return;
    if (await post('varsayilan')) setMsg({ ok: true, text: 'İlk hâline döndürüldü ve yayınlandı.' });
  }
  async function openHistory() {
    if (!key) return;
    setHistory([]);
    const res = await fetch(`/api/site/icerik?gecmis=${key}`);
    const json = await res.json().catch(() => ({}));
    setHistory(res.ok ? (json.versions ?? []) : []);
    if (!res.ok) setMsg({ ok: false, text: json.error ?? 'Geçmiş alınamadı' });
  }
  function loadVersion(v: any) {
    if (!key) return;
    update(key, merge(key, v.data));
    setRevision((r) => r + 1);
    setHistory(null);
    setMsg({ ok: true, text: `${v.data == null ? 'Sitenin ilk hâli' : 'Seçtiğiniz sürüm'} düzenleyiciye yüklendi. Beğendiyseniz "Yayınla"ya basın.` });
  }

  if (loadError) {
    return <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-[13.5px] text-amber-800">{loadError}</p>;
  }
  if (!state) return <p className="text-[13px] text-gray-500">Yükleniyor…</p>;

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {TABS.map((t) => {
          const s = t.key !== 'media' ? state[t.key as SiteKey] : null;
          return (
            <button key={t.key} type="button" onClick={() => { setTab(t.key); setMsg(null); }}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium transition ${tab === t.key ? 'bg-gray-900 text-white' : 'bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50'}`}>
              <t.icon size={16} /> {t.label}
              {s?.dirty && <span className="h-2 w-2 rounded-full bg-amber-500" title="Kaydedilmemiş değişiklik" />}
              {!s?.dirty && s?.hasDraft && <span className="h-2 w-2 rounded-full bg-sky-500" title="Yayınlanmamış taslak" />}
            </button>
          );
        })}
        <a href="/" target="_blank" rel="noopener" className="ml-auto flex items-center gap-1 rounded-full px-3 py-2 text-[13px] text-gray-600 hover:bg-gray-100">
          Siteyi aç <IconExternalLink size={14} />
        </a>
      </div>

      {key && cur && (
        // Üst çubuğa bitişik yapışır (sayfanın kenar boşluğu kadar yukarıda: -top-4 / -top-6)
        <div className="sticky -top-4 z-20 mb-4 flex flex-wrap items-center gap-2 rounded-b-2xl border border-t-0 border-gray-200 bg-white px-4 py-3 shadow-sm md:-top-6">
          <div className="mr-auto text-[12.5px] text-gray-500">
            {cur.dirty ? <span className="font-medium text-amber-700">Kaydedilmemiş değişiklik var</span>
              : cur.hasDraft ? <span className="font-medium text-sky-700">Yayınlanmamış taslak var</span>
              : cur.customized ? <>Yayında · {fmt(cur.publishedAt)}</> : <>Sitenin ilk hâli (hiç değiştirilmedi)</>}
          </div>
          <button type="button" disabled={busy} onClick={openHistory} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] text-gray-600 hover:bg-gray-100 disabled:opacity-50"><IconHistory size={16} /> Geçmiş</button>
          {cur.customized && <button type="button" disabled={busy} onClick={resetDefault} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] text-gray-600 hover:bg-gray-100 disabled:opacity-50"><IconRestore size={16} /> İlk hâline dön</button>}
          <button type="button" disabled={busy || !cur.dirty} onClick={saveDraft} className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-[13px] font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"><IconDeviceFloppy size={16} /> Taslağı kaydet</button>
          <button type="button" disabled={busy} onClick={preview} className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-[13px] font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"><IconEye size={16} /> Önizle</button>
          <button type="button" disabled={busy || (!cur.dirty && !cur.hasDraft)} onClick={publish} className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-[13px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"><IconWorldUpload size={16} /> Yayınla</button>
        </div>
      )}

      {msg && <p className={`mb-4 rounded-xl px-4 py-2.5 text-[13px] ${msg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}

      <div key={`${tab}-${revision}`}>
        {tab === 'theme' && <ThemeEditor value={state.theme.value as SiteContentMap['theme']} onChange={(v) => update('theme', v)} />}
        {tab === 'header' && <HeaderEditor value={state.header.value as SiteContentMap['header']} onChange={(v) => update('header', v)} />}
        {tab === 'footer' && <FooterEditor value={state.footer.value as SiteContentMap['footer']} onChange={(v) => update('footer', v)} />}
        {tab === 'home' && <HomeEditor value={state.home.value as SiteContentMap['home']} onChange={(v) => update('home', v)} onFocusSection={(id) => { focusSection.current = id; }} />}
        {tab === 'media' && <MediaInline />}
      </div>

      {history && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4" onClick={() => setHistory(null)}>
          <div className="max-h-[80vh] w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center border-b border-gray-100 px-5 py-3">
              <h3 className="text-[15px] font-semibold text-gray-900">Yayın geçmişi</h3>
              <button type="button" onClick={() => setHistory(null)} className="ml-auto rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"><IconX size={18} /></button>
            </div>
            <p className="border-b border-gray-100 px-5 py-2 text-[12px] text-gray-500">Her yayında, yayından önceki hâl saklanır (son 30). Bir sürümü düzenleyiciye yükleyip yayınlayarak geri dönebilirsiniz.</p>
            <div className="max-h-[60vh] overflow-y-auto">
              {history.length === 0 && <p className="px-5 py-4 text-[13px] text-gray-500">Henüz kayıt yok.</p>}
              {history.map((v) => (
                <div key={v.id} className="flex items-center gap-3 border-b border-gray-50 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] text-gray-900">{v.data == null ? 'Sitenin ilk hâli' : `${fmt(v.created_at)} öncesindeki hâl`}</div>
                    <div className="text-[12px] text-gray-500">{fmt(v.created_at)}{v.profiles?.full_name ? ` tarihinde ${v.profiles.full_name} yayınlayınca saklandı` : ' tarihinde saklandı'}</div>
                  </div>
                  <button type="button" onClick={() => loadVersion(v)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-[12.5px] text-gray-700 hover:bg-gray-50">Düzenleyiciye yükle</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MediaInline() {
  const [open, setOpen] = useState(true);
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 text-[13.5px] text-gray-600">
      Yüklediğiniz görseller burada toplanır; her görsel alanından ve metin düzenleyicideki görsel düğmesinden de seçilebilir.
      <button type="button" onClick={() => setOpen(true)} className="ml-2 rounded-lg bg-gray-900 px-3 py-1.5 text-[13px] text-white">Görselleri aç</button>
      <MediaPicker open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
