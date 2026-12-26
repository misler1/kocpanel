'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { IconLogout, IconChevronDown, IconUserCircle, IconSettings, IconCreditCard } from '@tabler/icons-react';
import { createClient } from '@/lib/supabase/client';
import { forgetPushOnThisDevice } from '@/lib/push-client';
import { NotificationBell } from '@/components/NotificationBell';
import { ThemeToggle } from '@/components/ThemeToggle';
import { navAllowed } from '@/lib/staff-access';
import { useStaffKind } from '@/lib/use-staff-kind';
import type { Profile } from '@/types/database';

// Koç paneli üst çubuğu: solda logo, sağda tema, bildirimler ve kullanıcı menüsü
// (adına tıklayınca Hesabım, Ayarlar, Abonelik, Çıkış; sol menü sadeleşir).
export function Topbar({ profile }: { profile: Profile | null }) {
  const router = useRouter();
  const supabase = createClient();
  const staffKind = useStaffKind();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  async function handleLogout() {
    await forgetPushOnThisDevice();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  const initials = profile?.full_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? 'KP';

  // Kurum personeli (belletmen, yurt yöneticisi) Ayarlar'ı görmez; abonelik yalnızca koç ve stajyerde anlamlı
  const items = [
    { href: '/hesabim', label: 'Hesabım', icon: IconUserCircle, show: true },
    { href: '/ayarlar', label: 'Ayarlar', icon: IconSettings, show: navAllowed(staffKind, '/ayarlar') },
    { href: '/abonelik', label: 'Abonelik', icon: IconCreditCard, show: staffKind === 'coach' },
  ].filter((i) => i.show);

  return (
    <header className="relative z-40 border-b border-[var(--border)] bg-[var(--card)]">
      <div className="flex h-14 items-center justify-between px-4 md:px-6">
        <Link href="/anasayfa" className="flex items-center gap-2" aria-label="KoçDefterim anasayfa">
          <Image src="/brand/kocdefterim-mark-beyaz-k-v2.png?v=2" alt="KoçDefterim" width={32} height={32} className="h-8 w-8 object-contain" priority />
          <span className="text-[16px] font-semibold tracking-tight text-[var(--ink)]">KoçDefterim</span>
        </Link>

        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <NotificationBell />
          <div ref={ref} className="relative pl-1.5">
            <button type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open}
              className="flex items-center gap-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-[var(--paper)]" title="Hesap ve ayarlar">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[12px] font-semibold text-[var(--accent-dark)]">
                {initials}
              </span>
              <span className="hidden max-w-[180px] truncate text-[14px] font-medium text-[var(--ink)] md:block">
                {profile?.full_name ?? ''}
              </span>
              <IconChevronDown size={15} className={`text-[var(--ink-muted)] transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
              <div role="menu" className="absolute right-0 top-11 w-56 rounded-xl border border-[var(--border)] bg-[var(--card)] p-1.5 shadow-lg">
                <div className="truncate px-2.5 pb-1.5 pt-1 text-[12px] text-[var(--ink-muted)]">{profile?.full_name}</div>
                {items.map(({ href, label, icon: Icon }) => (
                  <Link key={href} href={href} role="menuitem" onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] text-[var(--ink)] hover:bg-[var(--paper)]">
                    <Icon size={17} className="text-[var(--ink-muted)]" /> {label}
                  </Link>
                ))}
                <div className="my-1 border-t border-[var(--border)]" />
                <button type="button" role="menuitem" onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13.5px] text-[var(--danger)] hover:bg-[var(--danger-soft)]">
                  <IconLogout size={17} /> Çıkış yap
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
