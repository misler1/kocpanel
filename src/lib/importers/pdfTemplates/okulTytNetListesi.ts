import type { PdfTemplate, ExtractedPdfRecord, ExamQuestion, ExamRankings } from './types';
import { tokenize, clusterRows, type PdfItem, type Row, type Tok } from './items';
import { positiveStudentNumber, trUpper, toResults, type DY } from './shared';
import { parseKazanimTable, expandKazanim } from './kazanimTablosu';

// ───────────────────────── Şablon: "OKUL TYT NET LİSTESİ" + öğrenci karneleri ─────────────────────────
// Dosya iki bölümden oluşur:
//  1) "OKUL TYT NET LİSTESİ (TYT sıralı)": Sıra · Ö.No · İsim · Sınıf · her ders için D Y N · Toplam · Puan · Genel
//  2) Her öğrenci için 2 sayfalık karne:
//     - Üst bilgi: kurum, il/ilçe, sınav adı, "Öğrenci … Sınıf … Öğr.No …"
//     - Puan Türü / Puan / Genel Ortalama / Sıralamalar (Sınıf, Kurum, İlçe, İl, Genel) + Katılımlar
//     - "Ders / Test · Soru · Doğru · Yanlış · Net · Başarı % · Sınıf · Kurum · Genel" tablosu
//     - Cevap tablosu: soru numaraları, öğrenci cevapları (yanlışlar küçük harf), cevap anahtarı
//     - 2. sayfa: kazanım bazında S/D/Y özeti. Soru numarası verilmediği için sorulara bağlanamaz;
//       kazanım özeti kayıtları (ks) olarak eklenir ve kazanım analizinde kullanılır.
// Karne sayfaları varsa (en zengin veri) onlar okunur; yoksa yalnızca liste sayfaları okunur.
// pdf-parse'ın düz metni hücreleri bitiştirdiğinden okuma tamamen konum (x, y) bilgisine dayanır.

type SubjectKey =
  | 'turkce' | 'tarih' | 'cografya' | 'felsefe' | 'din' | 'felsefe_secmeli'
  | 'matematik' | 'geometri' | 'fizik' | 'kimya' | 'biyoloji'
  | 'sosyal' | 'tyt_matematik' | 'fen';

/** Karnedeki ders satırı etiketini ders anahtarına çevirir ("TYT …" alt toplamları önce denenir). */
function labelToKey(label: string): SubjectKey | null {
  const u = trUpper(label).replace(/\s+/g, ' ').trim();
  if (/^TYT SOSYAL/.test(u)) return 'sosyal';
  if (/^TYT MATEMAT[İI]K/.test(u)) return 'tyt_matematik';
  if (/^TYT FEN/.test(u)) return 'fen';
  if (/^(TYT )?T[ÜU]RK[ÇC]E/.test(u)) return 'turkce';
  if (/^TAR[İI]H/.test(u)) return 'tarih';
  if (/^CO[ĞG]RAFYA/.test(u)) return 'cografya';
  if (/^FELSEFE.*SE[ÇC]MEL[İI]/.test(u)) return 'felsefe_secmeli';
  if (/^FELSEFE/.test(u)) return 'felsefe';
  if (/^D[İI]N/.test(u)) return 'din';
  if (/^MATEMAT[İI]K/.test(u)) return 'matematik';
  if (/^GEOMETR[İI]/.test(u)) return 'geometri';
  if (/^F[İI]Z[İI]K/.test(u)) return 'fizik';
  if (/^K[İI]MYA/.test(u)) return 'kimya';
  if (/^B[İI]YOLOJ[İI]/.test(u)) return 'biyoloji';
  return null;
}

const RESULT_KEYS: SubjectKey[] = ['turkce', 'tarih', 'cografya', 'felsefe', 'din', 'matematik', 'geometri', 'fizik', 'kimya', 'biyoloji'];

/** Cevap tablosundaki testlerin soru aralıkları → ders anahtarı */
const GRID_SECTIONS: Record<string, { from: number; to: number; key: string; k: string }[]> = {
  TURKCE: [{ from: 1, to: 40, key: 'turkce', k: 'Türkçe' }],
  SOSYAL: [
    { from: 1, to: 5, key: 'tarih', k: 'Tarih-1' },
    { from: 6, to: 10, key: 'cografya', k: 'Coğrafya-1' },
    { from: 11, to: 15, key: 'felsefe', k: 'Felsefe' },
    { from: 16, to: 20, key: 'din', k: 'Din Kültürü / Felsefe (Seçmeli)' },
  ],
  MATEMATIK: [
    { from: 1, to: 30, key: 'matematik', k: 'Matematik-1' },
    { from: 31, to: 40, key: 'geometri', k: 'Geometri' },
  ],
  FEN: [
    { from: 1, to: 7, key: 'fizik', k: 'Fizik' },
    { from: 8, to: 14, key: 'kimya', k: 'Kimya' },
    { from: 15, to: 20, key: 'biyoloji', k: 'Biyoloji' },
  ],
};

function gridName(s: string): string | null {
  const u = trUpper(s);
  if (/^T[ÜU]RK[ÇC]E$/.test(u)) return 'TURKCE';
  if (/^SOSYAL$/.test(u)) return 'SOSYAL';
  if (/^MATEMAT[İI]K$/.test(u)) return 'MATEMATIK';
  if (/^FEN$/.test(u)) return 'FEN';
  return null;
}

const num = (s: string): number | null => {
  if (/^-?\d+$/.test(s)) return parseInt(s, 10);
  if (/^-?\d+,\d+$/.test(s)) return parseFloat(s.replace(',', '.'));
  return null;
};

const RANK_LABELS: [RegExp, string][] = [
  [/^S[İI]N[İI]F$/, 'sinif'],
  [/^KURUM$/, 'kurum'],
  [/^[İI]L[ÇC]E$/, 'ilce'],
  [/^[İI]L$/, 'il'],
  [/^GENEL$/, 'genel'],
];

function nearest<T extends { x: number }>(cands: T[], x: number, maxDist: number): T | null {
  let best: T | null = null;
  for (const c of cands) if (!best || Math.abs(c.x - x) < Math.abs(best.x - x)) best = c;
  return best && Math.abs(best.x - x) <= maxDist ? best : null;
}

function studentHeader(row: Row | undefined) {
  if (!row || row.toks[0]?.s !== 'Öğrenci') return null;
  const classIndex = row.toks.findIndex(token => token.s === 'Sınıf');
  if (classIndex < 2) return null;
  const rawName = row.toks.slice(1, classIndex).map(token => token.s).join(' ').trim();
  const numberIndex = row.toks.findIndex(token => /^Öğr\.?No\.?[:]?$/i.test(token.s));
  const sourceStudentNumber = numberIndex < 0 ? undefined : positiveStudentNumber(row.toks[numberIndex + 1]?.s);
  return { rawName, sourceStudentNumber };
}

// ───────────── 1) Öğrenci karnesi (sayfa başına bir öğrenci) ─────────────

function parseKarnePage(rows: Row[]): ExtractedPdfRecord | null {
  const txt = (r: Row) => r.toks.map((t) => t.s).join(' ');
  const oi = rows.findIndex((r) => studentHeader(r) !== null);
  const hi = rows.findIndex((r) => /^Ders \/ Test\b/.test(txt(r)));
  if (oi < 0 || hi < 0) return null;

  // Öğrenci adı: "Öğrenci" ile "Sınıf" arası
  const identity = studentHeader(rows[oi]);
  if (!identity) return null;
  const examName = oi > 0 ? txt(rows[oi - 1]).trim() || null : null;

  // Puan + sıralamalar
  let puan: number | undefined;
  const rankings: ExamRankings = {};
  const rhi = rows.findIndex((r, i) => i < hi && r.toks.some((t) => t.s === 'Kurum') && r.toks.some((t) => /^[İI]l[çc]e$/.test(t.s)));
  if (rhi >= 0) {
    const cols = rows[rhi].toks
      .map((t) => ({ x: t.x, key: RANK_LABELS.find(([re]) => re.test(trUpper(t.s)))?.[1] }))
      .filter((c): c is { x: number; key: string } => !!c.key);
    const assign = (toks: Tok[]) => {
      const out: Record<string, number> = {};
      for (const t of toks) {
        const v = num(t.s);
        const c = nearest(cols, t.x, 25);
        if (v !== null && Number.isInteger(v) && c && out[c.key] === undefined) out[c.key] = v;
      }
      return out;
    };
    for (let i = rhi + 1; i < hi; i++) {
      const r = rows[i];
      if (r.toks[0]?.s === 'TYT' && puan === undefined) {
        const p = r.toks[1] ? num(r.toks[1].s) : null;
        if (p !== null) puan = p;
        // ilk iki sayı (puan, genel ortalama) sıralama sütunlarının solunda kalır
        const minX = Math.min(...cols.map((c) => c.x)) - 25;
        Object.assign(rankings, assign(r.toks.filter((t) => t.x >= minX)));
      } else if (/^Kat[ıi]l[ıi]mlar$/i.test(r.toks[0]?.s ?? '')) {
        const kat = assign(r.toks.slice(1));
        if (Object.keys(kat).length) rankings.katilimci = kat;
      }
    }
  }

  // Ders tablosu: etiket · Soru · Doğru · Yanlış · Net · Başarı% · Sınıf · Kurum · Genel (ortalamalar)
  const map: Partial<Record<SubjectKey, DY>> = {};
  const averages: Record<string, number> = {};
  let gridStart = rows.length;
  for (let i = hi + 1; i < rows.length; i++) {
    const r = rows[i];
    if (/^\d+$/.test(r.toks[0]?.s ?? '')) { gridStart = i; break; } // cevap tablosunun numara satırı
    const ni = r.toks.findIndex((t) => num(t.s) !== null);
    if (ni <= 0) continue;
    const key = labelToKey(r.toks.slice(0, ni).map((t) => t.s).join(' '));
    const vals = r.toks.slice(ni).map((t) => num(t.s));
    if (!key || vals.length < 4 || vals.some((v) => v === null)) continue;
    const [soru, d, y] = vals as number[];
    if (d + y > soru) continue;
    if (!(key in map)) map[key] = { d, y };
    const genelOrt = vals.length >= 8 ? (vals[7] as number) : null;
    if (genelOrt !== null && key !== 'felsefe_secmeli' && key !== 'tyt_matematik' && averages[key] === undefined) averages[key] = genelOrt;
  }

  // Felsefe (Seçmeli), din kültürü yerine çözülen 5 soruluk alternatif test: din'e eklenir
  const sec = map.felsefe_secmeli;
  if (sec && (sec.d || sec.y)) {
    const din = map.din ?? { d: 0, y: 0 };
    map.din = { d: din.d + sec.d, y: din.y + sec.y };
  }
  const results: Record<string, DY> = {};
  for (const k of RESULT_KEYS) if (map[k]) results[k] = map[k] as DY;
  if (Object.keys(results).length < 3) return null;

  // Cevap tablosu: [numaralar] · "TYT <Test>" öğrenci cevapları · "Cevap Anahtarı" (A kitapçık harfi + cevaplar)
  const questions: ExamQuestion[] = [];
  for (let i = gridStart; i < rows.length; i++) {
    const r = rows[i];
    if (r.toks[0]?.s !== 'TYT' || !r.toks[1]) continue;
    const g = gridName(r.toks[1].s);
    const numRow = rows[i - 1];
    const keyRow = rows[i + 1];
    if (!g || !numRow || !keyRow || !/^Cevap$/.test(keyRow.toks[0]?.s ?? '')) continue;
    const nums = numRow.toks.filter((t) => /^\d{1,2}$/.test(t.s)).map((t) => ({ x: t.x, n: parseInt(t.s, 10) }));
    if (nums.length === 0) continue;
    const firstX = nums[0].x - 6;
    const cellOf = (toks: Tok[]) => {
      const out = new Map<number, string>();
      for (const t of toks) {
        if (t.x < firstX || !/^[A-Ea-e]$/.test(t.s)) continue;
        const c = nearest(nums, t.x, 6);
        if (c && !out.has(c.n)) out.set(c.n, t.s);
      }
      return out;
    };
    const ans = cellOf(r.toks.slice(2));
    const key = cellOf(keyRow.toks.slice(2));
    for (const sec2 of GRID_SECTIONS[g]) {
      for (let n = sec2.from; n <= sec2.to; n++) {
        const dc = key.get(n)?.toUpperCase();
        if (!dc) continue;
        const raw = ans.get(n);
        const oc = raw ? raw.toUpperCase() : null;
        const res: 'D' | 'Y' | 'B' = !oc ? 'B' : oc === dc ? 'D' : 'Y';
        questions.push({ s: sec2.key, n: n - sec2.from + 1, k: sec2.k, dc, oc, r: res });
      }
    }
  }

  return {
    ...identity,
    examName,
    examDate: null,
    examType: 'TYT',
    results: toResults(results),
    ...(puan !== undefined ? { puan } : {}),
    ...(questions.length ? { questions } : {}),
    ...(Object.keys(averages).length ? { averages } : {}),
    ...(Object.keys(rankings).length ? { rankings } : {}),
  };
}

/** Karnenin 2. sayfası: kazanım bazında S/D/Y (iki sütun; her ders başlığında "S D Y B%") */
function parseKazanimPage(pageItems: PdfItem[]): ExamQuestion[] {
  const rows = parseKazanimTable(pageItems, (label) => {
    const k = labelToKey(label);
    return k === 'sosyal' || k === 'tyt_matematik' || k === 'fen' ? null : k;
  });
  // Felsefe (Seçmeli) din kültürü yerine çözülen alternatif test: çözüldüyse din yerine o alınır, çözülmediyse atılır
  const dy = (key: string) => rows.filter((r) => r.s === key).reduce((a, r) => a + r.d + r.y, 0);
  const useSec = dy('felsefe_secmeli') > 0 && dy('din') === 0;
  const kept = rows
    .filter((r) => (useSec ? r.s !== 'din' : r.s !== 'felsefe_secmeli'))
    .map((r) => (r.s === 'felsefe_secmeli' ? { ...r, s: 'din' } : r));
  return expandKazanim(kept);
}

/**
 * "SONUÇ BELGESİ" cevap tablosu: her test tek metin parçasıdır, karakter sırası soru sırasıdır
 * (büyük harf doğru, küçük harf yanlış, boşluk boş). Test, ders toplamlarıyla (doğru/yanlış) tutmazsa alınmaz.
 */
function parseSonucBelgesiAnswers(pi: PdfItem[], results: Record<string, { dogru: string; yanlis: string }>): ExamQuestion[] {
  const out: ExamQuestion[] = [];
  const labels = pi.filter((i) => /^TYT\s+\S+/.test(i.str.trim()));
  for (const lab of labels) {
    const g = gridName(lab.str.trim().replace(/^TYT\s+/, ''));
    if (!g) continue;
    const ans = pi.filter((i) => Math.abs(i.y - lab.y) < 2.5 && i.x > lab.x + 30).sort((a, b) => a.x - b.x)[0];
    const keyLab = pi.filter((i) => /^Cevap Anahtar/.test(i.str.trim()) && i.y < lab.y && lab.y - i.y < 20).sort((a, b) => b.y - a.y)[0];
    if (!ans || !keyLab) continue;
    const keyStr = pi.filter((i) => Math.abs(i.y - keyLab.y) < 2.5 && /^[A-E]{5,}$/.test(i.str.trim())).sort((a, b) => b.str.length - a.str.length)[0]?.str.trim();
    if (!keyStr) continue;
    out.push(...answerString(g, ans.str, keyStr, results));
  }
  return out;
}

/**
 * Tek metin parçası olarak verilen bir testin cevapları (karakter sırası = soru sırası; büyük harf doğru,
 * küçük harf yanlış, boşluk boş) → soru kayıtları. Ders toplamlarıyla (doğru/yanlış) tutmazsa hiçbiri alınmaz.
 */
function answerString(g: string, ansStr: string, keyStr: string, results: Record<string, { dogru: string; yanlis: string }>): ExamQuestion[] {
  const a = ansStr.replace(/\s+$/, '').padEnd(keyStr.length, ' ');
  if (a.length !== keyStr.length) return [];
  const at = (n: number) => { const c = a[n - 1]; return c && /[A-Ea-e]/.test(c) ? c : null; };

  // Sosyal 25 soruluk: 21–25 Felsefe (Seçmeli), din yerine çözülmüşse din sayılır
  let sections = GRID_SECTIONS[g];
  if (g === 'SOSYAL' && keyStr.length === 25) {
    const dinBlank = [16, 17, 18, 19, 20].every((n) => !at(n));
    const secUsed = [21, 22, 23, 24, 25].some((n) => at(n));
    if (dinBlank && secUsed) sections = [...sections.slice(0, 3), { from: 21, to: 25, key: 'din', k: 'Felsefe (Seçmeli)' }];
  }
  const qs: ExamQuestion[] = [];
  for (const sec of sections) {
    for (let n = sec.from; n <= sec.to; n++) {
      const dc = keyStr[n - 1];
      if (!dc) continue;
      const raw = at(n);
      const oc = raw ? raw.toUpperCase() : null;
      qs.push({ s: sec.key, n: n - sec.from + 1, k: sec.k, dc, oc, r: !oc ? 'B' : raw === oc && oc === dc ? 'D' : 'Y' });
    }
  }
  // Güvenlik: her ders için doğru/yanlış sayıları sonuç tablosuyla aynı olmalı
  const ok = sections.every((sec) => {
    const r = results[sec.key];
    if (!r) return true;
    const list = qs.filter((q) => q.s === sec.key);
    return list.filter((q) => q.r === 'D').length === Number(r.dogru) && list.filter((q) => q.r === 'Y').length === Number(r.yanlis);
  });
  return ok ? qs : [];
}

/**
 * Karnenin bir başka düzeni (tek sayfa, öğrenci başına): üstte "Öğrenci Sıra No" / "Sınava Katılan Öğrenci Sayısı"
 * (Şube · Kurum · İlçe · İl · Genel), ortada her test için "Cevap Anahtarı" ve "Cevaplarınız" metinleri,
 * altta kazanım tablosu ("S D Y B%", ders başlıkları "Türkçe 0 0 0 0" biçiminde).
 * Netler/puan liste sayfasından okunur; buradan sıralamalar, soru soru cevaplar ve kazanım özeti eklenir.
 */
function attachSiraNoKarne(items: PdfItem[], records: ExtractedPdfRecord[]) {
  const norm = (s: string) => trUpper(s).replace(/\s+/g, ' ').trim();
  const pages = [...new Set(items.filter((i) => /^[ÖO]ğrenci S[ıi]ra No$/i.test(i.str.trim())).map((i) => i.page))];
  if (!pages.length || !records.length) return;
  const byName = new Map(records.map((r) => [norm(r.rawName), r]));
  const cx = (i: PdfItem) => i.x + i.w / 2;
  for (const page of pages) {
    const pi = items.filter((i) => i.page === page && i.str.trim() !== '');
    if (!pi.some((i) => /^Cevaplar[ıi]n[ıi]z$/.test(i.str.trim()))) continue;

    // Ad: sol kenarda "12-Ü  -  0" (şube - numara) satırının hemen altı
    const subeLine = pi.find((i) => i.x < 40 && /\S\s+-\s+\S+$/.test(i.str.trim()) && !i.str.includes('/'));
    if (!subeLine) continue;
    const below = pi.filter((i) => i.x < 40 && i.y < subeLine.y - 2 && i.y > subeLine.y - 25).sort((a, b) => b.y - a.y);
    if (!below.length) continue;
    const name = norm(below.filter((i) => Math.abs(i.y - below[0].y) < 2).map((i) => i.str).join(' '));
    const rec = byName.get(name)
      ?? records.find((r) => { const n = norm(r.rawName); return n.length >= 5 && (name.startsWith(n) || n.startsWith(name)); });
    if (!rec || rec.questions?.length) continue;

    // Sıralamalar
    const sira = pi.find((i) => /^[ÖO]ğrenci S[ıi]ra No$/i.test(i.str.trim()));
    const kat = pi.find((i) => /^S[ıi]nava Kat[ıi]lan/i.test(i.str.trim()));
    const hdr = pi
      .filter((i) => sira && i.y > sira.y && i.y - sira.y < 25)
      .map((i) => ({ x: cx(i), key: RANK_LABELS.find(([re]) => re.test(trUpper(i.str.trim())))?.[1] ?? (/^[ŞS]UBE$/.test(trUpper(i.str.trim())) ? 'sube' : undefined) }))
      .filter((c): c is { x: number; key: string } => !!c.key);
    const rowVals = (lab?: PdfItem) => {
      const o: Record<string, number> = {};
      if (!lab) return o;
      for (const it of pi.filter((i) => Math.abs(i.y - lab.y) < 2 && i.x > lab.x + lab.w)) {
        const v = num(it.str.trim());
        const c = nearest(hdr, cx(it), 15);
        if (v !== null && Number.isInteger(v) && c && o[c.key] === undefined) o[c.key] = v;
      }
      return o;
    };
    const rk = rowVals(sira);
    if (Object.keys(rk).length) {
      const katilimci = rowVals(kat);
      rec.rankings = { ...(rec.rankings ?? {}), ...rk, ...(Object.keys(katilimci).length ? { katilimci } : {}) };
    }

    // Soru soru cevaplar: her "Cevap Anahtarı" etiketinin hemen altında "Cevaplarınız"; test, aynı yarıdaki en yakın
    // üstteki "TYT <Test>" satırından anlaşılır
    const results = rec.results as Record<string, { dogru: string; yanlis: string }>;
    const answers: ExamQuestion[] = [];
    const half = (x: number) => (x < 300 ? 0 : 1);
    for (const kl of pi.filter((i) => /^Cevap Anahtar/.test(i.str.trim()))) {
      const keyStr = pi.filter((i) => Math.abs(i.y - kl.y) < 2.5 && /^[A-E]{5,}$/.test(i.str.trim())).sort((a, b) => b.str.length - a.str.length)[0];
      const al = pi.find((i) => /^Cevaplar[ıi]n[ıi]z$/.test(i.str.trim()) && half(i.x) === half(kl.x) && kl.y - i.y > 5 && kl.y - i.y < 25);
      if (!keyStr || !al) continue;
      const ans = items.find((i) => i.page === page && Math.abs(i.y - al.y) < 2.5 && i.x > al.x + 30 && half(i.x) === half(al.x) && /[A-Ea-e]/.test(i.str));
      if (!ans) continue;
      const lab = pi.filter((i) => /^TYT\s+\S+$/.test(i.str.trim()) && half(i.x) === half(kl.x) && i.y > kl.y && i.y - kl.y < 120)
        .sort((a, b) => a.y - b.y)[0];
      const g = lab ? gridName(lab.str.trim().replace(/^TYT\s+/, '')) : null;
      if (!g) continue;
      answers.push(...answerString(g, ans.str, keyStr.str.trim(), results));
    }
    const kz = parseKazanimPage(pi);
    if (answers.length || kz.length) rec.questions = [...answers, ...kz];
  }
}

/**
 * Karnenin başka bir düzeni: "SONUÇ BELGESİ" — tek sayfa, solda "Ders · Soru · Doğru · Yanlış · Net" tablosu,
 * sağ yarıda "DERSLERE GÖRE ANALİZ" kazanım tablosu; öğrenci adı "Öğrenci  Numara  Sınıf" satırının altındaki satırda.
 * Netler/puan/sıralama liste sayfasından okunur; buradan yalnızca kazanım özeti (ks) eklenir, kayıt ada göre eşlenir.
 */
function attachSonucBelgesiKazanim(items: PdfItem[], records: ExtractedPdfRecord[]) {
  const pages = [...new Set(items.filter((i) => /DERSLERE\s+G[ÖO]RE\s+ANAL[İI]Z/i.test(i.str)).map((i) => i.page))];
  if (!pages.length || !records.length) return;
  const norm = (s: string) => trUpper(s).replace(/\s+/g, ' ').trim();
  const byName = new Map(records.map((r) => [norm(r.rawName), r]));
  for (const page of pages) {
    const pi = items.filter((i) => i.page === page && i.str.trim() !== '');
    const head = pi.find((i) => i.str.trim() === 'Öğrenci');
    const title = pi.find((i) => /DERSLERE\s+G[ÖO]RE\s+ANAL[İI]Z/i.test(i.str));
    if (!head || !title) continue;
    // Ad: başlığın hemen altındaki satırda, "Numara" sütununun solunda kalan parçalar
    const numX = pi.find((i) => i.str.trim() === 'Numara' && Math.abs(i.y - head.y) < 2)?.x ?? head.x + 150;
    const below = pi.filter((i) => i.y < head.y - 2 && i.y > head.y - 25 && i.x < numX - 2).sort((a, b) => b.y - a.y || a.x - b.x);
    if (!below.length) continue;
    const nameY = below[0].y;
    const name = norm(below.filter((i) => Math.abs(i.y - nameY) < 2).map((i) => i.str).join(' '));
    const rec = name ? byName.get(name) : undefined;
    if (!rec || rec.questions?.some((q) => q.ks)) continue;
    // Soru soru cevaplar (sol yarı): "TYT <Test>" satırında öğrencinin cevapları, altındaki "Cevap Anahtarı" satırında anahtar
    const answers = parseSonucBelgesiAnswers(pi.filter((i) => i.x < title.x - 20), rec.results as Record<string, { dogru: string; yanlis: string }>);
    if (answers.length && !rec.questions?.some((q) => !q.ks)) rec.questions = [...answers, ...(rec.questions ?? [])];
    // Sağ yarı: kazanım tablosu (başlık "DERSLERE GÖRE ANALİZ"in solundaki sütun sınırından itibaren)
    const leftEdge = Math.min(...pi.filter((i) => Math.abs(i.y - title.y) < 20 && i.x > title.x - 120).map((i) => i.x)) - 5;
    const kz = parseKazanimPage(pi.filter((i) => i.x >= Math.min(leftEdge, title.x - 10)));
    if (kz.length) rec.questions = [...(rec.questions ?? []), ...kz];
  }
}

// ───────────── 2) Okul net listesi (karneler yoksa) ─────────────

const LIST_GROUPS: (SubjectKey | 'toplam')[] = [
  'turkce', 'tarih', 'cografya', 'felsefe', 'din', 'felsefe_secmeli',
  'matematik', 'geometri', 'fizik', 'kimya', 'biyoloji', 'toplam',
];

function parseListPages(raw: PdfItem[]): { records: ExtractedPdfRecord[]; examName: string | null } {
  const records: ExtractedPdfRecord[] = [];
  let examName: string | null = null;
  const cx = (i: PdfItem) => i.x + i.w / 2;
  const pages = [...new Set(raw.map((i) => i.page))].sort((a, b) => a - b);
  for (const page of pages) {
    const pi = raw.filter((i) => i.page === page && i.str.trim() !== '');
    if (!pi.some((i) => /TYT NET L[İI]STES[İI]/i.test(i.str))) continue;

    // Sınav adı ve katılımcı sayıları: "SINAV ADI" başlığının altındaki satır
    const sinav = pi.find((i) => /^SINAV ADI$/.test(i.str.trim()));
    const katHdr = pi.filter((i) => sinav && Math.abs(i.y - sinav.y) < 2 && i.x > sinav.x + 60);
    const katilimci: Record<string, number> = {};
    if (sinav) {
      const below = pi.filter((i) => i.y < sinav.y - 5 && i.y > sinav.y - 25);
      const nameItems = below.filter((i) => i.x > sinav.x - 150 && i.x < (katHdr[0]?.x ?? Infinity) - 5).sort((a, b) => a.x - b.x);
      if (!examName && nameItems.length) examName = nameItems.map((i) => i.str.trim()).join(' ').replace(/\s+/g, ' ');
      const keys = ['kurum', 'ilce', 'il', 'genel'];
      const hdr = katHdr.sort((a, b) => a.x - b.x).map((h, k) => ({ x: cx(h), key: keys[k] }));
      for (const it of below) {
        const v = num(it.str.trim());
        const c = nearest(hdr, cx(it), 20);
        if (v !== null && c && c.key) katilimci[c.key] = v;
      }
    }

    // Sütun başlıkları: 12 × (D Y N) · Puan · Genel
    const dyn = pi.filter((i) => /^[DYN]$/.test(i.str.trim()));
    const dynY = dyn.length ? dyn[0].y : null;
    if (dynY === null) continue;
    const hdr = dyn.filter((i) => Math.abs(i.y - dynY) < 2).sort((a, b) => a.x - b.x);
    const cols: { x: number; g: number; f: 'D' | 'Y' | 'N' | 'P' | 'G' }[] = [];
    let g = -1;
    for (const h of hdr) {
      const f = h.str.trim() as 'D' | 'Y' | 'N';
      if (f === 'D') g++;
      cols.push({ x: cx(h), g, f });
    }
    if (g + 1 !== LIST_GROUPS.length) continue;
    const puanH = pi.find((i) => /^Puan$/.test(i.str.trim()) && Math.abs(i.y - dynY) < 2);
    const genelH = pi.find((i) => /^Genel$/.test(i.str.trim()) && Math.abs(i.y - dynY) < 2);
    if (puanH) cols.push({ x: cx(puanH), g: -1, f: 'P' });
    if (genelH) cols.push({ x: cx(genelH), g: -1, f: 'G' });
    const sinifH = pi.find((i) => /^S[ıi]n[ıi]f$/.test(i.str.trim()) && i.y > dynY);
    const firstColX = Math.min(...cols.map((c) => c.x)) - 10;

    // Satırlar: x < 40'ta sıra numarası olan satırlar
    const lines = new Map<number, PdfItem[]>();
    for (const it of pi.filter((i) => i.y < dynY - 2)) {
      const key = [...lines.keys()].find((y) => Math.abs(y - it.y) < 2) ?? it.y;
      lines.set(key, [...(lines.get(key) ?? []), it]);
    }
    for (const its of [...lines.values()]) {
      its.sort((a, b) => a.x - b.x);
      const sira = its[0];
      if (!/^\d+$/.test(sira.str.trim()) || sira.x > 40) continue;
      const sinifX = sinifH ? sinifH.x - 3 : 128;
      const nameItems = its.filter((i) => i.x > 55 && i.x < sinifX && !/^\d+$/.test(i.str.trim()));
      const rawName = nameItems.map((i) => i.str.trim()).join(' ').replace(/\s+/g, ' ').trim();
      if (!rawName) continue;

      const dy: Record<string, Partial<DY>> = {};
      let puan: number | undefined;
      let genel: number | undefined;
      for (const it of its) {
        if (it.x + it.w < firstColX) continue;
        const v = num(it.str.trim());
        if (v === null) continue;
        const c = nearest(cols, cx(it), 9);
        if (!c) continue;
        if (c.f === 'P') puan = v;
        else if (c.f === 'G') genel = v;
        else if (c.f === 'D' || c.f === 'Y') {
          const k = LIST_GROUPS[c.g];
          dy[k] = { ...(dy[k] ?? {}), [c.f === 'D' ? 'd' : 'y']: v };
        }
      }
      const get = (k: string): DY | null => (dy[k] && (dy[k].d !== undefined || dy[k].y !== undefined) ? { d: dy[k].d ?? 0, y: dy[k].y ?? 0 } : null);
      const results: Record<string, DY> = {};
      for (const k of RESULT_KEYS) {
        const v = get(k);
        if (v) results[k] = v;
      }
      const sec = get('felsefe_secmeli');
      if (sec && (sec.d || sec.y)) results.din = { d: (results.din?.d ?? 0) + sec.d, y: (results.din?.y ?? 0) + sec.y };
      if (Object.keys(results).length < 3) continue;

      // Puanı hesaplanmayan (netleri çok düşük) öğrenciler sıralamaya girmez
      const rankings: ExamRankings = puan !== undefined ? { kurum: parseInt(sira.str, 10) } : {};
      if (genel !== undefined) rankings.genel = genel;
      if (Object.keys(katilimci).length) rankings.katilimci = { ...katilimci };
      const numberCell = its[1];
      const sourceStudentNumber = positiveStudentNumber(numberCell && numberCell.x < 55 ? numberCell.str.trim() : undefined);
      records.push({ rawName, sourceStudentNumber, examName, examDate: null, examType: 'TYT', ...(puan !== undefined ? { puan } : {}), results: toResults(results), rankings });
    }
  }
  return { records, examName };
}

export const okulTytNetListesiTemplate: PdfTemplate = {
  id: 'okul-tyt-net-listesi',
  label: 'TYT – Okul net listesi + öğrenci karneleri',
  examType: 'TYT',
  canParse: (t) =>
    /TYT\s*NET\s*L[İI]STES[İI]/i.test(t) ||
    (/Ders\s*\/\s*Test/.test(t) && /Cevap\s*Anahtar[ıi]/.test(t) && /Kat[ıi]l[ıi]mlar/.test(t) && /TYT/.test(t)),
  parse: (_t, _spaced, items) => {
    if (!items?.length) return { examName: null, examDate: null, records: [] };

    // Karne sayfaları
    const toks = tokenize(items);
    const byPage = new Map<number, Tok[]>();
    for (const t of toks) byPage.set(t.page, [...(byPage.get(t.page) ?? []), t]);
    const karne: ExtractedPdfRecord[] = [];
    for (const page of [...byPage.keys()].sort((a, b) => a - b)) {
      const rec = parseKarnePage(clusterRows(byPage.get(page) as Tok[]));
      if (!rec) continue;
      // Sonraki sayfa aynı öğrencinin kazanım sayfasıysa kazanım özetini ekle
      const next = items.filter((i) => i.page === page + 1);
      const nextStudent = clusterRows(byPage.get(page + 1) ?? []).map(studentHeader).find(Boolean);
      const sameStudent = nextStudent && trUpper(nextStudent.rawName) === trUpper(rec.rawName) &&
        (!nextStudent.sourceStudentNumber || !rec.sourceStudentNumber || nextStudent.sourceStudentNumber === rec.sourceStudentNumber);
      if (sameStudent && !next.some((i) => /^Ders \/ Test/.test(i.str.trim()))) {
        const kz = parseKazanimPage(next);
        if (kz.length) rec.questions = [...(rec.questions ?? []), ...kz];
      }
      karne.push(rec);
    }
    if (karne.length) return { examName: karne[0].examName ?? null, examDate: null, records: karne };

    // Yalnızca liste sayfaları varsa
    const list = parseListPages(items);
    attachSonucBelgesiKazanim(items, list.records);
    attachSiraNoKarne(items, list.records);
    return { examName: list.examName, examDate: null, records: list.records };
  },
};
