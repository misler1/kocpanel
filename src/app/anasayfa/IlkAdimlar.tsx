'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IconCircleCheckFilled, IconCircle, IconRocket, IconX, IconChevronRight } from '@tabler/icons-react';

// Yeni koç için "İlk adımlar" kartı: öğrenci ekle → program hazırla → deneme gir → görüşme kaydet.
// Adımların tamamlanıp tamamlanmadığı koçun verisinden anlaşılır; hepsi bitince ya da "Gizle" denince görünmez
// (tercih tarayıcıda saklanır).

const HIDE_KEY = 'kd:ilk-adimlar-gizli';

export function IlkAdimlar({ hasStudent, hasProgram, hasExam, hasMeeting }: {
  hasStudent: boolean; hasProgram: boolean; hasExam: boolean; hasMeeting: boolean;
}) {
  const [hidden, setHidden] = useState(true); // tarayıcı tercihi okunana kadar gizli (yanıp sönmesin)
  useEffect(() => {
    let v = false;
    try { v = localStorage.getItem(HIDE_KEY) === '1'; } catch { /* depolama kapalı */ }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHidden(v);
  }, []);

  const steps = [
    { done: hasStudent, title: 'Öğrencini ekle', desc: 'Ad, telefon ve sınav türü yeterli. Önce denemek istersen Öğrenciler sayfasından dolu verili bir örnek öğrenci ekleyebilirsin.', href: '/ogrenciler/yeni', cta: 'Öğrenci ekle' },
    { done: hasProgram, title: 'Haftalık program hazırla', desc: 'Günlere ders, konu ve soru hedefi koy; öğrenci telefonundan işaretlesin, sen yüzdeyi gör.', href: '/haftalik-takip', cta: 'Program yap' },
    { done: hasExam, title: 'Deneme sonucu gir', desc: 'Elle gir ya da kurumun PDF karnesini yükle; ders ders net ve kazanım analizi çıkar.', href: '/denemeler/yeni', cta: 'Deneme gir' },
    { done: hasMeeting, title: 'İlk görüşmeni kaydet', desc: 'Görüşme notlarını yaz ya da sesle dikte et; defter fotoğrafı ekle. Bir sonraki görüşmede hepsi önünde olur.', href: '/gorusmeler/yeni', cta: 'Görüşme ekle' },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  if (hidden || doneCount === steps.length) return null;
  const next = steps.find((s) => !s.done)!;

  function hide() {
    try { localStorage.setItem(HIDE_KEY, '1'); } catch { /* depolama kapalı */ }
    setHidden(true);
  }

  return (
    <section className="mb-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
      <div className="flex items-center gap-2 border-b border-sky-100 bg-gradient-to-r from-sky-50 to-white px-4 py-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500 text-white"><IconRocket size={17} /></span>
        <h2 className="mr-auto text-[15px] font-semibold text-[var(--ink)]">İlk adımlar <span className="text-[13px] font-normal text-[var(--ink-muted)]">· {doneCount}/{steps.length}</span></h2>
        <button type="button" onClick={hide} title="Gizle" aria-label="İlk adımları gizle" className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--paper)]"><IconX size={16} /></button>
      </div>
      <div className="h-1.5 bg-sky-50"><div className="h-full bg-sky-500 transition-all" style={{ width: `${(doneCount / steps.length) * 100}%` }} /></div>
      <ol className="grid gap-2 p-3 md:grid-cols-4">
        {steps.map((s, i) => {
          const isNext = s === next;
          return (
            <li key={s.title} className={`flex flex-col rounded-xl border p-3 ${isNext ? 'border-sky-300 bg-sky-50/60' : 'border-[var(--border)]'} ${s.done ? 'opacity-70' : ''}`}>
              <div className="flex items-center gap-2">
                {s.done ? <IconCircleCheckFilled size={20} className="flex-shrink-0 text-emerald-500" /> : <IconCircle size={20} className="flex-shrink-0 text-gray-300" />}
                <span className={`text-[13.5px] font-semibold ${s.done ? 'text-[var(--ink-muted)] line-through' : 'text-[var(--ink)]'}`}>{i + 1}. {s.title}</span>
              </div>
              <p className="mt-1 flex-1 text-[12px] leading-snug text-[var(--ink-muted)]">{s.desc}</p>
              {!s.done && (
                <Link href={s.href} className={`mt-2 inline-flex items-center gap-1 self-start rounded-lg px-3 py-1.5 text-[12.5px] font-semibold ${isNext ? 'bg-sky-600 text-white hover:bg-sky-700' : 'text-sky-700 hover:bg-sky-50'}`}>
                  {s.cta} <IconChevronRight size={14} />
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
