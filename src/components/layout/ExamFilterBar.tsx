'use client';

import { useState, useRef, useEffect } from 'react';
import { useExamFilter } from '@/lib/exam-filter-context';
import { IconChevronDown, IconBuilding, IconCalendar } from '@tabler/icons-react';
import { InternToggle } from '@/components/layout/InternToggle';

// Sol menüdeki filtreler. Yalnızca seçenek varsa görünür:
// tek kurum/dönem varsa açılır liste yerine adı yazar; LGS/YKS düğmeleri yalnızca iki türde de öğrenci varsa;
// YKS alt türleri (SAY, SÖZ…) yalnızca birden fazla alanda öğrenci varsa.
export function ExamFilterBar() {
  const {
    examGroup, yksTrack, setExamGroup, setYksTrack, availableGroups, availableYksTracks,
    kurum, setKurum, availableKurumlar,
    donem, setDonem, availableDonemler,
  } = useExamFilter();

  const yksSubTracks = ([
    { value: 'YKS_SAY', label: 'SAY' },
    { value: 'YKS_SOZ', label: 'SÖZ' },
    { value: 'YKS_EA', label: 'EA' },
    { value: 'YKS_DIL', label: 'DİL' },
  ] as const).filter((t) => availableYksTracks.includes(t.value));
  const showGroups = availableGroups.length > 1;
  // İki tür varsa YKS seçilince, yalnızca YKS varsa her zaman alt türler
  const showSubTracks = yksSubTracks.length > 1 && (showGroups ? examGroup === 'YKS' : availableGroups[0] === 'YKS');

  return (
    <div className="mb-3 flex flex-col gap-2 border-b border-white/15 pb-4">
      {/* 1) Kurum  2) Dönem */}
      <div className="flex flex-col gap-2">
        <Dropdown
          icon={<IconBuilding size={15} />}
          label="Kurum"
          value={kurum}
          allLabel="Tüm kurumlar"
          options={availableKurumlar}
          onChange={setKurum}
        />
        <Dropdown
          icon={<IconCalendar size={15} />}
          label="Dönem"
          value={donem}
          allLabel="Tüm dönemler"
          options={availableDonemler}
          onChange={setDonem}
        />
      </div>

      {/* 3) Sınav türü: yalnızca hem LGS hem YKS öğrencisi varsa */}
      {showGroups && (
        <div className="grid grid-cols-2 gap-2">
          {(['LGS', 'YKS'] as const).map((g) => (
            <button
              key={g}
              onClick={() => setExamGroup(examGroup === g ? null : g)}
              className={`h-9 rounded-lg border text-[12.5px] font-semibold transition-colors ${
                examGroup === g
                  ? 'border-white bg-white text-[#1B4A8A]'
                  : 'border-white/15 bg-white/10 text-white/85 hover:bg-white/15'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      )}

      {/* 4) YKS alt türleri */}
      {showSubTracks && (
        <div className="flex gap-1.5">
          {yksSubTracks.map((t) => (
            <button
              key={t.value}
              onClick={() => setYksTrack(yksTrack === t.value ? null : t.value)}
              className={`h-8 flex-1 rounded-md border text-[11.5px] font-semibold transition-colors ${
                yksTrack === t.value
                  ? 'border-white/50 bg-white/25 text-white'
                  : 'border-white/15 bg-white/10 text-white/75 hover:bg-white/15'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* 5) Stajyer anahtarı en sonda */}
      <InternToggle />
    </div>
  );
}

// ─── Küçük dropdown bileşeni ───────────────────────────────────
// Bütün filtre satırları aynı yükseklik, kutu ve yazı boyutunda (sol menü hizası)
const ROW = 'flex h-9 items-center justify-between gap-2 rounded-lg border px-3 text-[12.5px] font-medium transition-colors';

function Dropdown({
  icon, label, value, allLabel, options, onChange,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | null;
  allLabel: string;
  options: string[];
  onChange: (v: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  if (options.length === 0) return null;

  // Tek seçenek: seçim gerekmez, aynı kutuda yalnızca adı yazar (ok işareti yok)
  if (options.length === 1) {
    return (
      <div className={`${ROW} cursor-default border-white/10 bg-white/[0.06] text-white/85`} title={`${label}: ${options[0]}`}>
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex-shrink-0 text-white/60">{icon}</span>
          <span className="truncate">{options[0]}</span>
        </span>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`${ROW} w-full border-white/15 bg-white/10 text-white/85 hover:bg-white/15`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex-shrink-0 text-white/60">{icon}</span>
          <span className="truncate">{value ?? allLabel}</span>
        </span>
        <IconChevronDown size={14} className={`flex-shrink-0 text-white/60 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-10 z-50 w-full min-w-[160px] rounded-lg border border-[var(--border)] bg-[var(--card)] p-1 shadow-lg">
          <div className="mb-0.5 px-2 py-1 text-[11px] font-medium text-[var(--ink-muted)]">{label}</div>
          <button
            onClick={() => { onChange(null); setOpen(false); }}
            className={`block w-full rounded-md px-2 py-1.5 text-left text-[12px] hover:bg-[var(--paper)] ${!value ? 'font-medium text-[var(--accent-dark)]' : 'text-[var(--ink)]'}`}
          >
            {allLabel}
          </button>
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => { onChange(opt); setOpen(false); }}
              className={`block w-full truncate rounded-md px-2 py-1.5 text-left text-[12px] hover:bg-[var(--paper)] ${value === opt ? 'font-medium text-[var(--accent-dark)]' : 'text-[var(--ink)]'}`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
