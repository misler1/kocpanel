'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */
import { answerSheets } from '@/lib/answer-pattern';
import { Fragment, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  IconPlus, IconChartBar, IconEdit, IconTrash, IconChevronDown, IconChevronUp,
  IconArrowsRightLeft, IconX, IconSparkles, IconLoader2, IconUpload, IconPrinter,
  IconArrowUp, IconArrowDown, IconEqual, IconCheck, IconSend,
} from '@tabler/icons-react';
import { PageHero } from '@/components/ui/PageHero';
import { AnalysisView, type StudentAnalysisView } from '@/components/exam/AnalysisView';
import { useExamFilter } from '@/lib/exam-filter-context';
import { ERROR_TYPES, ERROR_LABEL } from '@/lib/exam-error-types';
import { TYT_SUBJECTS, AYT_SUBJECTS, LGS_SUBJECTS, calcNetYKS, calcNetLGS, type SubjectDef } from './examConstants';


const TYPE_BADGE: Record<string, string> = {
  TYT: 'bg-blue-50 text-blue-700',
  AYT: 'bg-purple-50 text-purple-700',
  LGS: 'bg-teal-50 text-teal-700',
};

// ─── Ders renk paleti: her ders sıraya göre sabit bir renk alır ──
const SUBJECT_PALETTE = [
  { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
  { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', dot: 'bg-purple-500' },
  { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', dot: 'bg-teal-500' },
  { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500' },
  { bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200', dot: 'bg-pink-500' },
  { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', dot: 'bg-indigo-500' },
  { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
];
function subjectColor(index: number) {
  return SUBJECT_PALETTE[index % SUBJECT_PALETTE.length];
}

const norm = (s: string) => (s ?? '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();

function scoreColor(net: number, max: number) {
  const pct = (net / max) * 100;
  if (pct >= 70) return { text: 'text-emerald-700' };
  if (pct >= 45) return { text: 'text-amber-700' };
  return { text: 'text-red-600' };
}

function getSubjectNet(result: any, examType: string): number {
  if (!result) return 0;
  const d = Number(result.dogru) || 0;
  const y = Number(result.yanlis) || 0;
  return examType === 'LGS' ? calcNetLGS(d, y) : calcNetYKS(d, y);
}

// ── Sıralama sütunları (PDF'te hangileri varsa o sütunlar açılır) ──
const RANK_COLS: { key: string; label: string; katilimci?: string }[] = [
  { key: 'genel', label: 'Genel', katilimci: 'genel' },
  { key: 'il', label: 'İl' },
  { key: 'ilce', label: 'İlçe' },
  { key: 'kurum', label: 'Kurum', katilimci: 'kurum' },
  { key: 'sube', label: 'Şube', katilimci: 'sube' },
  { key: 'sinif', label: 'Sınıf', katilimci: 'sinif' },
  { key: 'osym23', label: 'ÖSYM 23' },
  { key: 'osym24', label: 'ÖSYM 24' },
  { key: 'osym25', label: 'ÖSYM 25' },
];
const fmtNum = (n: number) => n.toLocaleString('tr-TR');
const fmtAvg = (n: number) => (Math.round(n * 100) / 100).toFixed(2).replace('.', ',');

// Netin altında küçük, silik "ort." satırı (genel ortalamanın üstünde ▲ / altında ▼)
function AvgHint({ value, avg }: { value: number; avg: number | null | undefined }) {
  if (avg === null || avg === undefined || !Number.isFinite(Number(avg))) return null;
  const a = Number(avg);
  return (
    <div className="text-[9px] font-normal leading-tight text-gray-400">
      ort. {fmtAvg(a)}{' '}
      {value > a && <span className="text-emerald-400">▲</span>}
      {value < a && <span className="text-red-300">▼</span>}
    </div>
  );
}

function subjectsFor(examType: string): SubjectDef[] {
  return examType === 'TYT' ? TYT_SUBJECTS : examType === 'AYT' ? AYT_SUBJECTS : LGS_SUBJECTS;
}

// Bir önceki değere göre yükseldi / düştü / aynı kaldı okunu döndürür.
// Yükseliş: yeşil yukarı ok · Düşüş: kırmızı aşağı ok · Aynı: açık mor eşittir
function TrendIcon({ current, previous }: { current: number; previous: number | null | undefined }) {
  if (previous === null || previous === undefined) return null;
  if (current > previous) return <IconArrowUp size={13} stroke={2.5} className="text-emerald-500" />;
  if (current < previous) return <IconArrowDown size={13} stroke={2.5} className="text-red-500" />;
  return <IconEqual size={13} stroke={2.5} className="text-purple-300" />;
}

type SortKey = string; // 'name' | 'net' | 'puan' | 'puan_say' | 'puan_ea' | 'puan_soz' | `subj:<key>:net|dogru|yanlis`

function sortValue(e: any, key: SortKey): number | string {
  if (key === 'name') return e.students?.full_name ?? '';
  if (key === 'date') return e.exam_date ?? '';
  if (key === 'net') return e.net_score ?? 0;
  if (key === 'puan') return e.tyt_puan ?? e.lgs_puan ?? -1; // puanı girilmemiş olan sonda
  if (key === 'puan_say') return e.say_puan ?? 0;
  if (key === 'puan_ea') return e.ea_puan ?? 0;
  if (key === 'puan_soz') return e.soz_puan ?? 0;
  if (key.startsWith('subj:')) {
    const [, subj, field] = key.split(':');
    const r = e.subject_results?.[subj];
    if (field === 'net') return getSubjectNet(r, e.exam_type);
    if (field === 'dogru') return Number(r?.dogru) || 0;
    if (field === 'yanlis') return Number(r?.yanlis) || 0;
  }
  return 0;
}

interface Props {
  initialExams: any[];
  students: any[];
  initialFilter?: string;
}

interface ExamGroup {
  key: string;
  examType: string;
  examName: string;
  date: string;
  rows: any[];
}

// readOnly: belletmen denemeleri yalnızca görür ve analiz eder (giriş/yükleme düğmeleri kapalı; veritabanı da yazmaya izin vermez)
export function DenemelerClient({ initialExams, students, initialFilter, readOnly = false }: Props & { readOnly?: boolean }) {
  const supabase = createClient();
  const { matchesFilter } = useExamFilter();

  const [exams, setExams] = useState<any[]>(initialExams);
  useEffect(() => {
    setExams(initialExams);
  }, [initialExams]);
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'TYT' | 'AYT' | 'LGS'>('ALL');
  const [sinifFilter, setSinifFilter] = useState('');
  const [denemeFilter, setDenemeFilter] = useState(''); // `${type}|${normName}`
  const [studentIds, setStudentIds] = useState<Set<string>>(
    () => new Set(initialFilter ? [initialFilter] : [])
  );
  useEffect(() => {
    setStudentIds(new Set(initialFilter ? [initialFilter] : []));
  }, [initialFilter]);
  const [showStudentPicker, setShowStudentPicker] = useState(false);
  const studentPickerRef = useRef<HTMLDivElement>(null);
  const studentPickerButtonRef = useRef<HTMLButtonElement>(null);
  const studentPickerId = useId();

  useEffect(() => {
    if (!showStudentPicker) return;
    function onOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !studentPickerRef.current?.contains(event.target)) {
        setShowStudentPicker(false);
      }
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setShowStudentPicker(false);
      if (event.target instanceof Node && studentPickerRef.current?.contains(event.target)) {
        studentPickerButtonRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', onOutsidePress, true);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('pointerdown', onOutsidePress, true);
      document.removeEventListener('keydown', onEscape);
    };
  }, [showStudentPicker]);

  const [manualOpen, setManualOpen] = useState<Record<string, boolean>>({});
  const [groupSort, setGroupSort] = useState<Record<string, { key: SortKey; dir: 'asc' | 'desc' }>>({});

  const [deletingId, setDeletingId] = useState<string | null>(null);
  // Deneme (grup) düzeltme / silme
  const [renameTarget, setRenameTarget] = useState<{ ids: string[]; name: string; newName: string; examType: string; date: string; newDate: string; mixedDates: boolean } | null>(null);
  const [deleteGroupTarget, setDeleteGroupTarget] = useState<{ ids: string[]; name: string; examType: string } | null>(null);
  const [groupBusy, setGroupBusy] = useState(false);
  const [questionExam, setQuestionExam] = useState<any | null>(null); // kazanım (konu) analizi penceresi
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfMsg, setPdfMsg] = useState<{ ok: boolean; text: string } | null>(null);
  // Ek bilgi PDF'inde otomatik eşleşmeyen adlar: kullanıcı sistemdeki öğrenciyi seçer
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfUnmatched, setPdfUnmatched] = useState<{ rawName: string; suggestId: string | null }[]>([]);
  const [pdfFree, setPdfFree] = useState<{ id: string; full_name: string; inExam: boolean }[]>([]);
  const [pdfChoice, setPdfChoice] = useState<Record<string, string>>({});
  const [groupError, setGroupError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedCompareIds, setSelectedCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const MAX_COMPARE = 10; // sunucudaki MAX_ANALYSIS_EXAMS ile aynı

  // ── Filtre zinciri: tür → sınıf → deneme adı → öğrenci ──
  const afterTopbar = useMemo(() => exams.filter((e) => matchesFilter(e.students)), [exams, matchesFilter]);
  const afterType = useMemo(
    () => (typeFilter === 'ALL' ? afterTopbar : afterTopbar.filter((e) => e.exam_type === typeFilter)),
    [afterTopbar, typeFilter]
  );

  const candidateStudents = useMemo(
    () => students.filter((s: any) => matchesFilter(s) && (!sinifFilter || s.sinif_sube === sinifFilter)),
    [students, matchesFilter, sinifFilter]
  );

  const afterSinif = useMemo(
    () => (sinifFilter ? afterType.filter((e) => e.students?.sinif_sube === sinifFilter) : afterType),
    [afterType, sinifFilter]
  );

  // Deneme adı seçenekleri (öğrenci filtresinden bağımsız, tür+sınıfa göre)
  const denemeOptions = useMemo(() => {
    const map = new Map<string, { key: string; label: string; date: string }>();
    afterSinif.forEach((e) => {
      const key = `${e.exam_type}|${norm(e.exam_name)}`;
      const existing = map.get(key);
      if (!existing || e.exam_date > existing.date) {
        map.set(key, { key, label: `${e.exam_name} (${e.exam_type})`, date: e.exam_date });
      }
    });
    return Array.from(map.values()).sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [afterSinif]);

  const afterDeneme = useMemo(
    () => (denemeFilter ? afterSinif.filter((e) => `${e.exam_type}|${norm(e.exam_name)}` === denemeFilter) : afterSinif),
    [afterSinif, denemeFilter]
  );

  const afterStudents = useMemo(
    () => (studentIds.size > 0 ? afterDeneme.filter((e) => studentIds.has(e.student_id)) : afterDeneme),
    [afterDeneme, studentIds]
  );

  const availableSiniflar = useMemo(
    () =>
      Array.from(
        new Set(students.filter((s: any) => matchesFilter(s)).map((s: any) => s.sinif_sube).filter(Boolean))
      ).sort(),
    [students, matchesFilter]
  );

  // ── Gruplama: aynı deneme adı + sınav türü tek grup ──
  const groups: ExamGroup[] = useMemo(() => {
    const map = new Map<string, ExamGroup>();
    afterStudents.forEach((e) => {
      const key = `${e.exam_type}|${norm(e.exam_name)}`;
      if (!map.has(key)) {
        map.set(key, { key, examType: e.exam_type, examName: e.exam_name, date: e.exam_date, rows: [] });
      }
      const g = map.get(key)!;
      g.rows.push(e);
      if (e.exam_date > g.date) g.date = e.exam_date;
    });
    return Array.from(map.values()).sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [afterStudents]);

  // ── Tek öğrenci seçiliyse: o öğrencinin denemeleri alt alta (sınav türüne göre bir tablo) ──
  const singleStudent = studentIds.size === 1;
  const studentGroups: ExamGroup[] = useMemo(() => {
    if (!singleStudent) return [];
    const map = new Map<string, ExamGroup>();
    afterStudents.forEach((e) => {
      const key = `student|${e.exam_type}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          examType: e.exam_type,
          examName: e.students?.full_name ?? 'Öğrenci',
          date: e.exam_date,
          rows: [],
        });
      }
      const g = map.get(key)!;
      g.rows.push(e);
      if (e.exam_date > g.date) g.date = e.exam_date;
    });
    return Array.from(map.values()).sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [afterStudents, singleStudent]);

  function isGroupOpen(key: string, index: number) {
    if (key in manualOpen) return manualOpen[key];
    return index === 0; // en güncel deneme varsayılan açık
  }
  function toggleGroup(key: string, currentlyOpen: boolean) {
    setManualOpen((prev) => ({ ...prev, [key]: !currentlyOpen }));
  }

  // Varsayılan sıralama: öğrencinin denemeleri tarihe göre; bir denemenin öğrencileri puana göre (yüksekten düşüğe).
  // AYT'de puan türü öğrenciden öğrenciye değiştiği (SAY/EA/SÖZ) için toplam nete göre.
  function defaultSort(key: string, examType?: string): { key: SortKey; dir: 'asc' | 'desc' } {
    if (key.startsWith('student|')) return { key: 'date', dir: 'desc' };
    return { key: examType === 'AYT' ? 'net' : 'puan', dir: 'desc' };
  }
  function getSort(key: string, examType?: string): { key: SortKey; dir: 'asc' | 'desc' } {
    return groupSort[key] ?? defaultSort(key, examType);
  }
  function setSort(key: string, sortKey: SortKey, dir?: 'asc' | 'desc') {
    setGroupSort((prev) => ({ ...prev, [key]: { key: sortKey, dir: dir ?? prev[key]?.dir ?? 'asc' } }));
  }
  function toggleDir(key: string, examType?: string) {
    setGroupSort((prev) => {
      const cur = prev[key] ?? defaultSort(key, examType);
      return { ...prev, [key]: { key: cur.key, dir: cur.dir === 'asc' ? 'desc' : 'asc' } };
    });
  }

  function toggleCompareSelect(id: string) {
    setSelectedCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, id];
    });
  }
  function exitCompareMode() {
    setCompareMode(false);
    setSelectedCompareIds([]);
  }
  const compareExams = exams.filter((e) => selectedCompareIds.includes(e.id));

  async function handleToggleAnalysis(exam: any) {
    setTogglingId(exam.id);
    const newValue = !exam.analysis_done;
    const { error } = await (supabase.from('exams') as any).update({ analysis_done: newValue }).eq('id', exam.id);
    if (!error) setExams((prev) => prev.map((e) => (e.id === exam.id ? { ...e, analysis_done: newValue } : e)));
    setTogglingId(null);
  }
  async function handleDelete(id: string) {
    await (supabase.from('exams') as any).delete().eq('id', id);
    setExams((prev) => prev.filter((e) => e.id !== id));
    setDeletingId(null);
  }

  async function handleRenameGroup() {
    if (!renameTarget) return;
    const newName = renameTarget.newName.trim();
    if (!newName) { setGroupError('Deneme adı boş olamaz.'); return; }
    const newDate = renameTarget.newDate;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) { setGroupError('Geçerli bir tarih seçin.'); return; }
    // Tarih yalnızca değiştirildiyse (ya da kayıtların tarihleri farklıysa ve yeni tarih seçildiyse) yazılır
    const dateChanged = newDate !== renameTarget.date;
    const patch: Record<string, string> = { exam_name: newName, ...(dateChanged ? { exam_date: newDate } : {}) };
    setGroupBusy(true);
    setGroupError(null);
    const { error } = await (supabase.from('exams') as any).update(patch).in('id', renameTarget.ids);
    if (error) {
      setGroupError(error.message ?? 'Güncellenemedi.');
    } else {
      const idSet = new Set(renameTarget.ids);
      setExams((prev) => prev.map((e) => (idSet.has(e.id) ? { ...e, ...patch } : e)));
      setRenameTarget(null);
    }
    setGroupBusy(false);
  }
  // Eksik bilgileri (kazanım, ortalama, sıralama) karne PDF'inden ekle
  async function handleAddInfoPdf(file: File, manual: Record<string, string> = {}) {
    if (!renameTarget) return;
    setPdfBusy(true);
    setPdfMsg(null);
    setPdfFile(file);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('examIds', JSON.stringify(renameTarget.ids));
      fd.append('manual', JSON.stringify(manual));
      const res = await fetch('/api/denemeler/ek-bilgi', { method: 'POST', body: fd });
      const raw = await res.text();
      let data: any = null;
      try { data = raw ? JSON.parse(raw) : null; } catch { /* JSON değil */ }
      if (!res.ok || !data) throw new Error(data?.error ?? `Sunucu hatası (HTTP ${res.status})`);
      const patchMap = new Map<string, any>((data.patches ?? []).map((p: any) => [p.id, p.patch]));
      const created: any[] = data.created ?? [];
      setExams((prev) => [...created, ...prev.map((e) => (patchMap.has(e.id) ? { ...e, ...patchMap.get(e.id) } : e))]);
      // yeni kayıtlar da bu denemenin grubuna girer (sonraki yüklemede güncellenebilsin)
      if (created.length) setRenameTarget((t) => (t ? { ...t, ids: [...t.ids, ...created.map((c) => c.id)] } : t));
      const parts = [`${data.updated} öğrencinin eksik bilgileri eklendi`];
      if (data.kazanimAdded) parts.push(`${data.kazanimAdded} öğrenciye kazanım analizi eklendi`);
      if (created.length) parts.push(`${created.length} öğrenciye deneme kaydı eklendi`);
      if (data.alreadyComplete) parts.push(`${data.alreadyComplete} öğrencide zaten tamdı`);
      const um: { rawName: string; suggestId: string | null }[] = data.unmatched ?? [];
      const free: { id: string; full_name: string; inExam: boolean }[] = data.options ?? [];
      if (um.length) parts.push(`${um.length} ad eşleşmedi; aşağıdan öğrenciyi seçin`);
      setPdfMsg({ ok: true, text: parts.join(' · ') });
      setPdfUnmatched(free.length ? um : []);
      setPdfFree(free);
      // öneri varsa ön seçili gelir (aynı öğrenci iki ada önerilmez)
      const pre: Record<string, string> = {};
      const used = new Set<string>();
      for (const u of um) if (u.suggestId && free.some((f) => f.id === u.suggestId) && !used.has(u.suggestId)) { pre[u.rawName] = u.suggestId; used.add(u.suggestId); }
      setPdfChoice(pre);
    } catch (err: any) {
      setPdfMsg({ ok: false, text: err.message ?? 'Yüklenemedi.' });
    } finally {
      setPdfBusy(false);
    }
  }

  async function handleDeleteGroup() {
    if (!deleteGroupTarget) return;
    setGroupBusy(true);
    setGroupError(null);
    const { error } = await (supabase.from('exams') as any).delete().in('id', deleteGroupTarget.ids);
    if (error) {
      setGroupError(error.message ?? 'Silinemedi.');
    } else {
      const idSet = new Set(deleteGroupTarget.ids);
      setExams((prev) => prev.filter((e) => !idSet.has(e.id)));
      setSelectedCompareIds((prev) => prev.filter((id) => !idSet.has(id)));
      setDeleteGroupTarget(null);
    }
    setGroupBusy(false);
  }

  function toggleStudent(id: string) {
    setStudentIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const totalCount = afterStudents.length;
  const filtersActive = typeFilter !== 'ALL' || !!sinifFilter || !!denemeFilter || studentIds.size > 0;

  return (
    <div className={`mx-auto max-w-6xl ${compareMode && selectedCompareIds.length > 0 ? 'pb-20' : ''}`}>
      {/* Başlık */}
      <PageHero
        theme="violet"
        icon={<IconChartBar size={22} />}
        title="Deneme sonuçları"
        subtitle={<>{totalCount} kayıt · {singleStudent ? totalCount : groups.length} deneme</>}
        actions={<>
<div className="flex items-center gap-2">
          <button
            onClick={() => (compareMode ? exitCompareMode() : setCompareMode(true))}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-medium transition ${
              compareMode ? 'bg-gray-900 text-white' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <IconArrowsRightLeft size={15} />
            {compareMode ? 'İptal' : 'Analiz'}
          </button>
          {!readOnly && <>
          <Link href="/denemeler/toplu-yukle" className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3.5 py-2 text-[13px] font-medium text-gray-600 hover:bg-gray-50">
            <IconUpload size={15} />
            Toplu Yükle
          </Link>
          <Link href="/denemeler/yeni" className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3.5 py-2 text-[13px] font-medium text-blue-700 hover:bg-blue-100">
            <IconPlus size={15} />
            Deneme gir
          </Link>
          </>}
        </div>
      </>}
      />

      {/* Filtreler */}
      <div className={`relative mb-4 grid grid-cols-2 items-center gap-2 rounded-xl border border-gray-200 bg-white p-3 sm:flex sm:flex-wrap ${showStudentPicker ? 'z-[25]' : ''}`}>
        <div className="col-span-2 grid grid-cols-4 gap-1 rounded-lg bg-gray-100 p-1 sm:flex">
          {(['ALL', 'TYT', 'AYT', 'LGS'] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={typeFilter === t}
              onClick={() => { setTypeFilter(t); setDenemeFilter(''); }}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition ${
                typeFilter === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t === 'ALL' ? 'Hepsi' : t}
            </button>
          ))}
        </div>

        {availableSiniflar.length > 0 && (
          <select
            aria-label="Sınıf filtresi"
            value={sinifFilter}
            onChange={(e) => { setSinifFilter(e.target.value); setDenemeFilter(''); }}
            className="h-10 w-full min-w-0 rounded-lg border border-gray-200 px-2.5 text-[12px] text-gray-700 sm:h-8 sm:w-auto"
          >
            <option value="">Tüm sınıflar</option>
            {availableSiniflar.map((s: any) => <option key={s} value={s}>{s}</option>)}
          </select>
        )}

        <div ref={studentPickerRef} className={`relative min-w-0 ${availableSiniflar.length === 0 ? 'col-span-2' : ''}`}>
          <button
            ref={studentPickerButtonRef}
            type="button"
            aria-expanded={showStudentPicker}
            aria-controls={showStudentPicker ? studentPickerId : undefined}
            onClick={() => setShowStudentPicker((v) => !v)}
            className="flex h-10 w-full min-w-0 items-center justify-between gap-1 rounded-lg border border-gray-200 px-2.5 text-left text-[12px] text-gray-700 hover:bg-gray-50 sm:h-8 sm:w-auto"
          >
            <span className="truncate">{studentIds.size === 0 ? 'Tüm öğrenciler' : `${studentIds.size} öğrenci seçili`}</span>
            <IconChevronDown size={13} className="shrink-0" />
          </button>
          {showStudentPicker && (
            <div id={studentPickerId} role="group" aria-label="Öğrenci seçenekleri"
              className="absolute right-0 top-full z-10 mt-1 flex max-h-[min(16rem,45dvh)] w-64 max-w-[calc(100vw-4rem)] flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg sm:left-0 sm:right-auto">
              <div className="flex shrink-0 justify-between border-b border-gray-100 px-3 py-2 text-[12px]">
                <button type="button" onClick={() => setStudentIds(new Set(candidateStudents.map((s: any) => s.id)))} className="text-blue-600 hover:underline">
                  Tümünü seç
                </button>
                <button type="button" onClick={() => setStudentIds(new Set())} className="text-gray-500 hover:underline">Temizle</button>
              </div>
              <div className="min-h-0 overflow-y-auto overscroll-contain p-1">
                {candidateStudents.length === 0 && <p className="px-2 py-2 text-[12px] text-gray-500">Öğrenci yok.</p>}
                {candidateStudents.map((s: any) => (
                  <label key={s.id} className="flex min-h-9 cursor-pointer items-center gap-2 rounded px-2 py-1 text-[12px] hover:bg-gray-50">
                    <input type="checkbox" checked={studentIds.has(s.id)} onChange={() => toggleStudent(s.id)} className="h-4 w-4 shrink-0 accent-blue-600" />
                    <span className="min-w-0 break-words">{s.full_name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <select
          aria-label="Deneme filtresi"
          value={denemeFilter}
          onChange={(e) => setDenemeFilter(e.target.value)}
          className="col-span-2 h-10 w-full min-w-0 rounded-lg border border-gray-200 px-2.5 text-[12px] text-gray-700 sm:h-8 sm:w-auto sm:min-w-[170px] sm:max-w-full"
        >
          <option value="">Tüm denemeler</option>
          {denemeOptions.map((d) => <option key={d.key} value={d.key}>{d.label}</option>)}
        </select>

        {filtersActive && (
          <button
            onClick={() => { setTypeFilter('ALL'); setSinifFilter(''); setDenemeFilter(''); setStudentIds(new Set()); }}
            className="col-span-2 justify-self-start text-[12px] text-gray-400 underline hover:text-gray-600"
          >
            Filtreleri temizle
          </button>
        )}
      </div>

      {/* Gruplar */}
      {(singleStudent ? studentGroups : groups).length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-gray-200 bg-white py-20">
          <IconChartBar size={32} className="text-gray-300" />
          <p className="text-sm text-gray-400">Bu filtrelerle eşleşen deneme bulunamadı.</p>
          {!readOnly && <Link href="/denemeler/yeni" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Deneme gir
          </Link>}
        </div>
      ) : (
        <div className="space-y-3">
          {(singleStudent ? studentGroups : groups).map((g, idx) => (
            <ExamGroupCard
              key={g.key}
              variant={singleStudent ? 'student' : 'exam'}
              onShowQuestions={setQuestionExam}
              onRenameRequest={(grp) => { setGroupError(null); setPdfMsg(null); setPdfUnmatched([]); setPdfFile(null); setRenameTarget({ ids: grp.rows.map((r: any) => r.id), name: grp.examName, newName: grp.examName, examType: grp.examType, date: grp.date, newDate: grp.date, mixedDates: new Set(grp.rows.map((r: any) => r.exam_date)).size > 1 }); }}
              onDeleteGroupRequest={(grp) => { setGroupError(null); setDeleteGroupTarget({ ids: grp.rows.map((r: any) => r.id), name: grp.examName, examType: grp.examType }); }}
              group={g}
              isOpen={isGroupOpen(g.key, idx)}
              onToggle={() => toggleGroup(g.key, isGroupOpen(g.key, idx))}
              sort={getSort(g.key, g.examType)}
              onSortChange={(k, dir) => setSort(g.key, k, dir)}
              onDirToggle={() => toggleDir(g.key, g.examType)}
              compareMode={compareMode}
              selectedCompareIds={selectedCompareIds}
              onToggleCompare={toggleCompareSelect}
              compareDisabled={selectedCompareIds.length >= MAX_COMPARE}
              onToggleAnalysis={handleToggleAnalysis}
              togglingId={togglingId}
              onDeleteRequest={setDeletingId}
            />
          ))}
        </div>
      )}

      {/* Karşılaştırma alt çubuğu */}
      {compareMode && selectedCompareIds.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-gray-200 bg-white px-4 py-2.5 shadow-lg">
            <span className="text-[13px] text-gray-600">{selectedCompareIds.length} deneme seçildi</span>
            <button
              onClick={() => setShowCompare(true)}
              disabled={selectedCompareIds.length < 2}
              className="rounded-full bg-blue-600 px-4 py-1.5 text-[13px] font-medium text-white hover:bg-blue-700 disabled:opacity-40"
            >
              Analiz
            </button>
            <button onClick={exitCompareMode} className="text-[12px] text-gray-400 hover:text-gray-600">Vazgeç</button>
          </div>
        </div>
      )}

      {/* Silme onayı */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
            <h3 className="mb-2 text-base font-semibold text-gray-900">Denemeyi sil?</h3>
            <p className="mb-5 text-sm text-gray-500">Bu deneme kaydı kalıcı olarak silinecek.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeletingId(null)} className="flex-1 rounded-lg border border-gray-300 py-2 text-sm text-gray-600 hover:bg-gray-50">
                Vazgeç
              </button>
              <button onClick={() => handleDelete(deletingId)} className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-medium text-white hover:bg-red-700">
                Evet, sil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Kazanım (konu) analizi */}
      {questionExam && <ExamReportModal exam={questionExam} onClose={() => setQuestionExam(null)} />}

      {/* Deneme adı düzeltme */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
            <h3 className="mb-1 text-base font-semibold text-gray-900">Deneme adını / tarihini düzelt</h3>
            <p className="mb-4 text-[13px] text-gray-500">
              {renameTarget.ids.length} öğrencinin kaydı birlikte değişir ({renameTarget.examType}).
            </p>
            <label className="mb-1 block text-[12px] font-medium text-gray-600">Deneme adı</label>
            <input
              autoFocus
              value={renameTarget.newName}
              onChange={(ev) => setRenameTarget({ ...renameTarget, newName: ev.target.value })}
              onKeyDown={(ev) => { if (ev.key === 'Enter') handleRenameGroup(); }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
            <label className="mb-1 mt-3 block text-[12px] font-medium text-gray-600">Sınav tarihi</label>
            <input
              type="date"
              value={renameTarget.newDate}
              onChange={(ev) => setRenameTarget({ ...renameTarget, newDate: ev.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
            {renameTarget.mixedDates && (
              <p className="mt-1 text-[11.5px] text-amber-700">Bu denemedeki kayıtların tarihleri farklı. Tarihi değiştirirseniz hepsi seçtiğiniz tarihe alınır.</p>
            )}
            <div className="mt-4 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-3">
              <div className="text-[12px] font-medium text-gray-700">Kazanım ve sıralama ekle</div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-gray-500">
                Bu denemenin karne PDF'ini yükleyin. Yalnızca eksik bilgiler (kazanımlar, ders ortalamaları, sıralamalar)
                eklenir; mevcut sonuçlar ve dolu alanlar değişmez.
              </p>
              <label className={`mt-2 inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-[12px] font-medium text-gray-700 ${pdfBusy ? 'opacity-50' : 'cursor-pointer hover:bg-gray-50'}`}>
                {pdfBusy ? <IconLoader2 size={14} className="animate-spin" /> : <IconUpload size={14} />}
                {pdfBusy ? 'Okunuyor...' : 'Kazanım yükle (PDF)'}
                <input
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  disabled={pdfBusy}
                  onChange={(ev) => {
                    const f = ev.target.files?.[0];
                    if (f) handleAddInfoPdf(f);
                    ev.target.value = '';
                  }}
                />
              </label>
              {pdfMsg && <p className={`mt-2 text-[12px] ${pdfMsg.ok ? 'text-emerald-700' : 'text-red-600'}`}>{pdfMsg.text}</p>}
              {pdfUnmatched.length > 0 && pdfFile && (
                <div className="mt-2 rounded-lg bg-white p-2 ring-1 ring-amber-200">
                  <div className="mb-1.5 text-[11.5px] font-medium text-amber-800">
                    Eşleşmeyen adlar — sistemdeki öğrenciyi seçin. Bu denemede kaydı olmayan öğrenci seçilirse PDF&apos;teki
                    sonuçlarla deneme kaydı eklenir; tanımadıklarınızı boş bırakın.
                  </div>
                  <div className="max-h-56 space-y-1 overflow-y-auto">
                    {pdfUnmatched.map((u) => {
                      const takenByOthers = new Set(Object.entries(pdfChoice).filter(([n]) => n !== u.rawName).map(([, id]) => id));
                      return (
                        <div key={u.rawName} className="flex items-center gap-2 text-[12px]">
                          <span className="w-2/5 truncate text-gray-700" title={u.rawName}>{u.rawName}</span>
                          <select
                            value={pdfChoice[u.rawName] ?? ''}
                            onChange={(ev) => setPdfChoice((prev) => {
                              const next = { ...prev };
                              if (ev.target.value) next[u.rawName] = ev.target.value; else delete next[u.rawName];
                              return next;
                            })}
                            className="min-w-0 flex-1 rounded-md border border-gray-300 px-1.5 py-1 text-[12px]"
                          >
                            <option value="">— eşleştirme —</option>
                            {pdfFree.some((f) => f.inExam && !takenByOthers.has(f.id)) && (
                              <optgroup label="Bu denemede kaydı olan">
                                {pdfFree.filter((f) => f.inExam && !takenByOthers.has(f.id)).map((f) => (
                                  <option key={f.id} value={f.id}>{f.full_name}</option>
                                ))}
                              </optgroup>
                            )}
                            <optgroup label="Diğer öğrenciler (deneme kaydı eklenir)">
                              {pdfFree.filter((f) => !f.inExam && !takenByOthers.has(f.id)).map((f) => (
                                <option key={f.id} value={f.id}>{f.full_name}</option>
                              ))}
                            </optgroup>
                          </select>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={pdfBusy || Object.keys(pdfChoice).length === 0}
                    onClick={() => pdfFile && handleAddInfoPdf(pdfFile, pdfChoice)}
                    className="mt-2 rounded-lg bg-amber-500 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-amber-600 disabled:opacity-50"
                  >
                    Seçilenleri eşleştir ve ekle
                  </button>
                </div>
              )}
            </div>
            {groupError && <p className="mt-2 text-[13px] text-red-600">{groupError}</p>}
            <div className="mt-5 flex gap-3">
              <button onClick={() => setRenameTarget(null)} className="flex-1 rounded-lg border border-gray-300 py-2 text-sm text-gray-600 hover:bg-gray-50">Kapat</button>
              <button onClick={handleRenameGroup} disabled={groupBusy} className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
                {groupBusy ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Denemenin tamamını silme onayı */}
      {deleteGroupTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-xl">
            <h3 className="mb-2 text-base font-semibold text-gray-900">Denemeyi sil?</h3>
            <p className="mb-5 text-sm text-gray-500">
              <span className="font-medium text-gray-800">{deleteGroupTarget.name}</span> denemesine ait{' '}
              <span className="font-medium text-gray-800">{deleteGroupTarget.ids.length} öğrencinin</span> kaydı kalıcı olarak silinecek.
            </p>
            {groupError && <p className="mb-3 text-[13px] text-red-600">{groupError}</p>}
            <div className="flex gap-3">
              <button onClick={() => setDeleteGroupTarget(null)} className="flex-1 rounded-lg border border-gray-300 py-2 text-sm text-gray-600 hover:bg-gray-50">Vazgeç</button>
              <button onClick={handleDeleteGroup} disabled={groupBusy} className="flex-1 rounded-lg bg-red-600 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">
                {groupBusy ? 'Siliniyor...' : 'Evet, sil'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Karşılaştırma modalı */}
      {showCompare && compareExams.length >= 2 && (
        <ExamCompareModal exams={compareExams} onClose={() => setShowCompare(false)} />
      )}
    </div>
  );
}

// ─── Deneme grubu kartı: akordeon başlık + Excel tarzı tablo (ders renkli) ──

function ExamGroupCard({
  group, isOpen, onToggle, sort, onSortChange, onDirToggle,
  compareMode, selectedCompareIds, onToggleCompare, compareDisabled,
  onToggleAnalysis, togglingId, onDeleteRequest, variant = 'exam',
  onRenameRequest, onDeleteGroupRequest, onShowQuestions, studentSelf = false,
}: {
  /** Öğrenci kendi denemelerine bakıyor: analiz öğrencinin analiz sayfasına gider, yalnızca kendi girdiğini düzeltir, silme yok */
  studentSelf?: boolean;
  onShowQuestions?: (exam: any) => void;
  variant?: 'exam' | 'student';
  onRenameRequest?: (group: ExamGroup) => void;
  onDeleteGroupRequest?: (group: ExamGroup) => void;
  group: ExamGroup;
  isOpen: boolean;
  onToggle: () => void;
  sort: { key: SortKey; dir: 'asc' | 'desc' };
  /** dir verilirse yön de ayarlanır (başlık tıklamasında yeni sütunun ilk yönü) */
  onSortChange: (k: SortKey, dir?: 'asc' | 'desc') => void;
  onDirToggle: () => void;
  compareMode: boolean;
  selectedCompareIds: string[];
  onToggleCompare: (id: string) => void;
  compareDisabled: boolean;
  onToggleAnalysis: (exam: any) => void;
  togglingId: string | null;
  onDeleteRequest: (id: string) => void;
}) {
  const subjects = subjectsFor(group.examType);
  const maxScore = group.examType === 'TYT' ? 120 : group.examType === 'AYT' ? 160 : 90;
  const typeBadge = TYPE_BADGE[group.examType] ?? 'bg-gray-100 text-gray-500';
  const isStudent = variant === 'student';
  const knownRank = new Set(RANK_COLS.map((c) => c.key));
  const rankCols = [
    ...RANK_COLS,
    ...Array.from(new Set(group.rows.flatMap((e: any) => Object.keys(e.rankings ?? {}))))
      .filter((k) => k !== 'katilimci' && !knownRank.has(k))
      .map((k) => ({ key: k, label: k.toUpperCase(), katilimci: undefined as string | undefined })),
  ].filter((c) => group.rows.some((e: any) => e.rankings?.[c.key] != null));
  // Deneme geneli ortalamalar (PDF'teki ORT sütunu): tüm öğrencilerde aynıdır, ilk bulunanı al
  const groupAvg = (key: string): number | null => {
    const v = group.rows.map((e: any) => e.subject_averages?.[key]).find((x: any) => x != null);
    return v == null ? null : Number(v);
  };
  const hasGroupAvg = !isStudent && group.rows.some((e: any) => e.subject_averages && Object.keys(e.subject_averages).length > 0);
  const open = isStudent || isOpen; // tek öğrenci görünümünde akordeon yok, her zaman açık

  const sortedRows = useMemo(() => {
    const rows = [...group.rows];
    rows.sort((a, b) => {
      const va = sortValue(a, sort.key);
      const vb = sortValue(b, sort.key);
      const cmp = typeof va === 'string' || typeof vb === 'string'
        ? String(va).localeCompare(String(vb), 'tr')
        : (va as number) - (vb as number);
      if (cmp === 0 && sort.key !== 'net') return (Number(b.net_score) || 0) - (Number(a.net_score) || 0); // eşitlikte net
      return sort.dir === 'asc' ? cmp : -cmp;
    });
    return rows;
  }, [group.rows, sort]);

  // Tablo başlığına tıklayarak sıralama (yukarıdaki "Sırala" kutusuyla aynı ayar): aynı sütunda yön değişir,
  // yeni sütunda isim A→Z, sayılar yüksekten düşüğe başlar
  const headSort = (k: SortKey) => (k === sort.key ? onDirToggle() : onSortChange(k, k === 'name' ? 'asc' : 'desc'));
  const sh = (k: SortKey, label: React.ReactNode) => (
    <button type="button" onClick={() => headSort(k)} title="Sıralamak için tıklayın; tekrar tıklayınca yön değişir"
      className={`inline-flex items-center gap-0.5 hover:text-gray-900 ${sort.key === k ? 'font-semibold text-blue-700' : ''}`}>
      <span>{label}</span>
      <span className={`text-[9px] ${sort.key === k ? '' : 'opacity-30'}`}>{sort.key === k ? (sort.dir === 'asc' ? '▲' : '▼') : '↕'}</span>
    </button>
  );

  const avgNet = Math.round((group.rows.reduce((s, e) => s + (e.net_score || 0), 0) / group.rows.length) * 100) / 100;
  const dateLabel = new Date(group.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  // Tek öğrenci görünümünde alt satır: tüm denemelerin ortalaması
  const avg = (vals: number[]) =>
    vals.length ? Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100) / 100 : null;
  const avgPuan = (field: string) =>
    avg(group.rows.map((e) => Number(e[field])).filter((n) => Number.isFinite(n) && n > 0));
  const subjectAvgs = isStudent
    ? subjects.map((s) => {
        const have = group.rows.filter((e) => !!e.subject_results?.[s.key]);
        return {
          key: s.key,
          d: avg(have.map((e) => Number(e.subject_results[s.key].dogru) || 0)),
          y: avg(have.map((e) => Number(e.subject_results[s.key].yanlis) || 0)),
          bos: avg(have.map((e) => Math.max(0, s.total - (Number(e.subject_results[s.key].dogru) || 0) - (Number(e.subject_results[s.key].yanlis) || 0)))),
          net: avg(have.map((e) => getSubjectNet(e.subject_results[s.key], e.exam_type))),
        };
      })
    : [];
  const stickyNameLeft = compareMode ? 'left-8' : 'left-0';

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className={`flex items-center ${isStudent ? '' : 'hover:bg-gray-50'}`}>
        <button
          type="button"
          onClick={isStudent ? undefined : onToggle}
          className={`flex min-w-0 flex-1 items-center justify-between gap-3 px-4 py-3.5 text-left ${isStudent ? 'cursor-default' : ''}`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className={`flex-shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${typeBadge}`}>{group.examType}</span>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-medium text-gray-900">{group.examName}</div>
              <div className="text-[11px] text-gray-400">
                {isStudent
                  ? `${group.rows.length} deneme · Ort. net ${avgNet}`
                  : `${dateLabel} · ${group.rows.length} öğrenci · Ort. net ${avgNet}`}
              </div>
            </div>
          </div>
          {!isStudent && (isOpen ? <IconChevronUp size={16} className="flex-shrink-0 text-gray-400" /> : <IconChevronDown size={16} className="flex-shrink-0 text-gray-400" />)}
        </button>
        {!isStudent && (
          <div className="flex flex-shrink-0 items-center gap-0.5 pr-3">
            <button
              type="button"
              title="Deneme adını / tarihini düzelt"
              onClick={() => onRenameRequest?.(group)}
              className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-blue-600"
            >
              <IconEdit size={15} />
            </button>
            <button
              type="button"
              title="Denemeyi sil"
              onClick={() => onDeleteGroupRequest?.(group)}
              className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-500"
            >
              <IconTrash size={15} />
            </button>
          </div>
        )}
      </div>

      {open && (
        <div className="border-t border-gray-100">
          {/* Sıralama */}
          <div className="flex flex-wrap items-center gap-2 bg-gray-50/60 px-4 py-2.5">
            <span className="text-[11px] text-gray-400">Sırala:</span>
            <select
              value={sort.key}
              onChange={(e) => onSortChange(e.target.value)}
              className="rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] text-gray-700"
            >
              {isStudent ? <option value="date">Tarih</option> : <option value="name">İsim</option>}
              <option value="net">Toplam Net</option>
              {group.examType === 'AYT' ? (
                <>
                  <option value="puan_say">Sayısal Puanı</option>
                  <option value="puan_ea">EA Puanı</option>
                  <option value="puan_soz">Sözel Puanı</option>
                </>
              ) : (
                <option value="puan">Puan</option>
              )}
              {subjects.map((s) => (
                <optgroup key={s.key} label={s.label}>
                  <option value={`subj:${s.key}:net`}>{s.label} Net</option>
                  <option value={`subj:${s.key}:dogru`}>{s.label} Doğru</option>
                  <option value={`subj:${s.key}:yanlis`}>{s.label} Yanlış</option>
                </optgroup>
              ))}
            </select>
            <button onClick={onDirToggle} className="rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] text-gray-600 hover:bg-gray-50">
              {sort.dir === 'asc' ? '↑ Artan' : '↓ Azalan'}
            </button>
          </div>

          {/* Excel tarzı tablo — her ders kendi rengiyle */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[11px]">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  {compareMode && (
                    <th rowSpan={2} className="sticky left-0 z-20 w-8 bg-gray-50 px-2 py-2" />
                  )}
                  <th rowSpan={2} className={`sticky ${stickyNameLeft} z-20 bg-gray-50 px-3 py-2 text-left font-medium text-gray-500 ${isStudent ? 'w-[104px] min-w-[104px] px-2 sm:w-auto sm:min-w-[140px] sm:px-3' : 'min-w-[140px]'}`}>
                    {isStudent ? sh('date', 'Deneme') : sh('name', 'Öğrenci')}
                  </th>
                  {subjects.map((s, i) => {
                    const c = subjectColor(i);
                    return (
                      <th key={s.key} colSpan={4} className={`border-l px-2 py-1 text-center font-semibold ${c.border} ${c.bg} ${c.text}`}>
                        <span className="inline-flex items-center gap-1">
                          <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
                          {sh(`subj:${s.key}:net`, s.label)}
                        </span>
                      </th>
                    );
                  })}
                  <th rowSpan={2} className="border-l border-gray-200 px-2 py-2 text-center font-semibold text-gray-700">
                    {sh('net', <>Toplam<br />Net</>)}
                  </th>
                  {group.examType === 'AYT' ? (
                    <>
                      <th rowSpan={2} className="border-l border-gray-200 px-2 py-2 text-center font-medium text-gray-500">{sh('puan_say', <>SAY<br />Puan</>)}</th>
                      <th rowSpan={2} className="px-2 py-2 text-center font-medium text-gray-500">{sh('puan_ea', <>EA<br />Puan</>)}</th>
                      <th rowSpan={2} className="px-2 py-2 text-center font-medium text-gray-500">{sh('puan_soz', <>SÖZ<br />Puan</>)}</th>
                    </>
                  ) : (
                    <th rowSpan={2} className="border-l border-gray-200 px-2 py-2 text-center font-medium text-gray-500">{sh('puan', 'Puan')}</th>
                  )}
                  {rankCols.map((c, ci) => (
                    <th key={c.key} rowSpan={2} className={`px-2 py-2 text-center font-medium text-gray-500 ${ci === 0 ? 'border-l border-gray-200' : ''}`}>
                      {c.label}<br />Sıra
                    </th>
                  ))}
                  <th rowSpan={2} className="border-l border-gray-200 px-2 py-2 text-center font-medium text-gray-500">Analiz</th>
                  <th rowSpan={2} className="px-2 py-2 text-center font-medium text-gray-500">İşlem</th>
                </tr>
                <tr className="border-b border-gray-200 bg-gray-50">
                  {subjects.map((s, i) => {
                    const c = subjectColor(i);
                    return (
                      <Fragment key={s.key}>
                        <th className={`border-l px-1.5 py-1 text-center font-normal ${c.border} ${c.bg}/40 text-gray-400`}>{sh(`subj:${s.key}:dogru`, 'D')}</th>
                        <th className={`px-1.5 py-1 text-center font-normal ${c.bg}/40 text-gray-400`}>{sh(`subj:${s.key}:yanlis`, 'Y')}</th>
                        <th className={`px-1.5 py-1 text-center font-normal ${c.bg}/40 text-gray-400`}>B</th>
                        <th className={`px-1.5 py-1 text-center font-normal ${c.bg}/40 text-gray-400`}>{sh(`subj:${s.key}:net`, 'N')}</th>
                      </Fragment>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sortedRows.map((e) => {
                  const colors = scoreColor(e.net_score, maxScore);
                  const isToggling = togglingId === e.id;
                  return (
                    <tr key={e.id} className="hover:bg-gray-50/60">
                      {compareMode && (
                        <td className="sticky left-0 z-10 w-8 bg-white px-2 py-2 text-center">
                          <input
                            type="checkbox"
                            checked={selectedCompareIds.includes(e.id)}
                            onChange={() => onToggleCompare(e.id)}
                            disabled={!selectedCompareIds.includes(e.id) && compareDisabled}
                            className="h-3.5 w-3.5 accent-blue-600 disabled:opacity-30"
                          />
                        </td>
                      )}
                      <td className={`sticky ${stickyNameLeft} z-10 bg-white py-2 font-medium text-gray-800 ${isStudent ? 'max-w-[104px] px-2 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.12)] sm:max-w-none sm:whitespace-nowrap sm:px-3 sm:shadow-none' : 'whitespace-nowrap px-3'}`}>
                        {isStudent ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onShowQuestions?.(e)}
                              title="Karneyi aç"
                              className="line-clamp-2 block break-words text-left text-[10.5px] leading-tight text-indigo-700 hover:underline sm:line-clamp-none sm:max-w-[220px] sm:truncate sm:text-[11px]"
                            >
                              {e.exam_name}
                            </button>
                            <div className="text-[10px] font-normal text-gray-400">
                              <span className="sm:hidden">{new Date(e.exam_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: '2-digit' })}</span>
                              <span className="hidden sm:inline">{new Date(e.exam_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                              {e.entered_by_student && !studentSelf && <span className="ml-1 rounded bg-violet-100 px-1 py-px font-semibold text-violet-700">öğrenci girdi</span>}
                            </div>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onShowQuestions?.(e)}
                            title="Karneyi aç"
                            className="text-left text-indigo-700 hover:underline"
                          >
                            {e.students?.full_name}
                          </button>
                        )}
                      </td>
                      {subjects.map((s, i) => {
                        const c = subjectColor(i);
                        const r = e.subject_results?.[s.key];
                        const hasData = !!r;
                        const d = Number(r?.dogru) || 0;
                        const y = Number(r?.yanlis) || 0;
                        const bos = Math.max(0, s.total - d - y);
                        const net = getSubjectNet(r, e.exam_type);
                        return (
                          <Fragment key={s.key}>
                            <td className={`border-l px-1.5 py-2 text-center text-gray-600 ${c.border}`}>{hasData ? d : '—'}</td>
                            <td className="px-1.5 py-2 text-center text-gray-600">{hasData ? y : '—'}</td>
                            <td className="px-1.5 py-2 text-center text-gray-400">{hasData ? bos : '—'}</td>
                            <td className={`px-1.5 py-2 text-center font-semibold ${hasData ? c.text : 'text-gray-300'}`}>
                              {hasData ? net : '—'}
                              {isStudent && hasData && <AvgHint value={net} avg={e.subject_averages?.[s.key]} />}
                            </td>
                          </Fragment>
                        );
                      })}
                      <td className={`border-l border-gray-100 px-2 py-2 text-center font-bold ${colors.text}`}>
                        {e.net_score}
                        {isStudent && <AvgHint value={Number(e.net_score)} avg={e.subject_averages?.toplam} />}
                      </td>
                      {group.examType === 'AYT' ? (
                        <>
                          <td className="border-l border-gray-100 px-2 py-2 text-center text-gray-600">{e.say_puan ?? '—'}</td>
                          <td className="px-2 py-2 text-center text-gray-600">{e.ea_puan ?? '—'}</td>
                          <td className="px-2 py-2 text-center text-gray-600">{e.soz_puan ?? '—'}</td>
                        </>
                      ) : (
                        <td className="border-l border-gray-100 px-2 py-2 text-center text-gray-600">
                          {(group.examType === 'TYT' ? e.tyt_puan : e.lgs_puan) ?? '—'}
                        </td>
                      )}
                      {rankCols.map((c, ci) => {
                        const v = e.rankings?.[c.key];
                        return (
                          <td key={c.key} className={`px-2 py-2 text-center text-gray-700 ${ci === 0 ? 'border-l border-gray-100' : ''}`}>
                            {v != null ? fmtNum(Number(v)) : '—'}
                          </td>
                        );
                      })}
                      <td className="border-l border-gray-100 px-2 py-2 text-center">
                        {studentSelf ? (
                          <Link href={`/ogrenci/denemeler/${e.id}/analiz`}
                            className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold ${e.analysis_done || e.student_analysis?.done_at ? 'bg-emerald-50 text-emerald-700' : 'bg-violet-100 text-violet-700 hover:bg-violet-200'}`}>
                            {e.analysis_done || e.student_analysis?.done_at ? '✓ Edildi' : 'Analiz yap'}
                          </Link>
                        ) : (
                        <button
                          onClick={() => onToggleAnalysis(e)}
                          disabled={isToggling}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition-opacity hover:opacity-70 disabled:opacity-40 ${
                            e.analysis_done ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                          }`}
                        >
                          {isToggling ? '...' : e.analysis_done ? '✓' : '—'}
                        </button>
                        )}
                      </td>
                      <td className="px-2 py-2">
                        {studentSelf ? (
                          <div className="flex justify-center">
                            {e.entered_by_student ? (
                              <Link href={`/ogrenci/denemeler/${e.id}`} title="Düzelt" className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-blue-600">
                                <IconEdit size={14} />
                              </Link>
                            ) : <span className="text-gray-300">—</span>}
                          </div>
                        ) : (
                        <div className="flex items-center justify-center gap-1">
                          <Link href={`/denemeler/${e.id}/duzenle`} className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-blue-600">
                            <IconEdit size={14} />
                          </Link>
                          <button onClick={() => onDeleteRequest(e.id)} className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-500">
                            <IconTrash size={14} />
                          </button>
                        </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {isStudent && (
                <tfoot>
                  <tr className="border-t-2 border-gray-300 bg-gray-50 font-semibold">
                    {compareMode && <td className="sticky left-0 z-10 w-8 bg-gray-50" />}
                    <td className={`sticky ${stickyNameLeft} z-10 whitespace-nowrap bg-gray-50 px-2 py-2 text-gray-800 sm:px-3`}>
                      Ortalama
                      <div className="text-[10px] font-normal text-gray-400">{group.rows.length} deneme</div>
                    </td>
                    {subjects.map((s, i) => {
                      const c = subjectColor(i);
                      const a = subjectAvgs[i];
                      return (
                        <Fragment key={s.key}>
                          <td className={`border-l px-1.5 py-2 text-center text-gray-600 ${c.border}`}>{a.d ?? '—'}</td>
                          <td className="px-1.5 py-2 text-center text-gray-600">{a.y ?? '—'}</td>
                          <td className="px-1.5 py-2 text-center text-gray-400">{a.bos ?? '—'}</td>
                          <td className={`px-1.5 py-2 text-center font-bold ${a.net === null ? 'text-gray-300' : c.text}`}>{a.net ?? '—'}</td>
                        </Fragment>
                      );
                    })}
                    <td className={`border-l border-gray-100 px-2 py-2 text-center font-bold ${scoreColor(avgNet, maxScore).text}`}>{avgNet}</td>
                    {group.examType === 'AYT' ? (
                      <>
                        <td className="border-l border-gray-100 px-2 py-2 text-center text-gray-600">{avgPuan('say_puan') ?? '—'}</td>
                        <td className="px-2 py-2 text-center text-gray-600">{avgPuan('ea_puan') ?? '—'}</td>
                        <td className="px-2 py-2 text-center text-gray-600">{avgPuan('soz_puan') ?? '—'}</td>
                      </>
                    ) : (
                      <td className="border-l border-gray-100 px-2 py-2 text-center text-gray-600">
                        {avgPuan(group.examType === 'TYT' ? 'tyt_puan' : 'lgs_puan') ?? '—'}
                      </td>
                    )}
                    {rankCols.map((c) => <td key={c.key} />)}
                    <td className="border-l border-gray-100" />
                    <td />
                  </tr>
                </tfoot>
              )}
              {hasGroupAvg && (
                <tfoot>
                  <tr className="border-t-2 border-gray-300 bg-gray-50/80">
                    {compareMode && <td className="sticky left-0 z-10 w-8 bg-gray-50" />}
                    <td className={`sticky ${stickyNameLeft} z-10 whitespace-nowrap bg-gray-50 px-3 py-2 text-[11px] font-normal text-gray-400`}>
                      Genel ortalama
                    </td>
                    {subjects.map((s, i) => {
                      const c = subjectColor(i);
                      const a = groupAvg(s.key);
                      return (
                        <Fragment key={s.key}>
                          <td className={`border-l px-1.5 py-2 ${c.border}`} />
                          <td />
                          <td />
                          <td className="px-1.5 py-2 text-center text-[11px] font-normal text-gray-400">{a === null ? '—' : fmtAvg(a)}</td>
                        </Fragment>
                      );
                    })}
                    <td className="border-l border-gray-100 px-2 py-2 text-center text-[11px] font-normal text-gray-400">
                      {groupAvg('toplam') === null ? '—' : fmtAvg(groupAvg('toplam') as number)}
                    </td>
                    {group.examType === 'AYT' ? <><td className="border-l border-gray-100" /><td /><td /></> : <td className="border-l border-gray-100" />}
                    {rankCols.map((c, ci) => {
                      const n = c.katilimci
                        ? group.rows.map((e: any) => e.rankings?.katilimci?.[c.katilimci as string]).find((x: any) => x != null)
                        : null;
                      return (
                        <td key={c.key} className={`px-2 py-2 text-center text-[11px] font-normal text-gray-400 ${ci === 0 ? 'border-l border-gray-100' : ''}`}>
                          {n ? `${fmtNum(Number(n))} kişi` : ''}
                        </td>
                      );
                    })}
                    <td className="border-l border-gray-100" />
                    <td />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Öğrencinin kendi deneme listesi: koçun tek öğrenci görünümündeki tablonun aynısı ──
// (öğrenci paneli /ogrenci/denemeler → "Liste"; düzenleme yalnızca öğrencinin kendi girdiği denemelerde, silme yok)
export function StudentExamTables({ exams }: { exams: any[] }) {
  const [sorts, setSorts] = useState<Record<string, { key: SortKey; dir: 'asc' | 'desc' }>>({});
  const [reportExam, setReportExam] = useState<any | null>(null);
  const groups: ExamGroup[] = useMemo(() => {
    const map = new Map<string, ExamGroup>();
    exams.forEach((e) => {
      const key = `student|${e.exam_type}`;
      if (!map.has(key)) map.set(key, { key, examType: e.exam_type, examName: `${e.exam_type} denemelerin`, date: e.exam_date, rows: [] });
      const g = map.get(key)!;
      g.rows.push(e);
      if (e.exam_date > g.date) g.date = e.exam_date;
    });
    return Array.from(map.values()).sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [exams]);
  const sortOf = (k: string) => sorts[k] ?? { key: 'date', dir: 'desc' as const };
  const noop = () => {};

  return (
    <div className="space-y-3">
      {groups.map((g) => (
        <ExamGroupCard
          key={g.key}
          variant="student"
          studentSelf
          group={g}
          isOpen
          onToggle={noop}
          sort={sortOf(g.key)}
          onSortChange={(k, dir) => setSorts((p) => ({ ...p, [g.key]: { key: k, dir: dir ?? p[g.key]?.dir ?? 'desc' } }))}
          onDirToggle={() => setSorts((p) => { const c = sortOf(g.key); return { ...p, [g.key]: { ...c, dir: c.dir === 'asc' ? 'desc' : 'asc' } }; })}
          compareMode={false}
          selectedCompareIds={[]}
          onToggleCompare={noop}
          compareDisabled
          onToggleAnalysis={noop}
          togglingId={null}
          onDeleteRequest={noop}
          onShowQuestions={setReportExam}
        />
      ))}
      {reportExam && <ExamReportModal exam={reportExam} onClose={() => setReportExam(null)} />}
    </div>
  );
}

// ─── Deneme karnesi (öğrenci sonuç belgesi) ─────────────────────
// Netler, ders ortalamaları, sıralamalar ve kazanım (konu) analizi tek pencerede.
// Karne ders satırları için yumuşak pastel tonlar (zemin, vurgu rengi)
const SOFT_ROWS = [
  { bg: '#F4F6FF', bar: '#818CF8' },
  { bg: '#F7F4FF', bar: '#A78BFA' },
  { bg: '#EFFAF6', bar: '#34D399' },
  { bg: '#FFF7EF', bar: '#FB923C' },
  { bg: '#FFF3F7', bar: '#F472B6' },
  { bg: '#F0F7FE', bar: '#60A5FA' },
  { bg: '#FFFAEB', bar: '#FBBF24' },
];

const fmtNet = (n: number) => (Math.round(n * 100) / 100).toLocaleString('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

function ReportSectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h4 className="text-[14px] font-semibold text-slate-800">{children}</h4>
      {right}
    </div>
  );
}

/** Öğrencinin kendi deneme analizi (yanlış/boş sorulara hata türü + not) */
function StudentSelfAnalysisSection({ exam, card }: { exam: any; card: string }) {
  const items: { key: string; type: string; note: string }[] = exam.student_analysis?.items ?? [];
  if (items.length === 0) return null;
  const qs: any[] = exam.question_results ?? [];
  const qMap = new Map(qs.filter((q) => !q.ks).map((q) => [`${q.s}|${q.n}`, q]));
  const counts = ERROR_TYPES.map((t) => ({ ...t, n: items.filter((i) => i.type === t.key).length })).filter((t) => t.n > 0);
  const subjects = subjectsFor(exam.exam_type);
  const labelOf = (key: string) =>
    subjects.find((x) => x.key === key)?.label ?? key.charAt(0).toLocaleUpperCase('tr') + key.slice(1);
  const describe = (key: string) => {
    if (key.startsWith('ders:')) return labelOf(key.slice(5));
    if (key.startsWith('kz:')) { const [s, ...k] = key.slice(3).split('|'); return `${labelOf(s)} · ${k.join('|')}`; }
    const q = qMap.get(key);
    return q ? `${labelOf(q.s)} ${q.n}. soru · ${q.k}` : key;
  };
  return (
    <section className={card}>
      <ReportSectionTitle right={exam.student_analysis?.done_at
        ? <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">✓ Öğrenci analizi bitirdi</span>
        : <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-700">Yarım</span>}>
        Öğrencinin analizi
      </ReportSectionTitle>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {counts.map((c) => <span key={c.key} className="rounded-full bg-slate-100 px-2.5 py-1 text-[12px] font-medium text-slate-700">{c.label}: {c.n}</span>)}
      </div>
      <div className="divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200/70">
        {items.map((i) => (
          <div key={i.key} className="flex flex-wrap items-baseline gap-x-2 px-3 py-2 text-[12.5px]">
            <span className="min-w-0 flex-1 text-slate-700">{describe(i.key)}</span>
            {i.type && <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700">{ERROR_LABEL[i.type] ?? i.type}</span>}
            {i.note && <span className="basis-full text-[12px] italic text-slate-500">“{i.note}”</span>}
          </div>
        ))}
      </div>
    </section>
  );
}

/** Cevap çizelgesi: test test her sorunun cevabı (yeşil doğru · kırmızı yanlış · gri boş) + boş bırakma deseni */
function AnswerSheetSection({ exam, card }: { exam: any; card: string }) {
  const sheets = answerSheets(exam.exam_type, exam.question_results);
  if (!sheets.length) return null;
  const notes = sheets.filter((t) => t.note);
  return (
    <section className={card}>
      <ReportSectionTitle>Cevap çizelgesi</ReportSectionTitle>
      {notes.length > 0 && (
        <div className="mb-3 space-y-1 rounded-xl bg-amber-50 px-3 py-2 text-[12.5px] text-amber-900 ring-1 ring-amber-200">
          {notes.map((t) => <p key={t.test}>{t.note}</p>)}
        </div>
      )}
      <div className="space-y-3">
        {sheets.map((t) => (
          <div key={t.test}>
            <div className="mb-1 flex flex-wrap items-baseline gap-x-2 text-[12.5px]">
              <span className="font-semibold text-slate-800">{t.test}</span>
              <span className="text-[11.5px] text-slate-500">
                <span className="text-emerald-600">{t.d} D</span> · <span className="text-rose-500">{t.y} Y</span> · {t.b} B
                {t.lastAnswered > 0 && t.trailingBlank > 0 && <> · son işaretlenen: {t.lastAnswered}. soru</>}
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {t.cells.map((c) => (
                <span key={c.no}
                  title={`${c.no}. soru: doğru cevap ${c.dc || '?'}, öğrencinin cevabı ${c.oc ?? 'boş'}`}
                  className={`flex h-8 w-7 flex-col items-center justify-center rounded-md text-[9.5px] leading-tight ${
                    c.r === 'D' ? 'bg-emerald-500 text-white' : c.r === 'Y' ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  <span className="opacity-80">{c.no}</span>
                  <span className="text-[11px] font-bold">{c.r === 'B' ? '–' : c.oc}</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[10.5px] text-slate-400">Kutuda soru numarası ve öğrencinin işaretlediği şık var; üzerine gelince doğru cevap görünür.</p>
    </section>
  );
}

function ExamReportModal({ exam, onClose }: { exam: any; onClose: () => void }) {
  // Karnede kazanım tablosu varsa (ks) kazanım analizi ondan yapılır; soru numarası bilinmediği için çip yerine sayı gösterilir
  const questions = useMemo(() => {
    const all: { s: string; n: number; k: string; dc: string; oc: string | null; r: 'D' | 'Y' | 'B'; ks?: boolean; u?: boolean }[] =
      exam.question_results ?? [];
    // ders bazında: kazanım özeti olan derste özet, olmayanda soru soru kayıtlar
    const ksSubj = new Set(all.filter((q) => q.ks).map((q) => q.s));
    return all.filter((q) => q.ks || !ksSubj.has(q.s));
  }, [exam.question_results]);
  const subjects = subjectsFor(exam.exam_type);
  const avgs = exam.subject_averages ?? {};
  const ranks = exam.rankings ?? {};
  const kat = ranks.katilimci ?? {};
  const maxScore = Number(exam.max_score) || subjects.reduce((s, x) => s + x.total, 0);
  const net = Number(exam.net_score) || 0;
  const puan = (exam.exam_type === 'TYT' ? exam.tyt_puan : exam.exam_type === 'LGS' ? exam.lgs_puan : null) ?? null;
  const pctTotal = maxScore > 0 ? Math.max(0, Math.min(100, (net / maxScore) * 100)) : 0;
  const penaltyRule = exam.exam_type === 'LGS' ? '3 yanlış 1 doğruyu götürür' : '4 yanlış 1 doğruyu götürür';
  const labelOf = (key: string) =>
    subjects.find((x) => x.key === key)?.label ?? key.charAt(0).toLocaleUpperCase('tr') + key.slice(1);

  const rankItems = [
    ...RANK_COLS,
    ...Object.keys(ranks)
      .filter((k) => k !== 'katilimci' && !RANK_COLS.some((c) => c.key === k))
      .map((k) => ({ key: k, label: k.toUpperCase(), katilimci: undefined as string | undefined })),
  ].filter((c) => ranks[c.key] != null);

  const rows = subjects
    .map((s, i) => {
      const r = exam.subject_results?.[s.key];
      if (!r) return null;
      const d = Number(r.dogru) || 0;
      const y = Number(r.yanlis) || 0;
      const b = Math.max(0, s.total - d - y);
      const n = getSubjectNet(r, exam.exam_type);
      return { s, i, d, y, b, n, avg: avgs[s.key] != null ? Number(avgs[s.key]) : null };
    })
    .filter(Boolean) as { s: SubjectDef; i: number; d: number; y: number; b: number; n: number; avg: number | null }[];

  const totD = rows.reduce((a, r) => a + r.d, 0);
  const totY = rows.reduce((a, r) => a + r.y, 0);
  const totB = rows.reduce((a, r) => a + r.b, 0);
  const totQ = rows.reduce((a, r) => a + r.s.total, 0);
  const lost = Math.round((totY / (exam.exam_type === 'LGS' ? 3 : 4)) * 100) / 100;

  const bySubject = useMemo(() => {
    const map = new Map<string, typeof questions>();
    questions.forEach((q) => map.set(q.s, [...(map.get(q.s) ?? []), q]));
    return Array.from(map.entries());
  }, [questions]);

  const weak = useMemo(() => {
    const map = new Map<string, { s: string; k: string; total: number; y: number; b: number; u: boolean }>();
    questions.forEach((q) => {
      const key = `${q.s}|${q.k}`;
      const cur = map.get(key) ?? { s: q.s, k: q.k, total: 0, y: 0, b: 0, u: false };
      cur.total++;
      if (q.r === 'Y') cur.y++;
      if (q.r === 'B') cur.b++;
      if (q.u) cur.u = true;
      map.set(key, cur);
    });
    return Array.from(map.values())
      .filter((t) => t.y + t.b > 0)
      .sort((a, b) => b.y + b.b - (a.y + a.b) || b.y - a.y);
  }, [questions]);

  const initials = (exam.students?.full_name ?? '?')
    .split(' ').filter(Boolean).slice(0, 2).map((w: string) => w[0]).join('').toLocaleUpperCase('tr');
  const dateLabel = new Date(exam.exam_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  const dot = (r: 'D' | 'Y' | 'B') => (r === 'D' ? 'bg-emerald-500 text-white' : r === 'Y' ? 'bg-rose-500 text-white' : 'bg-slate-200 text-slate-500');
  const card = 'rounded-3xl bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/60';

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-3 backdrop-blur-[2px] sm:p-6" onClick={onClose}>
      <div className="relative w-full max-w-4xl overflow-hidden rounded-[28px] bg-[#F7F7FB] shadow-2xl ring-1 ring-black/5" onClick={(ev) => ev.stopPropagation()}>
        {/* Başlık */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#1B4A8A] via-[#14709C] to-[#0FA3A8] px-6 pb-20 pt-6 text-white sm:px-8">
          <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-20 left-10 h-44 w-44 rounded-full bg-white/10" />
          <button onClick={onClose} className="absolute right-4 top-4 z-10 rounded-full bg-white/15 p-1.5 text-white/90 hover:bg-white/25" aria-label="Kapat">
            <IconX size={18} />
          </button>
          <div className="relative flex items-center gap-4">
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-white text-lg font-bold text-indigo-600 shadow-lg">
              {initials}
            </div>
            <div className="min-w-0 pr-8">
              <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/75">
                <span>Deneme karnesi</span>
                <span className="rounded-full bg-white/20 px-2 py-0.5 tracking-wider text-white">{exam.exam_type}</span>
              </div>
              <h3 className="truncate text-[22px] font-bold leading-tight tracking-tight sm:text-2xl">{exam.students?.full_name}</h3>
              <div className="mt-0.5 truncate text-[13px] text-white/85">{exam.exam_name} · {dateLabel}</div>
            </div>
          </div>
        </div>

        <div className="relative -mt-14 space-y-5 px-4 pb-6 sm:px-6">
          {/* Özet: net göstergesi + D/Y/B + puan */}
          <div className={`${card} flex flex-col gap-5 sm:flex-row sm:items-center`}>
            <div className="flex items-center gap-4">
              <div className="relative h-28 w-28 flex-shrink-0">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#EEF0F7" strokeWidth="9" />
                  <circle
                    cx="50" cy="50" r="42" fill="none" stroke="url(#gaugeGrad)" strokeWidth="9" strokeLinecap="round"
                    strokeDasharray={`${(pctTotal / 100) * 263.9} 263.9`}
                  />
                  <defs>
                    <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#1B4A8A" />
                      <stop offset="100%" stopColor="#0FA3A8" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-[26px] font-bold leading-none ${net < 0 ? 'text-rose-600' : 'text-slate-900'}`}>{fmtNet(net)}</span>
                  <span className="mt-1 text-[10.5px] font-medium text-slate-400">/ {maxScore} net</span>
                </div>
              </div>
              <div className="sm:hidden">
                <div className="text-[12px] font-medium text-slate-400">Başarı</div>
                <div className="text-2xl font-bold text-slate-900">%{Math.round(pctTotal)}</div>
              </div>
            </div>

            <div className="grid flex-1 grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-emerald-50 p-3 text-center">
                <div className="text-[11px] font-semibold text-emerald-700">Doğru</div>
                <div className="text-[22px] font-bold leading-tight text-emerald-700">{totD}</div>
              </div>
              <div className="rounded-2xl bg-rose-50 p-3 text-center">
                <div className="text-[11px] font-semibold text-rose-600">Yanlış</div>
                <div className="text-[22px] font-bold leading-tight text-rose-600">{totY}</div>
                {totY > 0 && <div className="text-[10px] font-medium text-rose-500">−{fmtNet(lost)} net</div>}
              </div>
              <div className="rounded-2xl bg-slate-100 p-3 text-center">
                <div className="text-[11px] font-semibold text-slate-500">Boş</div>
                <div className="text-[22px] font-bold leading-tight text-slate-600">{totB}</div>
              </div>
            </div>

            {(puan != null || avgs.toplam != null || exam.say_puan != null || exam.ea_puan != null || exam.soz_puan != null) && (
              <div className="flex flex-wrap gap-2.5 sm:w-40 sm:flex-col">
                {puan != null && (
                  <div className="flex-1 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 px-3.5 py-2.5 ring-1 ring-amber-100">
                    <div className="text-[11px] font-semibold text-amber-700">Puan</div>
                    <div className="text-xl font-bold leading-tight text-amber-800">{fmtNet(Number(puan))}</div>
                  </div>
                )}
                {exam.exam_type === 'AYT' && [['SAY', exam.say_puan], ['EA', exam.ea_puan], ['SÖZ', exam.soz_puan]].map(([l, v]) => v != null && (
                  <div key={l as string} className="flex-1 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 px-3.5 py-2 ring-1 ring-amber-100">
                    <div className="text-[11px] font-semibold text-amber-700">{l} puan</div>
                    <div className="text-base font-bold leading-tight text-amber-800">{fmtNet(Number(v))}</div>
                  </div>
                ))}
                {avgs.toplam != null && (
                  <div className="flex-1 rounded-2xl bg-slate-50 px-3.5 py-2 ring-1 ring-slate-200/70">
                    <div className="text-[11px] font-semibold text-slate-500">Genel ortalama</div>
                    <div className="flex items-center gap-1 text-base font-bold leading-tight text-slate-700">
                      {fmtAvg(Number(avgs.toplam))}
                      {net !== Number(avgs.toplam) && (
                        <span className={`text-[11px] ${net > Number(avgs.toplam) ? 'text-emerald-600' : 'text-rose-500'}`}>{net > Number(avgs.toplam) ? '▲' : '▼'}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <StudentSelfAnalysisSection exam={exam} card={card} />

          {/* Sıralamalar */}
          {rankItems.length > 0 && (
            <section className={card}>
              <ReportSectionTitle>Sıralamalar</ReportSectionTitle>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                {rankItems.map((c) => {
                  const r = Number(ranks[c.key]);
                  const n = c.katilimci && kat[c.katilimci] != null ? Number(kat[c.katilimci]) : null;
                  const top = n && n > 0 ? Math.max(1, Math.ceil((r / n) * 100)) : null;
                  return (
                    <div key={c.key} className="rounded-2xl bg-gradient-to-br from-[#EEF3FA] to-[#E6F7F7]/70 p-3.5 ring-1 ring-[#DCE6F5]">
                      <div className="text-[11.5px] font-semibold text-indigo-500">{c.label}</div>
                      <div className="mt-0.5 flex items-baseline gap-1.5">
                        <span className="text-[22px] font-bold tracking-tight text-slate-900">{fmtNum(r)}.</span>
                        {n != null && <span className="text-[11.5px] text-slate-400">/ {fmtNum(n)}</span>}
                      </div>
                      {top != null && (
                        <>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                            <div className="h-full rounded-full bg-gradient-to-r from-[#1B4A8A] to-[#0FA3A8]" style={{ width: `${Math.max(4, 100 - top + 1)}%` }} />
                          </div>
                          <div className="mt-1 text-[10.5px] font-medium text-slate-500">İlk %{top} içinde</div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Ders sonuçları */}
          <section className={card}>
            <ReportSectionTitle right={<span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500">{penaltyRule}</span>}>
              Ders sonuçları
            </ReportSectionTitle>
            <div className="space-y-2">
              {rows.map((r) => {
                const tone = SOFT_ROWS[r.i % SOFT_ROWS.length];
                const pct = r.s.total > 0 ? Math.max(0, Math.min(100, (r.n / r.s.total) * 100)) : 0;
                const avgPct = r.avg != null && r.s.total > 0 ? Math.max(0, Math.min(100, (r.avg / r.s.total) * 100)) : null;
                const diff = r.avg != null ? Math.round((r.n - r.avg) * 100) / 100 : null;
                return (
                  <div key={r.s.key} className="rounded-2xl px-4 py-3" style={{ backgroundColor: tone.bg }}>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <span className="flex min-w-0 flex-1 items-center gap-2">
                        <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ backgroundColor: tone.bar }} />
                        <span className="truncate text-[13.5px] font-semibold text-slate-800">{r.s.label}</span>
                        <span className="text-[11px] text-slate-400">{r.s.total} soru</span>
                      </span>
                      <span className="flex items-center gap-1 text-[11.5px] font-semibold">
                        <span className="rounded-full bg-white px-2 py-0.5 text-emerald-600">{r.d} D</span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-rose-500">{r.y} Y</span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-slate-400">{r.b} B</span>
                      </span>
                      <span className="flex w-24 items-baseline justify-end gap-1">
                        <span className={`text-[17px] font-bold ${r.n < 0 ? 'text-rose-600' : 'text-slate-900'}`}>{fmtNet(r.n)}</span>
                        <span className="text-[10.5px] font-medium text-slate-400">net</span>
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-2.5">
                      <div className="relative h-2 flex-1 rounded-full bg-white">
                        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: tone.bar }} />
                        {avgPct != null && (
                          <div className="absolute -top-1 h-4 w-1 rounded-full bg-slate-500/70 ring-2 ring-white" style={{ left: `calc(${avgPct}% - 2px)` }} title={`Genel ortalama ${fmtAvg(r.avg as number)}`} />
                        )}
                      </div>
                      <span className="w-9 text-right text-[11px] font-semibold text-slate-500">%{Math.round(pct)}</span>
                    </div>
                    {r.avg != null && (
                      <div className="mt-1 text-[11px] text-slate-500">
                        Ortalama {fmtAvg(r.avg)} ·{' '}
                        <span className={diff! >= 0 ? 'font-semibold text-emerald-600' : 'font-semibold text-rose-500'}>
                          {diff! >= 0 ? `▲ ${fmtNet(diff!)} üstünde` : `▼ ${fmtNet(Math.abs(diff!))} altında`}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-white">
              <span className="text-[13px] font-semibold">Toplam · {totQ} soru</span>
              <span className="flex items-center gap-3 text-[12px]">
                <span className="text-emerald-300">{totD} D</span>
                <span className="text-rose-300">{totY} Y</span>
                <span className="text-slate-300">{totB} B</span>
                <span className={`text-[17px] font-bold ${net < 0 ? 'text-rose-300' : 'text-white'}`}>{fmtNet(net)} net</span>
              </span>
            </div>
            {hasSubjectAverages(avgs) && <p className="mt-2 text-[10.5px] text-slate-400">Çubuktaki dikey çizgi genel ortalamayı gösterir.</p>}
          </section>

          {/* Kazanım analizi */}
          {questions.length > 0 && (
            <>
              <section className="rounded-3xl bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50 p-5 ring-1 ring-rose-100">
                <ReportSectionTitle right={<span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-600 ring-1 ring-rose-100">{weak.length} konu</span>}>
                  Öncelikli çalışılacak kazanımlar
                </ReportSectionTitle>
                {weak.length === 0 ? (
                  <p className="text-[13px] font-medium text-emerald-700">Yanlış ya da boş bırakılan soru yok. Harika!</p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {weak.slice(0, 12).map((t) => (
                      <div key={`${t.s}|${t.k}`} className="flex items-start justify-between gap-2 rounded-xl bg-white/80 px-3 py-2 text-[12.5px]">
                        <span className="min-w-0 text-slate-700">
                          <span className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wide text-slate-400">{labelOf(t.s)}</span>
                          {t.k}
                        </span>
                        <span className="flex flex-shrink-0 gap-1 whitespace-nowrap text-[11px] font-semibold">
                          {t.u ? (
                            <span title="Karne yanlış/boş ayrımını vermiyor" className="rounded-full bg-rose-100 px-1.5 py-0.5 text-rose-600">{t.y + t.b} kaçırılan</span>
                          ) : (
                            <>
                              {t.y > 0 && <span className="rounded-full bg-rose-100 px-1.5 py-0.5 text-rose-600">{t.y} Y</span>}
                              {t.b > 0 && <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-slate-500">{t.b} B</span>}
                            </>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <AnswerSheetSection exam={exam} card={card} />

              <section className={card}>
                <ReportSectionTitle>Kazanım analizi</ReportSectionTitle>
                <div className="space-y-2.5">
                  {bySubject.map(([key, list]) => {
                    const idx = Math.max(0, subjects.findIndex((x) => x.key === key));
                    const tone = SOFT_ROWS[idx % SOFT_ROWS.length];
                    const d = list.filter((q) => q.r === 'D').length;
                    const y = list.filter((q) => q.r === 'Y').length;
                    const b = list.filter((q) => q.r === 'B').length;
                    const topics = new Map<string, typeof list>();
                    list.forEach((q) => topics.set(q.k, [...(topics.get(q.k) ?? []), q]));
                    return (
                      <details key={key} className="group overflow-hidden rounded-2xl ring-1 ring-slate-200/70" open={y + b > 0 && bySubject.length <= 2}>
                        <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3" style={{ backgroundColor: tone.bg }}>
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tone.bar }} />
                          <span className="text-[13.5px] font-semibold text-slate-800">{labelOf(key)}</span>
                          <span className="ml-auto flex items-center gap-1.5 text-[11px] font-semibold">
                            <span className="rounded-full bg-white px-2 py-0.5 text-emerald-600">{d} D</span>
                            <span className="rounded-full bg-white px-2 py-0.5 text-rose-500">{y} Y</span>
                            <span className="rounded-full bg-white px-2 py-0.5 text-slate-400">{b} B</span>
                            <IconChevronDown size={15} className="text-slate-400 transition-transform group-open:rotate-180" />
                          </span>
                        </summary>
                        <div className="divide-y divide-slate-100 bg-white">
                          {Array.from(topics.entries()).map(([topic, qs]) => {
                            const td = qs.filter((q) => q.r === 'D').length;
                            const ty = qs.filter((q) => q.r === 'Y').length;
                            const tb = qs.length - td - ty;
                            const pct = Math.round((td / qs.length) * 100);
                            return (
                              <div key={topic} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5">
                                <div className="min-w-[10rem] flex-1">
                                  <div className="text-[12.5px] text-slate-700">{topic}</div>
                                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                                    <div
                                      className={`h-full rounded-full ${pct >= 70 ? 'bg-emerald-500' : pct >= 40 ? 'bg-amber-400' : 'bg-rose-500'}`}
                                      style={{ width: `${Math.max(pct, 4)}%` }}
                                    />
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-1">
                                  {qs[0]?.ks ? (
                                    <span className="text-[11.5px] font-semibold text-slate-500">
                                      {qs.length} soru · <span className="text-emerald-600">{td} D</span>
                                      {qs.some((q) => q.u) ? (
                                        ty + tb > 0 && <> · <span className="text-rose-500" title="Karne yanlış/boş ayrımını vermiyor">{ty + tb} kaçırılan</span></>
                                      ) : (
                                        <>
                                          {ty > 0 && <> · <span className="text-rose-500">{ty} Y</span></>}
                                          {tb > 0 && <> · <span className="text-slate-400">{tb} B</span></>}
                                        </>
                                      )}
                                    </span>
                                  ) : qs.map((q) => (
                                    <span
                                      key={q.n}
                                      title={`Soru ${q.n}: doğru ${q.dc}, cevap ${q.oc ?? 'boş'}`}
                                      className={`flex h-6 w-6 items-center justify-center rounded-lg text-[10px] font-semibold ${dot(q.r)}`}
                                    >
                                      {q.n}
                                    </span>
                                  ))}
                                </div>
                                <span className={`w-10 flex-shrink-0 text-right text-[11.5px] font-semibold ${pct >= 70 ? 'text-emerald-600' : pct >= 40 ? 'text-amber-600' : 'text-rose-500'}`}>%{pct}</span>
                              </div>
                            );
                          })}
                        </div>
                      </details>
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-[10.5px] text-slate-400">
                  <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-emerald-500" />Doğru</span>
                  <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-rose-500" />Yanlış</span>
                  <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-slate-200" />Boş</span>
                  <span>· Kutudaki sayı soru numarasıdır, üzerine gelince cevap görünür.</span>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Herhangi bir ders ortalaması var mı (çubuk açıklaması yalnızca o zaman gösterilir)
function hasSubjectAverages(avgs: Record<string, unknown>) {
  return Object.keys(avgs).some((k) => k !== 'toplam' && avgs[k] != null);
}

// ─── Tek bir denemenin ders ders D/Y/Net dökümü ──────────────────
// Bu bileşen, deneme sonuçları sayfasındaki formatla birebir aynı
// görünümü, karşılaştırma modalında VE öğrenci detay sayfasında
// kullanabilmek için ayrı bir bileşen olarak dışa aktarılmıştır.
// `previous` verilirse, her dersin netinin yanında bir önceki
// denemeye göre yükseliş/düşüş/eşitlik oku gösterilir.
export function ExamSubjectBreakdown({ exam, previous }: { exam: any; previous?: any }) {
  const subjects = subjectsFor(exam.exam_type);
  const typeBadge = TYPE_BADGE[exam.exam_type] ?? 'bg-gray-100 text-gray-500';
  const dateLabel = new Date(exam.exam_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center justify-between gap-2 border-b border-gray-100 px-4 py-3">
        <div className="min-w-0">
          <div className="truncate text-[13px] font-semibold text-gray-900">{exam.exam_name}</div>
          <div className="text-[11px] text-gray-400">{dateLabel} · {exam.students?.full_name}{exam.entered_by_student && <span className="ml-1 rounded bg-violet-100 px-1 py-px font-semibold text-violet-700">öğrenci girdi</span>}</div>
        </div>
        <span className={`flex-shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${typeBadge}`}>{exam.exam_type}</span>
      </div>

      <div className="grid grid-cols-2 gap-2 p-3.5 sm:grid-cols-3">
        {subjects.map((s, i) => {
          const c = subjectColor(i);
          const r = exam.subject_results?.[s.key];
          const hasData = !!r;
          const d = Number(r?.dogru) || 0;
          const y = Number(r?.yanlis) || 0;
          const net = getSubjectNet(r, exam.exam_type);
          const prevR = previous?.subject_results?.[s.key];
          const prevNet = previous ? getSubjectNet(prevR, previous.exam_type) : null;
          return (
            <div key={s.key} className={`rounded-lg border p-2.5 ${c.border} ${c.bg}`}>
              <div className={`mb-1 flex items-center gap-1.5 text-[11px] font-semibold ${c.text}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
                {s.label}
              </div>
              {hasData ? (
                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] text-gray-500">{d}D · {y}Y</span>
                  <span className="flex items-center gap-1 text-[13px] font-bold text-gray-800">
                    {net}
                    <TrendIcon current={net} previous={prevR ? prevNet : null} />
                  </span>
                </div>
              ) : (
                <span className="text-[11px] text-gray-300">Veri yok</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/60 px-4 py-2.5">
        <span className="text-[11px] font-medium text-gray-500">Toplam Net</span>
        <span className="flex items-center gap-1 text-[15px] font-bold text-gray-900">
          {exam.net_score}
          <TrendIcon current={exam.net_score} previous={previous ? previous.net_score : null} />
        </span>
      </div>
    </div>
  );
}

// Seçilen denemelerde geçen tüm dersleri (tekrarsız) birleştirir.
// Karşılaştırmada "aynı ders" birden çok deneme türünde farklı
// anahtarlarla eşleşse bile, ilk gördüğü tanım kullanılır.
function unionSubjects(exams: any[]): SubjectDef[] {
  const map = new Map<string, SubjectDef>();
  exams.forEach((e) => {
    subjectsFor(e.exam_type).forEach((s) => {
      if (!map.has(s.key)) map.set(s.key, s);
    });
  });
  return Array.from(map.values());
}

// Tek bir dersin, seçilen tüm denemelerdeki sonucunu yan yana gösteren satır.
// Böylece "Türkçe" gibi bir dersin farklı denemelerdeki net değişimi
// tek bakışta, aynı blokta karşılaştırılabilir.
// Satırlar: dersler · Sütunlar: denemeler (kronolojik). Tek bakışta sığar.
function SubjectCompareTable({ exams, showAverage = false }: { exams: any[]; showAverage?: boolean }) {
  const subjects = unionSubjects(exams);
  const round2 = (n: number) => Math.round(n * 100) / 100;
  const mean = (vals: number[]) => (vals.length ? round2(vals.reduce((a, b) => a + b, 0) / vals.length) : null);
  const totalAvg = mean(exams.map((e) => Number(e.net_score) || 0));
  return (
    <div className="print-avoid rounded-lg border border-gray-200 bg-white">
      <table className="w-full table-fixed border-collapse text-[11px]">
        <thead>
          <tr className="bg-gray-50">
            <th className="w-[88px] px-2 py-1.5 text-left font-medium text-gray-500">Ders</th>
            {exams.map((e) => (
              <th key={e.id} className="border-l border-gray-200 px-1.5 py-1.5 text-center">
                <div className="truncate font-medium text-gray-700" title={e.exam_name}>
                  {e.exam_name}
                </div>
                <div className="text-[9.5px] font-normal text-gray-400">
                  {new Date(e.exam_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                </div>
              </th>
            ))}
            {showAverage && (
              <th className="border-l-2 border-gray-300 bg-blue-50/60 px-1.5 py-1.5 text-center">
                <div className="font-semibold text-blue-700">Ortalama</div>
                <div className="text-[9.5px] font-normal text-gray-400">{exams.length} deneme</div>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {subjects.map((s, si) => {
            const c = subjectColor(si);
            return (
              <tr key={s.key} className="border-t border-gray-100">
                <td className={`whitespace-nowrap px-2 py-1 font-semibold ${c.bg} ${c.text}`}>
                  <span className="inline-flex items-center gap-1">
                    <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
                    {s.label}
                  </span>
                </td>
                {exams.map((e, i) => {
                  const r = e.subject_results?.[s.key];
                  const prevExam = i > 0 ? exams[i - 1] : null;
                  const prevR = prevExam?.subject_results?.[s.key];
                  const net = getSubjectNet(r, e.exam_type);
                  const prevNet = prevExam && prevR ? getSubjectNet(prevR, prevExam.exam_type) : null;
                  return (
                    <td key={e.id} className="border-l border-gray-100 px-1.5 py-1 text-center">
                      {r ? (
                        <>
                          <div className="text-[9.5px] leading-tight text-gray-400">
                            {Number(r.dogru) || 0}D · {Number(r.yanlis) || 0}Y
                          </div>
                          <div className="flex items-center justify-center gap-0.5 text-[12px] font-bold leading-tight text-gray-800">
                            {net}
                            <TrendIcon current={net} previous={prevR ? prevNet : null} />
                          </div>
                        </>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                  );
                })}
                {showAverage && (() => {
                  const have = exams.filter((e) => !!e.subject_results?.[s.key]);
                  const aNet = mean(have.map((e) => getSubjectNet(e.subject_results[s.key], e.exam_type)));
                  const aD = mean(have.map((e) => Number(e.subject_results[s.key].dogru) || 0));
                  const aY = mean(have.map((e) => Number(e.subject_results[s.key].yanlis) || 0));
                  return (
                    <td className="border-l-2 border-gray-300 bg-blue-50/40 px-1.5 py-1 text-center">
                      {aNet === null ? (
                        <span className="text-gray-300">—</span>
                      ) : (
                        <>
                          <div className="text-[9.5px] leading-tight text-gray-400">{aD}D · {aY}Y</div>
                          <div className="text-[12px] font-bold leading-tight text-blue-700">{aNet}</div>
                        </>
                      )}
                    </td>
                  );
                })()}
              </tr>
            );
          })}
          <tr className="border-t border-gray-200 bg-gray-50">
            <td className="px-2 py-1.5 font-semibold text-gray-700">Toplam Net</td>
            {exams.map((e, i) => (
              <td key={e.id} className="border-l border-gray-200 px-1.5 py-1.5 text-center">
                <span className="flex items-center justify-center gap-0.5 text-[13px] font-bold text-gray-900">
                  {e.net_score}
                  <TrendIcon current={e.net_score} previous={i > 0 ? exams[i - 1].net_score : null} />
                </span>
              </td>
            ))}
            {showAverage && (
              <td className="border-l-2 border-gray-300 bg-blue-50/60 px-1.5 py-1.5 text-center">
                <span className="text-[13px] font-bold text-blue-700">{totalAvg}</span>
              </td>
            )}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

// ─── Zikzak (inişli çıkışlı) çizgi grafik ───────────────────────
// Deneme çubukları yerine, öğrenci bazlı net/puan trendini gösteren
// sade bir SVG çizgi grafik. Birden fazla öğrenci seçiliyse her biri
// kendi renginde ayrı bir çizgi olarak çizilir.
const STUDENT_LINE_COLORS = ['#2563EB', '#7C3AED', '#0D9488', '#EA580C', '#DB2777'];

interface ChartSeries {
  name: string;
  color: string;
  values: (number | null)[];
}

function ZigzagChart({ labels, series }: { labels: string[]; series: ChartSeries[] }) {
  const width = 560;
  const height = 126;
  const pad = { top: 20, right: 26, bottom: 20, left: 26 }; // etiketler (ilk/son nokta) kırpılmasın diye yan boşluk
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const allValues = series.flatMap((s) => s.values.filter((v): v is number => v !== null));
  if (allValues.length === 0 || labels.length === 0) return null;

  const minV = Math.min(0, ...allValues);
  const maxV = Math.max(...allValues, minV + 1);
  const xStep = labels.length > 1 ? innerW / (labels.length - 1) : 0;
  const xFor = (i: number) => pad.left + i * xStep;
  const yFor = (v: number) => pad.top + innerH - ((v - minV) / (maxV - minV || 1)) * innerH;

  return (
    <div>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ minWidth: Math.max(260, labels.length * 52) }}>
          {[0, 0.25, 0.5, 0.75, 1].map((f) => {
            const y = pad.top + innerH * f;
            return <line key={f} x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="#F1F5F9" strokeWidth={1} />;
          })}
          {labels.map((l, i) => (
            <text key={i} x={xFor(i)} y={height - 4} fontSize={9.5} textAnchor="middle" fill="#9CA3AF">{l}</text>
          ))}
          {series.map((s, si) => {
            const pts = s.values
              .map((v, i) => (v === null ? null : `${xFor(i)},${yFor(v)}`))
              .filter(Boolean)
              .join(' ');
            return (
              <g key={si}>
                <polyline points={pts} fill="none" stroke={s.color} strokeWidth={2.25} strokeLinejoin="round" strokeLinecap="round" />
                {s.values.map((v, i) => (
                  v === null ? null : (
                    <circle key={`c${i}`} cx={xFor(i)} cy={yFor(v)} r={3.5} fill={s.color} stroke="white" strokeWidth={1.5} />
                  )
                ))}
                {s.values.map((v, i) => (
                  v === null ? null : (
                    <text key={`t${i}`} x={xFor(i)} y={yFor(v) - 8} fontSize={10.5} fontWeight={700} textAnchor="middle" fill={s.color}>{v}</text>
                  )
                ))}
              </g>
            );
          })}
        </svg>
      </div>
      {series.length > 1 && (
        <div className="mt-1.5 flex flex-wrap gap-3">
          {series.map((s, i) => (
            <div key={i} className="flex items-center gap-1.5 text-[11px] text-gray-500">
              <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
              {s.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Yapay zeka analiz sonucu tipleri ──────────────────────────

type StudentAnalysis = StudentAnalysisView & { student_id?: string; analiz_id?: string };

interface ExamAnalysisResult {
  ogrenciler: StudentAnalysis[];
  karsilastirma: string | null;
  kaynak?: string;
}

// ─── Karşılaştırma modalı — alt alta, ders renkli, trend oklu ──

function ExamCompareModal({ exams, onClose }: { exams: any[]; onClose: () => void }) {
  // Kronolojik sıra: ilk deneme en üstte (solda), son deneme en altta (sağda)
  const sortedExams = useMemo(
    () => [...exams].sort((a, b) => (a.exam_date < b.exam_date ? -1 : a.exam_date > b.exam_date ? 1 : 0)),
    [exams]
  );

  // Öğrenciye göre grupla, her öğrencinin kendi denemeleri kronolojik sırada
  const byStudent = useMemo(() => {
    const map = new Map<string, any[]>();
    sortedExams.forEach((e) => {
      const arr = map.get(e.student_id) ?? [];
      arr.push(e);
      map.set(e.student_id, arr);
    });
    return Array.from(map.values());
  }, [sortedExams]);

  const studentCount = byStudent.length;

  // Tüm seçili denemelerde geçen dersler — alttaki "ders bazlı trend" seçici için.
  const allSubjects = useMemo(() => unionSubjects(sortedExams), [sortedExams]);
  const [selectedSubjectKey, setSelectedSubjectKey] = useState('');
  const activeSubjectKey = selectedSubjectKey || allSubjects[0]?.key || '';

  // Grafiklerin x ekseni: tek öğrenci seçiliyse gerçek deneme adı/tarihi,
  // birden çok öğrenci seçiliyse (farklı denemeler olabileceğinden) sıra numarası.
  const maxSeqLen = Math.max(...byStudent.map((se) => se.length), 1);
  const chartLabels = studentCount === 1
    ? byStudent[0].map((e) => new Date(e.exam_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }))
    : Array.from({ length: maxSeqLen }, (_, i) => `${i + 1}.`);

  const netChartSeries: ChartSeries[] = byStudent.map((se, i) => ({
    name: se[0].students?.full_name ?? `Öğrenci ${i + 1}`,
    color: STUDENT_LINE_COLORS[i % STUDENT_LINE_COLORS.length],
    values: Array.from({ length: chartLabels.length }, (_, idx) => se[idx] ? se[idx].net_score : null),
  }));

  const subjectChartSeries: ChartSeries[] = byStudent.map((se, i) => ({
    name: se[0].students?.full_name ?? `Öğrenci ${i + 1}`,
    color: STUDENT_LINE_COLORS[i % STUDENT_LINE_COLORS.length],
    values: Array.from({ length: chartLabels.length }, (_, idx) => {
      const e = se[idx];
      if (!e) return null;
      const r = e.subject_results?.[activeSubjectKey];
      return r ? getSubjectNet(r, e.exam_type) : null;
    }),
  }));

  const [includeMeetings, setIncludeMeetings] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ExamAnalysisResult | null>(null);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [shared, setShared] = useState<Record<string, 'busy' | 'ok' | string>>({});

  // Analizi öğrencinin paneline gönderir (öğrenciye bildirim gider)
  // Yalnızca yapay zekâ analizini yazdır (karşılaştırma tabloları ve grafikler basılmaz)
  function printAnalysisOnly() {
    document.body.classList.add('print-ai-only');
    const done = () => { document.body.classList.remove('print-ai-only'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  }

  async function shareToStudent(analizId: string) {
    setShared((p) => ({ ...p, [analizId]: 'busy' }));
    const { error } = await (createClient() as any).rpc('share_exam_analysis', { p_id: analizId });
    setShared((p) => ({ ...p, [analizId]: error ? error.message : 'ok' }));
  }

  async function handleAnalyze() {
    setAnalyzing(true);
    setAnalysisError(null);
    setSaved(false);
    try {
      const res = await fetch('/api/analiz/deneme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examIds: sortedExams.map((e) => e.id),
          includeMeetings,
        }),
      });
      // Sunucu süre aşımında JSON yerine düz metin hata sayfası dönebilir
      const raw = await res.text();
      let data: any = null;
      try { data = JSON.parse(raw); } catch { /* JSON değil */ }
      if (!res.ok || !data) {
        throw new Error(data?.error ?? (res.status === 504 || !data
          ? 'Analiz zaman aşımına uğradı. Biraz sonra tekrar deneyin ya da daha az deneme seçin.'
          : 'Analiz başarısız oldu.'));
      }
      setAnalysisResult(data.analysis);
      setSaveError(data.saveError ?? null);
      setSaved((data.analysis?.ogrenciler ?? []).some((o: StudentAnalysis) => !!o.analiz_id));
    } catch (err: any) {
      setAnalysisError(err.message ?? 'Bir hata oluştu.');
    } finally {
      setAnalyzing(false);
    }
  }
    const landscape = sortedExams.length >= 4;
    return createPortal(
    <div className="compare-portal fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3">
      <div className="compare-print-root max-h-[94vh] w-full max-w-6xl overflow-y-auto rounded-xl border border-gray-200 bg-white p-4 shadow-xl">
        <style jsx global>{`
          @media print {
            @page { size: ${landscape ? 'A4 landscape' : 'A4 portrait'}; margin: 8mm; }
            * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            body > *:not(.compare-portal) { display: none !important; }
            .compare-portal {
              position: static !important;
              display: block !important;
              height: auto !important;
              overflow: visible !important;
              background: white !important;
              padding: 0 !important;
            }
            .compare-print-root {
              max-width: none !important;
              max-height: none !important;
              width: 100% !important;
              overflow: visible !important;
              border: 0 !important;
              box-shadow: none !important;
              padding: 0 !important;
              zoom: 0.9 !important;
            }
            .compare-print-root .no-print { display: none !important; }
            .compare-print-root .print-avoid { break-inside: avoid; page-break-inside: avoid; }
            body.print-ai-only .compare-print-root *:not(:has(.ai-print)):not(.ai-print):not(.ai-print *) { display: none !important; }
          }
        `}</style>

        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-gray-900">Deneme Analizi</h3>
          <div className="no-print flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
            >
              <IconPrinter size={14} /> Yazdır
            </button>
            <button onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100">
              <IconX size={18} />
            </button>
          </div>
        </div>
        
                {/* Üstte tablo(lar), altında iki grafik yan yana */}
        <div className="space-y-3">
          {byStudent.map((studentExams) => (
            <div key={studentExams[0].student_id}>
              {studentCount > 1 && (
                <div className="mb-1 text-[12px] font-semibold text-gray-800">
                  {studentExams[0].students?.full_name}
                </div>
              )}
              <SubjectCompareTable exams={studentExams} showAverage={studentCount === 1} />
            </div>
          ))}

          <div className="grid items-start gap-3 sm:grid-cols-2 print:grid-cols-2">
            <div className="print-avoid rounded-lg border border-gray-100 bg-gray-50/60 p-3">
              <div className="mb-1 text-[12px] font-semibold text-gray-600">Toplam Net Trendi</div>
              <ZigzagChart labels={chartLabels} series={netChartSeries} />
            </div>

            {allSubjects.length > 0 && (
              <div className="print-avoid rounded-lg border border-gray-100 bg-gray-50/60 p-3">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-gray-600">Ders Bazlı Net Trendi</span>
                  <select
                    value={activeSubjectKey}
                    onChange={(ev) => setSelectedSubjectKey(ev.target.value)}
                    className="no-print rounded-md border border-gray-200 bg-white px-2 py-1 text-[12px] text-gray-700"
                  >
                    {allSubjects.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                  <span className="hidden text-[11px] text-gray-500 print:inline">
                    {allSubjects.find((s) => s.key === activeSubjectKey)?.label}
                  </span>
                </div>
                <ZigzagChart labels={chartLabels} series={subjectChartSeries} />
              </div>
            )}
          </div>
        </div>

        {/* Yapay zeka analizi — sonuç varsa yazdırmaya dahil */}
                <div className={`mt-3 rounded-xl border border-gray-100 bg-gradient-to-br from-[#EEF3FA] to-[#E6F7F7] p-4 ${analysisResult ? '' : 'no-print'}`}>
          {!analysisResult && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <IconSparkles size={19} className="text-blue-600" />
                  <span className="text-[15px] font-semibold text-gray-800">Yapay zeka ile analiz et</span>
                </div>
                <label className="flex items-center gap-1.5 text-[13px] text-gray-600">
                  <input
                    type="checkbox"
                    checked={includeMeetings}
                    onChange={(ev) => setIncludeMeetings(ev.target.checked)}
                    className="h-3.5 w-3.5 accent-blue-600"
                  />
                  Görüşme notlarını da dahil et
                </label>
              </div>
              <p className="mt-2 text-[13px] text-gray-500">
                {studentCount > 1
                  ? `${studentCount} farklı öğrencinin denemeleri ayrı ayrı analiz edilip aralarında kıyaslama yapılacak.`
                  : 'Genel yorum, ders ders değerlendirme, denemelerdeki ortak kazanımların analizi ve çalışma planı hazırlanacak.'}
              </p>
              <button
                onClick={handleAnalyze}
                disabled={analyzing}
                className="mt-3 flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-[14px] font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
              >
                {analyzing ? (
                  <><IconLoader2 size={16} className="animate-spin" /> Analiz ediliyor...</>
                ) : (
                  <><IconSparkles size={16} /> Yapay Zeka ile Analiz Et</>
                )}
              </button>
              {analysisError && <p className="mt-2 text-[13px] text-red-600">{analysisError}</p>}
            </>
          )}

          {analysisResult && (
            <div className="ai-print">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <IconSparkles size={19} className="text-blue-600" />
                  <span className="text-[15px] font-semibold text-gray-800">Yapay Zeka Analizi</span>
                  {saved && (
                    <span className="no-print flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      <IconCheck size={12} /> Kaydedildi
                    </span>
                  )}
                </div>
                <div className="no-print flex items-center gap-2">
                  <button type="button" onClick={printAnalysisOnly}
                    className="flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1 text-[12px] font-medium text-gray-700 hover:bg-gray-50">
                    <IconPrinter size={14} /> Analizi yazdır / PDF
                  </button>
                  <button onClick={() => setAnalysisResult(null)} className="text-[12px] text-gray-400 hover:text-gray-600">
                    Temizle
                  </button>
                </div>
              </div>

              {saveError && <p className="no-print mb-2 rounded-lg bg-amber-50 px-3 py-2 text-[12.5px] text-amber-800">{saveError}</p>}
              <div className="space-y-3">
                <div className={`grid gap-3 ${analysisResult.ogrenciler.length > 1 ? 'lg:grid-cols-2 print:grid-cols-2' : ''}`}>
                  {analysisResult.ogrenciler.map((o, i) => {
                    const st = o.analiz_id ? shared[o.analiz_id] : undefined;
                    return (
                      <div key={i} className="print-avoid rounded-xl border border-gray-100 bg-white/70 p-3 shadow-sm">
                        <AnalysisView a={o} audience="coach" />
                        {o.analiz_id && (
                          <div className="no-print mt-3 flex flex-wrap items-center gap-2">
                            <button type="button" disabled={st === 'busy' || st === 'ok'} onClick={() => shareToStudent(o.analiz_id!)}
                              className="flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-violet-700 disabled:bg-emerald-600 disabled:opacity-100">
                              {st === 'ok' ? <><IconCheck size={15} /> Öğrenciye gönderildi</> : st === 'busy' ? 'Gönderiliyor…' : <><IconSend size={15} /> Öğrenciye gönder</>}
                            </button>
                            {st && st !== 'ok' && st !== 'busy' && <span className="text-[12.5px] text-rose-600">{st}</span>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {analysisResult.kaynak && <p className="text-right text-[11px] text-gray-400">Analiz: {analysisResult.kaynak}</p>}

                {analysisResult.karsilastirma && (
                  <div className="print-avoid rounded-xl border border-purple-100 bg-purple-50/50 p-4">
                    <div className="mb-2 text-[13.5px] font-bold text-purple-800">Öğrenciler Arası Kıyaslama</div>
                    <p className="text-[13px] leading-relaxed text-purple-900">{analysisResult.karsilastirma}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
