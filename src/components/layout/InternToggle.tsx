'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useExamFilter } from '@/lib/exam-filter-context';
import { isInternStudent } from '@/lib/effective-coach';

const COOKIE = 'show_interns';
// Son bilinen durum (kullanıcıya göre): anahtar sayfa açılır açılmaz görünsün, ağdan gelen bilgi arkadan tazelesin
const CACHE_KEY = 'kd:intern-toggle:v1';
type Cached = { userId: string; hasInterns: boolean; kurumlar: string[] };

function readCache(): Cached | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as Cached) : null;
  } catch { return null; }
}

function cookieOn() {
  return typeof document !== 'undefined' && document.cookie.split('; ').includes(`${COOKIE}=1`);
}

function writeCookie(on: boolean) {
  document.cookie = on
    ? `${COOKIE}=1; path=/; max-age=31536000; samesite=lax`
    : `${COOKIE}=; path=/; max-age=0; samesite=lax`;
}

/**
 * Stajyerlerin öğrencileri anahtarı:
 * - Rehber öğretmenin altında stajyer koç yoksa hiç görünmez.
 * - Stajyer varsa "Tüm kurumlar" seçiliyken ve stajyer öğrencilerinin bulunduğu her kurumda görünür.
 * - Stajyer öğrencisi olmayan bir kurum seçilince gizlenir ve kapanır.
 * Deneme sonuçlarında gösterilmez: orada stajyerlerin öğrencileri her zaman listededir.
 */
export function InternToggle() {
  const pathname = usePathname();
  const { kurum } = useExamFilter();
  // null: henüz yüklenmedi; [] : stajyer yok
  const [internKurumlar, setInternKurumlar] = useState<string[] | null>(null);
  const [hasInterns, setHasInterns] = useState(false);
  const [on, setOn] = useState(cookieOn);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      // getSession tarayıcıdaki oturumu okur (ağ beklemez); kimlik doğrulaması sorgularda RLS ile yapılır
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      if (!user || cancelled) return;
      const cached = readCache();
      if (cached?.userId === user.id) {
        setHasInterns(cached.hasInterns);
        setInternKurumlar(cached.kurumlar);
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const sb = supabase as any;
      const { data: interns } = await sb
        .from('teacher_access_profiles')
        .select('teacher_id')
        .eq('mentor_id', user.id)
        .neq('status', 'coach');
      const ids: string[] = (interns ?? []).map((i: { teacher_id: string }) => i.teacher_id);
      const save = (kurumlar: string[]) => {
        if (cancelled) return;
        setHasInterns(ids.length > 0);
        setInternKurumlar(kurumlar);
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ userId: user.id, hasInterns: ids.length > 0, kurumlar })); } catch {}
      };
      // Stajyer öğrencisi: stajyerin hesabındaki öğrenci ya da koçun hesabında olup sorumlusu stajyer olan öğrenci
      if (ids.length === 0) { save([]); return; }
      const { data: st } = await sb
        .from('students')
        .select('kurum, coach_id, responsible_coach_id, responsible_coach_other_name')
        .in('coach_id', [user.id, ...ids])
        .not('kurum', 'is', null);
      const kurumlar = [...new Set<string>(
        (st ?? [])
          .filter((s: { coach_id: string; responsible_coach_id: string | null; responsible_coach_other_name: string | null }) =>
            isInternStudent(s, user.id))
          .map((s: { kurum: string }) => s.kurum.trim())
          .filter(Boolean),
      )];
      save(kurumlar);
    })();
    return () => { cancelled = true; };
  }, []);

  // Stajyer koçu olan rehber: "Tüm kurumlar" ya da stajyer öğrencisi bulunan bir kurum seçiliyken açık
  const kurumOk = hasInterns && (!kurum || !!internKurumlar?.includes(kurum.trim()));
  const visible = kurumOk && !pathname?.startsWith('/denemeler');

  // Anahtar açıkken stajyer kurumu dışına çıkılırsa kapat (deneme sayfası hariç; orada etkisi yok)
  useEffect(() => {
    if (internKurumlar === null || pathname?.startsWith('/denemeler')) return;
    if (on && !kurumOk) {
      writeCookie(false);
      // Filtre seçimi önce kaydedilsin, sonra sayfa yenilensin
      const t = setTimeout(() => window.location.reload(), 60);
      return () => clearTimeout(t);
    }
  }, [internKurumlar, kurumOk, on, pathname]);

  if (!visible) return null;

  function toggle() {
    const next = !on;
    writeCookie(next);
    setOn(next);
    // Sunucu sayfaları, menü sayacı ve filtreler yeni seçimle baştan yüklensin
    window.location.reload();
  }

  return (
    <div className="flex h-9 items-center justify-between gap-2 rounded-lg border border-white/15 bg-white/10 px-3">
      <span className="truncate text-[12.5px] font-medium text-white/85">Stajyerlerin öğrencileri</span>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={toggle}
        className={`relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors ${
          on ? 'bg-[var(--accent)]' : 'bg-white/25'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            on ? 'translate-x-[18px]' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}
