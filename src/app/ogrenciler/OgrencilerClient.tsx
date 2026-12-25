'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useExamFilter } from '@/lib/exam-filter-context';
import type { Student } from '@/types/database';
import { IconArchive, IconPlus, IconUsers, IconX, IconSparkles, IconTrash } from '@tabler/icons-react';
import { createClient } from '@/lib/supabase/client';
import { PageHero } from '@/components/ui/PageHero';
import {
  ListToolbar, matchesQuery, toolbarSelectCls,
} from '@/components/StudentCard';
import { avatarColor, initials, trackPill } from '@/lib/ui-colors';
import { IconChevronRight } from '@tabler/icons-react';
import { SortHeader, cmpText } from '@/components/SortHeader';


const STATUS_MAP: Record<string, { label: string; className: string }> = {
  aktif: { label: 'Aktif', className: 'bg-[var(--success-soft)] text-[var(--success)]' },
  gorusme_bekliyor: { label: 'Görüşme yok', className: 'bg-[var(--accent-soft)] text-[var(--accent-dark)]' },
  analiz_eksik: { label: 'Analiz yok', className: 'bg-[var(--danger-soft)] text-[var(--danger)]' },
  dikkat: { label: 'Dikkat', className: 'bg-[var(--danger-soft)] text-[var(--danger)]' },
  pasif: { label: 'Arşiv', className: 'bg-[var(--paper)] text-[var(--ink-muted)]' },
};



type SortKey = 'ad' | 'ad_desc' | 'soyad' | 'sinif' | 'sinif_desc' | 'kurum' | 'kurum_desc' | 'hesap_var' | 'hesap_yok'
  | 'dogum' | 'gorusme_yeni' | 'gorusme_eski';

// Liste başlığına tıklama: her sütunun [ilk tıklama, ikinci tıklama] sıralaması
type ListCol = 'ad' | 'sinif' | 'kurum' | 'hesap';
const COL_SORTS: Record<ListCol, [SortKey, SortKey]> = {
  ad: ['ad', 'ad_desc'], sinif: ['sinif', 'sinif_desc'], kurum: ['kurum', 'kurum_desc'], hesap: ['hesap_var', 'hesap_yok'],
};
const DESC_KEYS: SortKey[] = ['ad_desc', 'sinif_desc', 'kurum_desc', 'hesap_yok'];

type ListedStudent = Student & {
  birth_date?: string | null;
  last_meeting_at?: string | null;
  sinif_sube?: string | null;
  is_intern_student?: boolean;
  responsible_coach_other_name?: string | null;
  is_sample?: boolean;
};

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'ad', label: 'Ada göre (A-Z)' },
  { value: 'ad_desc', label: 'Ada göre (Z-A)' },
  { value: 'kurum', label: 'Kuruma göre (A-Z)' },
  { value: 'kurum_desc', label: 'Kuruma göre (Z-A)' },
  { value: 'soyad', label: 'Soyada göre (A-Z)' },
  { value: 'sinif', label: 'Sınıfa göre' },
  { value: 'sinif_desc', label: 'Sınıfa göre (tersten)' },
  { value: 'hesap_var', label: 'Hesabı açık olanlar önce' },
  { value: 'hesap_yok', label: 'Hesabı olmayanlar önce' },
  { value: 'dogum', label: 'Doğum tarihine göre' },
  { value: 'gorusme_yeni', label: 'Son görüşme (yeniden eskiye)' },
  { value: 'gorusme_eski', label: 'Son görüşme (eskiden yeniye)' },
];

type AccResult = {
  id: string; name: string; status: 'olusturuldu' | 'baglandi' | 'atlandi';
  reason?: string; username?: string; password?: string;
};

function getSoyad(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  return parts[parts.length - 1] ?? '';
}

// staffMode: kurum personeli (öğrenci ekleme, hesap açma ve arşiv düğmeleri kapalı)
export function OgrencilerClient({ students, archiveMode, staffMode = false }: { students: ListedStudent[]; archiveMode: boolean; staffMode?: boolean }) {
  const [accBusy, setAccBusy] = useState(false);
  const [accMsg, setAccMsg] = useState<string | null>(null);
  const [accResults, setAccResults] = useState<AccResult[] | null>(null);
  const [accFilter, setAccFilter] = useState<'' | 'var' | 'yok'>('');
  const router = useRouter();

  // Hesabı olan öğrencinin şifresini ilk şifreye döndürür (öğrenci unuttuysa)
  async function resetPassword(r: AccResult) {
    if (!window.confirm(`${r.name} adlı öğrencinin şifresi ilk şifreye (telefonun son 4 hanesi + doğum yılı) döndürülsün mü?`)) return;
    const res = await fetch('/api/ogrenci/hesap-olustur', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId: r.id, reset: true }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) { window.alert(json.error ?? 'Şifre sıfırlanamadı.'); return; }
    setAccResults((cur) => cur?.map((x) => x.id === r.id
      ? { ...x, password: json.password, reason: 'Şifre ilk şifreye döndürüldü; ilk girişte değiştirmesi istenecek' }
      : x) ?? null);
  }

  // Henüz giriş hesabı olmayan öğrenciler için hesap oluşturur (telefon + doğum tarihi gerekir).
  async function createStudentAccounts() {
    if (!window.confirm('Giriş hesabı olmayan öğrencilerin hesapları oluşturulsun mu?\nKullanıcı adı: telefon · İlk şifre: telefonun son 4 hanesi + doğum yılı')) return;
    setAccBusy(true);
    setAccMsg(null);
    setAccResults(null);
    try {
      const res = await fetch('/api/ogrenci/hesap-olustur', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ all: true }),
      });
      const json = await res.json();
      if (!res.ok) { setAccMsg(json.error ?? 'Hesaplar oluşturulamadı.'); return; }
      const results: AccResult[] = json.results ?? [];
      if (!results.length) setAccMsg('Hesabı olmayan öğrenciniz yok; herkesin hesabı açık.');
      setAccResults(results);
      if (results.some((r) => r.status !== 'atlandi')) router.refresh(); // listedeki hesap durumu güncellensin
    } catch {
      setAccMsg('Bağlantı hatası, tekrar deneyin.');
    } finally {
      setAccBusy(false);
    }
  }

  const { matchesFilter } = useExamFilter();
  const [sinifFilter, setSinifFilter] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('ad');
  const [query, setQuery] = useState('');

  const examFiltered = useMemo(
    () => students.filter((s) => matchesFilter(s)),
    [students, matchesFilter]
  );

  const availableSiniflar = useMemo(() => {
    const set = new Set<string>();
    examFiltered.forEach((s) => {
      if (s.sinif_sube && s.sinif_sube.trim()) set.add(s.sinif_sube.trim());
    });
    return Array.from(set).sort();
  }, [examFiltered]);

  const filtered = useMemo(() => {
    const list = examFiltered.filter((s) =>
      (!sinifFilter || s.sinif_sube === sinifFilter)
      && (!accFilter || (accFilter === 'var') === !!s.profile_id)
      && matchesQuery(s.full_name, query));

    const sorted = [...list].sort((a, b) => {
      switch (sortKey) {
        case 'ad':
          return a.full_name.localeCompare(b.full_name, 'tr');
        case 'soyad':
          return getSoyad(a.full_name).localeCompare(getSoyad(b.full_name), 'tr');
        case 'ad_desc':
          return b.full_name.localeCompare(a.full_name, 'tr');
        case 'sinif':
        case 'sinif_desc':
          return cmpText(a.sinif_sube, b.sinif_sube, sortKey === 'sinif' ? 'asc' : 'desc') || a.full_name.localeCompare(b.full_name, 'tr');
        case 'kurum':
        case 'kurum_desc':
          return cmpText(a.kurum, b.kurum, sortKey === 'kurum' ? 'asc' : 'desc') || a.full_name.localeCompare(b.full_name, 'tr');
        case 'hesap_var':
        case 'hesap_yok':
          return (Number(!!b.profile_id) - Number(!!a.profile_id)) * (sortKey === 'hesap_var' ? 1 : -1) || a.full_name.localeCompare(b.full_name, 'tr');
        case 'dogum':
          if (!a.birth_date && !b.birth_date) return 0;
          if (!a.birth_date) return 1;
          if (!b.birth_date) return -1;
          return a.birth_date.localeCompare(b.birth_date);
        case 'gorusme_yeni':
          if (!a.last_meeting_at && !b.last_meeting_at) return 0;
          if (!a.last_meeting_at) return 1;
          if (!b.last_meeting_at) return -1;
          return b.last_meeting_at.localeCompare(a.last_meeting_at);
        case 'gorusme_eski':
          if (!a.last_meeting_at && !b.last_meeting_at) return 0;
          if (!a.last_meeting_at) return -1;
          if (!b.last_meeting_at) return 1;
          return a.last_meeting_at.localeCompare(b.last_meeting_at);
        default:
          return 0;
      }
    });

    return sorted;
  }, [examFiltered, sinifFilter, accFilter, query, sortKey]);

  // Başlığa tıklama (geniş ekran); sağ üstteki sıralama kutusu aynı ayarı gösterir (telefonda başlık yok)
  const sortCol = (Object.keys(COL_SORTS) as ListCol[]).find((c) => COL_SORTS[c].includes(sortKey)) ?? null;
  const sortDir = DESC_KEYS.includes(sortKey) ? 'desc' : 'asc';
  const onSort = (col: ListCol) => { const [first, second] = COL_SORTS[col]; setSortKey(sortKey === first ? second : first); };
  const head = (col: ListCol, label: string) => <SortHeader label={label} active={sortCol === col} dir={sortDir} onClick={() => onSort(col)} />;

  return (
    <div className="mx-auto max-w-5xl">
      <PageHero
        theme="sky"
        icon={<IconUsers size={22} />}
        title={archiveMode ? 'Arşivdeki öğrenciler' : 'Öğrenciler'}
        subtitle={archiveMode ? `${examFiltered.length} arşivde öğrenci` : `${examFiltered.length} aktif öğrenci`}
        actions={archiveMode ? (
          <Link
            href="/ogrenciler"
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--paper)]"
          >
            Öğrencilere dön
          </Link>
        ) : staffMode ? null : (
          <>
            <button
              type="button"
              onClick={createStudentAccounts}
              disabled={accBusy}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--paper)] disabled:opacity-60"
            >
              {accBusy ? 'Oluşturuluyor...' : 'Öğrenci Hesapları Oluştur'}
            </button>
            <Link
              href="/ogrenciler?arsiv=1"
              className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3.5 py-2 text-[13px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--paper)]"
            >
              <IconArchive size={15} />
              Arşivden Öğrenci Al
            </Link>
            <Link
              href="/ogrenciler/yeni"
              className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#1B4A8A] to-[#2A5CA8] px-3.5 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              <IconPlus size={15} />
              Öğrenci ekle
            </Link>
          </>
        )}
      />

      {accMsg && (
        <p className="mb-4 rounded-lg border border-[var(--border)] bg-[var(--paper)] px-3.5 py-2 text-[13px] text-[var(--ink)]">{accMsg}</p>
      )}
      {accResults && accResults.length > 0 && (
        <div className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3.5 text-[13px] text-[var(--ink)]">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-semibold">
              {accResults.filter((r) => r.status === 'olusturuldu').length} hesap oluşturuldu
              {accResults.some((r) => r.status === 'baglandi') && `, ${accResults.filter((r) => r.status === 'baglandi').length} mevcut hesaba bağlandı`}
              {accResults.some((r) => r.status === 'atlandi') && `, ${accResults.filter((r) => r.status === 'atlandi').length} atlandı`}
            </span>
            <button type="button" onClick={() => setAccResults(null)} className="text-gray-400 hover:text-gray-600" aria-label="Kapat"><IconX size={16} /></button>
          </div>
          <p className="mb-2 text-[12px] text-[var(--ink-muted)]">Giriş adresi: kocdefterim.com.tr/giris/ogrenci · Bu bilgileri öğrencilere iletin.</p>
          <ul className="space-y-1.5">
            {accResults.map((r) => (
              <li key={r.id} className={`rounded-lg px-3 py-2 ${r.status === 'olusturuldu' ? 'bg-emerald-50' : r.status === 'baglandi' ? 'bg-sky-50' : 'bg-amber-50'}`}>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <Link href={`/ogrenciler/${r.id}`} className="font-semibold hover:underline">{r.name}</Link>
                  <span className={`text-[11.5px] font-semibold ${r.status === 'olusturuldu' ? 'text-emerald-700' : r.status === 'baglandi' ? 'text-sky-700' : 'text-amber-700'}`}>
                    {r.status === 'olusturuldu' ? 'hesap açıldı' : r.status === 'baglandi' ? 'mevcut hesaba bağlandı' : 'atlandı'}
                  </span>
                  {r.username && <span className="text-[12px]">Kullanıcı adı: <b>{r.username}</b></span>}
                  {r.password && <span className="text-[12px]">İlk şifre: <b>{r.password}</b></span>}
                  {r.status === 'baglandi' && !r.password && (
                    <button type="button" onClick={() => resetPassword(r)} className="rounded-md border border-sky-200 bg-white px-2 py-0.5 text-[11.5px] font-medium text-sky-700 hover:bg-sky-100">
                      İlk şifreye sıfırla
                    </button>
                  )}
                </div>
                {r.reason && <div className="mt-0.5 text-[12px] text-[var(--ink-muted)]">{r.reason}</div>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!staffMode && !archiveMode && <SampleStudentBox hasSample={students.some((s) => s.is_sample)} empty={students.length === 0} />}

      <ListToolbar query={query} onQuery={setQuery}>
        {availableSiniflar.length > 0 && (
          <select value={sinifFilter} onChange={(e) => setSinifFilter(e.target.value)} className={toolbarSelectCls}>
            <option value="">Tüm sınıflar</option>
            {availableSiniflar.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        )}
        {!staffMode && (
          <select value={accFilter} onChange={(e) => setAccFilter(e.target.value as '' | 'var' | 'yok')} className={toolbarSelectCls}>
            <option value="">Hesap: tümü</option>
            <option value="var">Hesabı açık olanlar</option>
            <option value="yok">Hesabı olmayanlar</option>
          </select>
        )}
        <select value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)} className={toolbarSelectCls}>
          {SORT_OPTIONS.filter((o) => !staffMode || !o.value.startsWith('hesap')).map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </ListToolbar>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] py-20">
          <IconUsers size={32} className="text-gray-300" />
          <p className="text-[13px] text-[var(--ink-muted)]">
            {archiveMode && !query ? 'Arşivde öğrenci yok.' : 'Bu filtrede öğrenci yok.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
          <div className="hidden grid-cols-[minmax(0,2.2fr)_90px_minmax(0,1.6fr)_110px_24px] gap-3 border-b border-[var(--border)] bg-[var(--paper)] px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-wide text-[var(--ink-muted)] md:grid">
            {head('ad', 'Öğrenci')}{head('sinif', 'Sınıf')}{head('kurum', 'Kurum')}{staffMode ? <span>Durum</span> : head('hesap', 'Hesap')}<span />
          </div>
          <ul className="divide-y divide-[var(--border)]">
            {filtered.map((s) => {
              const tp = trackPill(s.track);
              const st = s.status && s.status !== 'aktif' ? STATUS_MAP[s.status] ?? null : null;
              return (
                <li key={s.id}>
                  <Link href={`/ogrenciler/${s.id}`}
                    className={`group grid grid-cols-[minmax(0,1fr)_20px] items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[var(--accent-soft)]/50 md:grid-cols-[minmax(0,2.2fr)_90px_minmax(0,1.6fr)_110px_24px] ${s.status === 'pasif' ? 'opacity-70' : ''}`}>
                    <span className="flex min-w-0 items-center gap-3">
                      <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-[12.5px] font-bold ${avatarColor(s.id)}`}>{initials(s.full_name)}</span>
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-semibold text-[var(--ink)]">{s.full_name}</span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11.5px] text-[var(--ink-muted)]">
                          {tp && <span className={`rounded-md px-1.5 py-px text-[10.5px] font-semibold ${tp.cls}`}>{tp.label}</span>}
                          <span className="md:hidden">{[s.sinif_sube, s.kurum].filter(Boolean).join(' · ')}</span>
                          {s.is_sample && <span className="rounded-full bg-[#E6F7F7] px-2 py-px text-[10.5px] font-semibold text-[#0B7076]">Örnek</span>}
                          {s.is_intern_student && (
                            <span className="rounded-full bg-amber-100 px-2 py-px text-[10.5px] font-medium text-amber-700">
                              Stajyer{s.responsible_coach_other_name ? `: ${s.responsible_coach_other_name}` : ''}
                            </span>
                          )}
                          {st && <span className={`rounded-full px-2 py-px text-[10.5px] font-medium md:hidden ${st.className}`}>{st.label}</span>}
                        </span>
                      </span>
                    </span>
                    <span className="hidden truncate text-[13px] text-[var(--ink)] md:block">{s.sinif_sube || '–'}</span>
                    <span className="hidden truncate text-[13px] text-[var(--ink-muted)] md:block">{s.kurum || '–'}</span>
                    <span className="hidden md:block">
                      {st ? (
                        <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-medium ${st.className}`}>{st.label}</span>
                      ) : staffMode ? (
                        <span className="text-[12.5px] text-[var(--ink-muted)]">Aktif</span>
                      ) : s.profile_id ? (
                        <span className="rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--success)]">Açık</span>
                      ) : (
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11.5px] font-medium text-gray-500">Yok</span>
                      )}
                    </span>
                    <IconChevronRight size={17} className="text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

// Örnek öğrenci (supabase/ornek_ogrenci.sql): sistemi tanımak için dolu verili bir öğrenci ekle / kaldır
function SampleStudentBox({ hasSample, empty }: { hasSample: boolean; empty: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  // Sunucuda da aynı görünsün diye başta gösterilir; tarayıcıda "gizle" seçildiyse hemen kapanır
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    try { if (localStorage.getItem('kd:sample-hint-hidden') === '1') setHidden(true); } catch {}
  }, []);

  async function create() {
    setBusy(true); setErr(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (createClient() as any).rpc('create_sample_student');
    setBusy(false);
    if (error) { setErr(/create_sample_student/i.test(error.message) ? 'Örnek öğrenci henüz etkin değil (supabase/ornek_ogrenci.sql çalıştırılmalı).' : error.message); return; }
    router.push(`/ogrenciler/${data}`);
  }
  async function remove() {
    if (!confirm('Örnek öğrenci ve tüm örnek kayıtları silinsin mi?')) return;
    setBusy(true); setErr(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (createClient() as any).rpc('delete_sample_student');
    setBusy(false);
    if (error) { setErr(error.message); return; }
    router.refresh();
  }

  if (hasSample) {
    return (
      <div className="mb-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-[#C5EEEE] bg-[#E6F7F7] px-4 py-3 text-[13px] text-[#0B595E] sm:grid-cols-[auto_minmax(0,1fr)_auto]">
        <IconSparkles size={18} className="flex-shrink-0" />
        <span className="min-w-0 flex-1">Listede bir <b>örnek öğrenci</b> var. Sistemi tanıdıktan sonra silebilirsiniz.</span>
        <button type="button" disabled={busy} onClick={remove}
          className="col-start-2 flex w-fit items-center gap-1 rounded-lg border border-[#94DEDE] bg-white px-3 py-1.5 text-[12.5px] font-semibold text-[#0B7076] hover:bg-[#F3FBFB] disabled:opacity-50 sm:col-start-3">
          <IconTrash size={14} /> {busy ? 'Siliniyor…' : 'Örnek öğrenciyi sil'}
        </button>
        {err && <p className="col-span-full text-[12px] text-[var(--danger)]">{err}</p>}
      </div>
    );
  }
  if (hidden && !empty) return null;
  return (
    <div className="mb-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-[13px] leading-relaxed text-[var(--ink)] sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:items-center">
      <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#1B4A8A] to-[#0FA3A8] text-white"><IconSparkles size={18} /></span>
      <span className="min-w-0 flex-1">
        <b>Sistemi örnek bir öğrenciyle tanıyın.</b>
        <span className="block text-[12px] text-[var(--ink-muted)]">Görüşmeler, denemeler, haftalık program, günlükler ve konu ilerleyişi dolu bir öğrenci eklenir; istediğinizde silersiniz.</span>
      </span>
      <button type="button" disabled={busy} onClick={create}
        className="col-span-2 col-start-2 row-start-2 w-fit rounded-lg bg-[var(--accent)] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[var(--accent-dark)] disabled:opacity-50 sm:col-span-1 sm:col-start-3 sm:row-start-1">
        {busy ? 'Ekleniyor…' : 'Örnek öğrenci ekle'}
      </button>
      {!empty && (
        <button type="button" aria-label="Gizle" title="Bir daha gösterme"
          onClick={() => { setHidden(true); try { localStorage.setItem('kd:sample-hint-hidden', '1'); } catch {} }}
          className="col-start-3 row-start-1 -mr-2 -mt-2 grid h-9 w-9 place-items-center text-[var(--ink-muted)] hover:text-[var(--ink)] sm:col-start-4 sm:mt-0"><IconX size={16} /></button>
      )}
      {err && <p className="col-span-full text-[12px] text-[var(--danger)]">{err}</p>}
    </div>
  );
}
