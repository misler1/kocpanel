'use client';

// Liste/tablo başlığında sıralama düğmesi: tıklayınca o sütuna göre sıralar, tekrar tıklayınca yön değişir.
// Etkin sütunda ▲ (artan / A→Z / eskiden yeniye) ya da ▼ (azalan) görünür; diğerlerinde soluk ↕.

export type SortDir = 'asc' | 'desc';
export type SortState<C extends string> = { col: C; dir: SortDir };

export function SortHeader({ label, active, dir, onClick, align = 'left', className = '', upper = true }: {
  label: string;
  active: boolean;
  dir: SortDir;
  onClick: () => void;
  align?: 'left' | 'right';
  className?: string;
  /** Başlık büyük harfle mi (liste başlıkları); tablo içi küçük başlıklarda false */
  upper?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} title="Sıralamak için tıklayın; tekrar tıklayınca yön değişir"
      className={`inline-flex min-w-0 items-center gap-1 ${upper ? 'uppercase tracking-wide' : ''} hover:text-[var(--ink)] ${align === 'right' ? 'flex-row-reverse text-right' : 'text-left'} ${active ? 'text-[var(--accent-dark)]' : ''} ${className}`}>
      <span className="truncate">{label}</span>
      <span className={`text-[10px] ${active ? '' : 'opacity-30'}`}>{active ? (dir === 'asc' ? '▲' : '▼') : '↕'}</span>
    </button>
  );
}

/**
 * Başlık tıklaması: başka sütuna geçince o sütunun ilk yönü (firstDir), aynı sütunda yön değişir.
 * Sayılarda genelde ilk tıklama "yüksekten düşüğe" (desc), metinde "A→Z" (asc) olur.
 */
export function nextSort<C extends string>(cur: SortState<C>, col: C, firstDir: SortDir = 'asc'): SortState<C> {
  return cur.col === col ? { col, dir: cur.dir === 'asc' ? 'desc' : 'asc' } : { col, dir: firstDir };
}

/** Karşılaştırıcılar: boş değerler her iki yönde de sona */
export function cmpText(a: string | null | undefined, b: string | null | undefined, dir: SortDir) {
  const x = (a ?? '').trim(); const y = (b ?? '').trim();
  if (!x || !y) return x ? -1 : y ? 1 : 0;
  const r = x.localeCompare(y, 'tr', { numeric: true });
  return dir === 'asc' ? r : -r;
}
export function cmpNum(a: number | null | undefined, b: number | null | undefined, dir: SortDir) {
  if (a == null || b == null) return a != null ? -1 : b != null ? 1 : 0;
  return dir === 'asc' ? a - b : b - a;
}
