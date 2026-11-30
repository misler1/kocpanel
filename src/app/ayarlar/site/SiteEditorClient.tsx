'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  IconPalette, IconLayoutNavbar, IconLayoutBottombar, IconHome, IconPhoto, IconDeviceFloppy, IconEye, IconWorldUpload,
  IconHistory, IconRestore, IconX, IconExternalLink, IconArticle, IconFiles, IconArrowLeft, IconPlus, IconTrash,
} from '@tabler/icons-react';
import { SITE_DEFAULTS, type SiteContentMap, type SiteKey } from '@/lib/site/defaults';
import {
  ARTICLE_CATS, ARTICLE_KEY_RE, PAGE_KEY_RE, SLUG_RE, articleKey, pageKey, slugify, blankArticle, blankPage, type ArticleCat,
} from '@/lib/site/article-types';
import { ThemeEditor, HeaderEditor, FooterEditor, HomeEditor } from '@/components/site-editor/SectionEditors';
import { ArticleEditor, PageEditor } from '@/components/site-editor/ContentEditors';
import { MediaPicker } from '@/components/site-editor/MediaPicker';

type Tab = SiteKey | 'articles' | 'pages' | 'media';
const TABS: { key: Tab; label: string; icon: typeof IconHome }[] = [
  { key: 'home', label: 'Ana sayfa', icon: IconHome },
  { key: 'articles', label: 'Yazılar', icon: IconArticle },
  { key: 'pages', label: 'Sayfalar', icon: IconFiles },
  { key: 'header', label: 'Üst menü', icon: IconLayoutNavbar },
  { key: 'footer', label: 'Alt bilgi', icon: IconLayoutBottombar },
  { key: 'theme', label: 'Tema', icon: IconPalette },
  { key: 'media', label: 'Görseller', icon: IconPhoto },
];

type Row = { key: string; data: any; draft: any; updated_at: string | null; published_at: string | null };
type CatalogItem = { key: string; category: string; slug: string; title: string };
type State = { value: any; hasDraft: boolean; dirty: boolean; publishedAt: string | null; customized: boolean; isNew?: boolean };

const fmt = (d: string | null) => (d ? new Date(d).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }) : '');
const isFixed = (k: string): k is SiteKey => k in SITE_DEFAULTS;
const mergeObj = (def: any, saved: any) => ({ ...(def ?? {}), ...(saved && typeof saved === 'object' ? saved : {}) });

/** Bir anahtarın önizlemede açılacak adresi */
function previewPath(key: string, focus: string | null) {
  const a = ARTICLE_KEY_RE.exec(key);
  if (a) return `/${a[1]}/${a[2]}`;
  const p = PAGE_KEY_RE.exec(key);
  if (p) return `/sayfa/${p[1]}${focus ? `#bolum-${focus}` : ''}`;
  return key === 'home' && focus ? `/#bolum-${focus}` : '/';
}

export function SiteEditorClient() {
  const [tab, setTab] = useState<Tab>('home');
  const [state, setState] = useState<Record<string, State> | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [openKey, setOpenKey] = useState<string | null>(null); // Yazılar/Sayfalar sekmesinde açık olan
  const [catFilter, setCatFilter] = useState<ArticleCat | 'all'>('all');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [revision, setRevision] = useState(0); // geçmişten yüklenince düzenleyiciler yeniden kurulur
  const [history, setHistory] = useState<any[] | null>(null);
  const focusSection = useRef<string | null>(null); // önizleme en son düzenlenen bölüme kayar

  const load = useCallback(async () => {
    const res = await fetch('/api/site/icerik');
    const json = await res.json().catch(() => ({}));
    if (!res.ok) { setLoadError(json.error ?? 'İçerik alınamadı'); return; }
    const list: Row[] = json.rows ?? [];
    const next: Record<string, State> = {};
    for (const k of Object.keys(SITE_DEFAULTS) as SiteKey[]) {
      const r = list.find((x) => x.key === k);
      next[k] = { value: mergeObj(SITE_DEFAULTS[k], r?.draft ?? r?.data), hasDraft: r?.draft != null, dirty: false, publishedAt: r?.published_at ?? null, customized: r?.data != null };
    }
    setRows(list);
    setCatalog(json.catalog ?? []);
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

  // Düzenlenen içeriğin anahtarı: sabit sekmede sekmenin kendisi, Yazılar/Sayfalar'da açılan öğe
  const key: string | null = tab === 'media' ? null : tab === 'articles' || tab === 'pages' ? openKey : tab;
  const cur = key && state ? state[key] : null;

  function update(k: string, value: any) {
    setState((p) => (p ? { ...p, [k]: { ...p[k], value, dirty: true } } : p));
    setMsg(null);
  }

  /** Yazı/sayfa açılır: kayıt varsa taslak/yayın, yoksa koddaki yazı (sunucudan) */
  async function openItem(k: string) {
    setMsg(null);
    focusSection.current = null;
    if (!state?.[k]) {
      const r = rows.find((x) => x.key === k);
      let def: any = null;
      if (ARTICLE_KEY_RE.test(k) && catalog.some((c) => c.key === k)) {
        setBusy(true);
        const res = await fetch(`/api/site/icerik?varsayilan=${encodeURIComponent(k)}`);
        def = (await res.json().catch(() => ({}))).data ?? null;
        setBusy(false);
      }
      const value = mergeObj(def, r?.draft ?? r?.data);
      setState((p) => ({ ...(p ?? {}), [k]: { value, hasDraft: r?.draft != null, dirty: false, publishedAt: r?.published_at ?? null, customized: r?.data != null } }));
    }
    setOpenKey(k);
  }

  function createArticle() {
    const cat = (catFilter === 'all' ? prompt('Kategori: yks, lgs ya da dil-sinav-koclugu', 'yks') : catFilter)?.trim() as ArticleCat | undefined;
    if (!cat) return;
    if (!ARTICLE_CATS.some((c) => c.slug === cat)) { alert('Kategori yks, lgs ya da dil-sinav-koclugu olmalı.'); return; }
    const title = prompt('Yazının başlığı')?.trim();
    if (!title) return;
    const slug = prompt('Adres (yalnızca küçük harf, rakam ve tire). Yayınlandıktan sonra değiştirilemez.', slugify(title))?.trim();
    if (!slug) return;
    if (!SLUG_RE.test(slug)) { alert('Adres yalnızca küçük harf, rakam ve tire içerebilir (ör. yeni-yazi).'); return; }
    const k = articleKey(cat, slug);
    if (catalog.some((c) => c.key === k) || rows.some((r) => r.key === k) || state?.[k]) { alert('Bu adreste bir yazı zaten var.'); return; }
    setState((p) => ({ ...(p ?? {}), [k]: { value: blankArticle(cat, slug, title), hasDraft: false, dirty: true, publishedAt: null, customized: false, isNew: true } }));
    setOpenKey(k);
    setMsg({ ok: true, text: 'Yeni yazı oluşturuldu. İçeriği yazıp "Taslağı kaydet" ya da "Yayınla"ya basın.' });
  }

  function createPage() {
    const title = prompt('Sayfanın adı')?.trim();
    if (!title) return;
    const slug = prompt('Adres: /sayfa/… (yalnızca küçük harf, rakam ve tire). Yayınlandıktan sonra değiştirilemez.', slugify(title))?.trim();
    if (!slug) return;
    if (!SLUG_RE.test(slug)) { alert('Adres yalnızca küçük harf, rakam ve tire içerebilir (ör. kampanya).'); return; }
    const k = pageKey(slug);
    if (rows.some((r) => r.key === k) || state?.[k]) { alert('Bu adreste bir sayfa zaten var.'); return; }
    setState((p) => ({ ...(p ?? {}), [k]: { value: blankPage(slug, title), hasDraft: false, dirty: true, publishedAt: null, customized: false, isNew: true } }));
    setOpenKey(k);
    setMsg({ ok: true, text: 'Yeni sayfa oluşturuldu. Bölümleri düzenleyip "Taslağı kaydet" ya da "Yayınla"ya basın.' });
  }

  async function post(action: 'taslak' | 'yayinla' | 'varsayilan' | 'sil') {
    if (!key || !cur) return null;
    setBusy(true); setMsg(null);
    const res = await fetch('/api/site/icerik', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, action, data: action === 'varsayilan' || action === 'sil' ? null : cur.value }),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setMsg({ ok: false, text: json.error ?? 'Kaydedilemedi' }); return null; }
    const now = json.published_at ?? json.updated_at ?? new Date().toISOString();
    // satır listesini güncelle (liste durumları ve yeniden açma için)
    setRows((p) => {
      const others = p.filter((r) => r.key !== key);
      if (action === 'sil') return others;
      const old = p.find((r) => r.key === key);
      if (action === 'taslak') return [...others, { key, data: old?.data ?? null, draft: cur.value, updated_at: now, published_at: old?.published_at ?? null }];
      return [...others, { key, data: action === 'varsayilan' ? null : cur.value, draft: null, updated_at: now, published_at: now }];
    });
    return json;
  }

  async function saveDraft() {
    if (!key || !(await post('taslak'))) return;
    setState((p) => (p && key ? { ...p, [key]: { ...p[key], dirty: false, hasDraft: true, isNew: false } } : p));
    setMsg({ ok: true, text: 'Taslak kaydedildi. Sitede henüz görünmüyor; "Önizle" ile bakıp "Yayınla" ile yayına alın.' });
  }
  async function preview() {
    if (!key) return;
    const win = window.open('about:blank', '_blank');
    if (cur?.dirty) {
      if (!(await post('taslak'))) { win?.close(); return; }
      setState((p) => (p ? { ...p, [key]: { ...p[key], dirty: false, hasDraft: true, isNew: false } } : p));
    }
    if (win) win.location.href = `/api/site/onizleme?yol=${encodeURIComponent(previewPath(key, focusSection.current))}`;
    setMsg({ ok: true, text: 'Önizleme yeni sekmede açıldı. Önizleme yalnızca sizin tarayıcınızda görünür.' });
  }
  async function publish() {
    if (!key || !confirm('Sitede herkese görünecek şekilde yayınlansın mı?')) return;
    const json = await post('yayinla');
    if (!json) return;
    setState((p) => (p ? { ...p, [key]: { ...p[key], dirty: false, hasDraft: false, publishedAt: json.published_at, customized: true, isNew: false } } : p));
    setMsg({ ok: true, text: 'Yayınlandı. Site birkaç saniye içinde güncellenir.' });
  }
  async function resetDefault() {
    if (!key || !confirm('Sitenin ilk (koddaki) hâline döndürülsün ve yayınlansın mı? Şimdiki hâli geçmişe kaydedilir.')) return;
    const json = await post('varsayilan');
    if (!json) return;
    let def: any = isFixed(key) ? SITE_DEFAULTS[key] : null;
    if (!def && ARTICLE_KEY_RE.test(key)) {
      const res = await fetch(`/api/site/icerik?varsayilan=${encodeURIComponent(key)}`);
      def = (await res.json().catch(() => ({}))).data ?? null;
    }
    setState((p) => (p ? { ...p, [key]: { value: mergeObj(def, null), dirty: false, hasDraft: false, publishedAt: json.published_at, customized: false } } : p));
    setRevision((r) => r + 1);
    setMsg({ ok: true, text: 'İlk hâline döndürüldü ve yayınlandı.' });
  }
  async function remove() {
    if (!key || !cur) return;
    if (!confirm('Kalıcı olarak silinsin mi? Bu işlem geri alınamaz (geçmişi de silinir).')) return;
    if (!cur.isNew && !(await post('sil'))) return;
    setState((p) => { if (!p) return p; const n = { ...p }; delete n[key]; return n; });
    setRows((p) => p.filter((r) => r.key !== key));
    setOpenKey(null);
    setMsg({ ok: true, text: 'Silindi.' });
  }
  async function openHistory() {
    if (!key) return;
    setHistory([]);
    const res = await fetch(`/api/site/icerik?gecmis=${encodeURIComponent(key)}`);
    const json = await res.json().catch(() => ({}));
    setHistory(res.ok ? (json.versions ?? []) : []);
    if (!res.ok) setMsg({ ok: false, text: json.error ?? 'Geçmiş alınamadı' });
  }
  async function loadVersion(v: any) {
    if (!key) return;
    let def: any = isFixed(key) ? SITE_DEFAULTS[key] : null;
    if (!def && ARTICLE_KEY_RE.test(key) && v.data == null) {
      const res = await fetch(`/api/site/icerik?varsayilan=${encodeURIComponent(key)}`);
      def = (await res.json().catch(() => ({}))).data ?? null;
    }
    update(key, mergeObj(def, v.data));
    setRevision((r) => r + 1);
    setHistory(null);
    setMsg({ ok: true, text: `${v.data == null ? 'Sitenin ilk hâli' : 'Seçtiğiniz sürüm'} düzenleyiciye yüklendi. Beğendiyseniz "Yayınla"ya basın.` });
  }

  // Yazı listesi: koddaki yazılar + panelden eklenenler (kayıtlı ya da henüz kaydedilmemiş)
  const articleList = useMemo(() => {
    const keys = new Set<string>([...catalog.map((c) => c.key), ...rows.map((r) => r.key), ...Object.keys(state ?? {})].filter((k) => ARTICLE_KEY_RE.test(k)));
    return Array.from(keys).map((k) => {
      const m = ARTICLE_KEY_RE.exec(k)!;
      const r = rows.find((x) => x.key === k);
      const s = state?.[k];
      const v = s?.value ?? r?.draft ?? r?.data;
      const code = catalog.find((c) => c.key === k);
      return {
        key: k, category: m[1], slug: m[2], title: v?.title || code?.title || m[2], code: !!code,
        hidden: !!(v?.hidden), edited: r?.data != null, draft: r?.draft != null || !!s?.dirty, unpublished: !code && r?.data == null,
      };
    }).filter((a) => catFilter === 'all' || a.category === catFilter);
  }, [catalog, rows, state, catFilter]);

  const pageList = useMemo(() => {
    const keys = new Set<string>([...rows.map((r) => r.key), ...Object.keys(state ?? {})].filter((k) => PAGE_KEY_RE.test(k)));
    return Array.from(keys).map((k) => {
      const r = rows.find((x) => x.key === k);
      const s = state?.[k];
      const v = s?.value ?? r?.draft ?? r?.data;
      return { key: k, slug: PAGE_KEY_RE.exec(k)![1], title: v?.title || k, hidden: !!v?.hidden, draft: r?.draft != null || !!s?.dirty, unpublished: r?.data == null };
    });
  }, [rows, state]);

  if (loadError) {
    return <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-[13.5px] text-amber-800">{loadError}</p>;
  }
  if (!state) return <p className="text-[13px] text-gray-500">Yükleniyor…</p>;

  const deletable = !!key && !!cur && ((PAGE_KEY_RE.test(key)) || (ARTICLE_KEY_RE.test(key) && !catalog.some((c) => c.key === key)));
  const resettable = !!key && !!cur && cur.customized && (isFixed(key) || catalog.some((c) => c.key === key));

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {TABS.map((t) => {
          const s = isFixed(t.key) ? state[t.key] : null;
          return (
            <button key={t.key} type="button" onClick={() => { setTab(t.key); setOpenKey(null); setMsg(null); focusSection.current = null; }}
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

      {(tab === 'articles' || tab === 'pages') && openKey && (
        <button type="button" onClick={() => { setOpenKey(null); setMsg(null); }} className="mb-3 flex items-center gap-1 text-[13px] text-gray-600 hover:text-gray-900">
          <IconArrowLeft size={15} /> {tab === 'articles' ? 'Yazı listesi' : 'Sayfa listesi'}
          {cur?.dirty && <span className="ml-1 text-amber-700">(bu içerikte kaydedilmemiş değişiklik var; listeye dönmek değişikliği silmez)</span>}
        </button>
      )}

      {key && cur && (
        // Üst çubuğa bitişik yapışır (sayfanın kenar boşluğu kadar yukarıda: -top-4 / -top-6)
        <div className="sticky -top-4 z-20 mb-4 flex flex-wrap items-center gap-2 rounded-b-2xl border border-t-0 border-gray-200 bg-white px-4 py-3 shadow-sm md:-top-6">
          <div className="mr-auto text-[12.5px] text-gray-500">
            {cur.dirty ? <span className="font-medium text-amber-700">Kaydedilmemiş değişiklik var</span>
              : cur.hasDraft ? <span className="font-medium text-sky-700">Yayınlanmamış taslak var</span>
              : cur.customized ? <>Yayında · {fmt(cur.publishedAt)}</>
              : isFixed(key) || catalog.some((c) => c.key === key) ? <>Sitenin ilk hâli (hiç değiştirilmedi)</> : <>Henüz yayınlanmadı</>}
          </div>
          {!cur.isNew && <button type="button" disabled={busy} onClick={openHistory} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] text-gray-600 hover:bg-gray-100 disabled:opacity-50"><IconHistory size={16} /> Geçmiş</button>}
          {resettable && <button type="button" disabled={busy} onClick={resetDefault} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] text-gray-600 hover:bg-gray-100 disabled:opacity-50"><IconRestore size={16} /> İlk hâline dön</button>}
          {deletable && <button type="button" disabled={busy} onClick={remove} className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[13px] text-red-600 hover:bg-red-50 disabled:opacity-50"><IconTrash size={16} /> Sil</button>}
          <button type="button" disabled={busy || !cur.dirty} onClick={saveDraft} className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-[13px] font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"><IconDeviceFloppy size={16} /> Taslağı kaydet</button>
          <button type="button" disabled={busy} onClick={preview} className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-[13px] font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"><IconEye size={16} /> Önizle</button>
          <button type="button" disabled={busy || (!cur.dirty && !cur.hasDraft)} onClick={publish} className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-[13px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"><IconWorldUpload size={16} /> Yayınla</button>
        </div>
      )}

      {msg && <p className={`mb-4 rounded-xl px-4 py-2.5 text-[13px] ${msg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}

      <div key={`${tab}-${openKey ?? ''}-${revision}`}>
        {tab === 'theme' && <ThemeEditor value={state.theme.value as SiteContentMap['theme']} onChange={(v) => update('theme', v)} />}
        {tab === 'header' && <HeaderEditor value={state.header.value as SiteContentMap['header']} onChange={(v) => update('header', v)} />}
        {tab === 'footer' && <FooterEditor value={state.footer.value as SiteContentMap['footer']} onChange={(v) => update('footer', v)} />}
        {tab === 'home' && <HomeEditor value={state.home.value as SiteContentMap['home']} onChange={(v) => update('home', v)} onFocusSection={(id) => { focusSection.current = id; }} />}
        {tab === 'media' && <MediaInline />}

        {tab === 'articles' && !openKey && (
          <div className="rounded-2xl border border-gray-200 bg-white">
            <div className="flex flex-wrap items-center gap-1.5 border-b border-gray-100 px-4 py-3">
              {([{ slug: 'all', label: 'Tümü' }, ...ARTICLE_CATS] as { slug: ArticleCat | 'all'; label: string }[]).map((c) => (
                <button key={c.slug} type="button" onClick={() => setCatFilter(c.slug)}
                  className={`rounded-full px-3 py-1 text-[12.5px] ${catFilter === c.slug ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{c.label}</button>
              ))}
              <button type="button" onClick={createArticle} className="ml-auto flex items-center gap-1 rounded-lg bg-gray-900 px-3 py-1.5 text-[13px] font-medium text-white"><IconPlus size={15} /> Yeni yazı</button>
            </div>
            {articleList.length === 0 && <p className="px-4 py-6 text-[13px] text-gray-500">Yazı yok.</p>}
            {articleList.map((a) => (
              <button key={a.key} type="button" disabled={busy} onClick={() => openItem(a.key)} className="flex w-full items-center gap-3 border-b border-gray-50 px-4 py-3 text-left hover:bg-gray-50">
                <span className="w-24 flex-shrink-0 text-[11.5px] font-semibold uppercase tracking-wide text-gray-400">{ARTICLE_CATS.find((c) => c.slug === a.category)?.label}</span>
                <span className={`min-w-0 flex-1 truncate text-[13.5px] ${a.hidden ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{a.title}</span>
                {a.hidden && <Badge tone="gray">Gizli</Badge>}
                {a.unpublished && <Badge tone="amber">Yayınlanmadı</Badge>}
                {!a.code && !a.unpublished && <Badge tone="violet">Yeni</Badge>}
                {a.code && a.edited && <Badge tone="emerald">Düzenlendi</Badge>}
                {a.draft && <Badge tone="sky">Taslak</Badge>}
              </button>
            ))}
          </div>
        )}
        {tab === 'articles' && openKey && cur && <ArticleEditor value={cur.value} onChange={(v) => update(openKey, v)} />}

        {tab === 'pages' && !openKey && (
          <div className="rounded-2xl border border-gray-200 bg-white">
            <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3">
              <p className="text-[12.5px] text-gray-500">Ana sayfadaki bölümlerle kurulan yeni sayfalar. Adres: /sayfa/…</p>
              <button type="button" onClick={createPage} className="ml-auto flex items-center gap-1 rounded-lg bg-gray-900 px-3 py-1.5 text-[13px] font-medium text-white"><IconPlus size={15} /> Yeni sayfa</button>
            </div>
            {pageList.length === 0 && <p className="px-4 py-6 text-[13px] text-gray-500">Henüz sayfa yok. &quot;Yeni sayfa&quot; ile ekleyin.</p>}
            {pageList.map((pg) => (
              <button key={pg.key} type="button" onClick={() => openItem(pg.key)} className="flex w-full items-center gap-3 border-b border-gray-50 px-4 py-3 text-left hover:bg-gray-50">
                <span className={`min-w-0 flex-1 truncate text-[13.5px] ${pg.hidden ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{pg.title}</span>
                <span className="text-[12px] text-gray-400">/sayfa/{pg.slug}</span>
                {pg.hidden && <Badge tone="gray">Gizli</Badge>}
                {pg.unpublished && <Badge tone="amber">Yayınlanmadı</Badge>}
                {pg.draft && <Badge tone="sky">Taslak</Badge>}
              </button>
            ))}
          </div>
        )}
        {tab === 'pages' && openKey && cur && <PageEditor value={cur.value} onChange={(v) => update(openKey, v)} onFocusSection={(id) => { focusSection.current = id; }} />}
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

function Badge({ tone, children }: { tone: 'gray' | 'amber' | 'violet' | 'emerald' | 'sky'; children: React.ReactNode }) {
  const cls = { gray: 'bg-gray-100 text-gray-600', amber: 'bg-amber-50 text-amber-700', violet: 'bg-violet-50 text-violet-700', emerald: 'bg-emerald-50 text-emerald-700', sky: 'bg-sky-50 text-sky-700' }[tone];
  return <span className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${cls}`}>{children}</span>;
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
