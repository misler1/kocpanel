import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { getRequestUser } from '@/lib/supabase/request-cache';
import {
  IconUser, IconUsers, IconBell, IconLock, IconChevronRight, IconCalendar, IconShield, IconBuilding, IconSettings, IconCreditCard, IconMessageReport, IconWorld,
} from '@tabler/icons-react';
import { PageHero } from '@/components/ui/PageHero';
import { OgretmenYonetimiClient } from './OgretmenYonetimiClient';
import { KurumYonetimiClient } from './KurumYonetimiClient';
import { BasvuruListesi, type Basvuru, type KocSecenek } from '@/components/BasvuruListesi';

export default async function AyarlarPage() {
  const supabase = await createClient();
  const user = await getRequestUser();
  if (!user) redirect('/giris');

  // Admin mi kontrol et
  const { data: profileData } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single();

const profile = profileData as { is_admin: boolean } | null;

  const isAdmin = profile?.is_admin ?? false;

  // Admin ise tüm öğretmenleri çek
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let teachers: any[] = [];
  if (isAdmin) {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, is_approved, is_admin, created_at, email, role, student_selectable')
      .in('role', ['koc', 'ogretmen'])
      .eq('is_system' as never, false as never)
      .order('created_at', { ascending: false });
    teachers = data ?? [];
  }

  // Öğrenci başvuruları (yalnızca admin görür; RLS de aynısını zorlar)
  let basvurular: Basvuru[] = [];
  let koclar: KocSecenek[] = [];
  if (isAdmin) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: regs } = await (supabase as any)
      .from('student_registrations')
      .select('id, full_name, phone, birth_date, status, requested_coach_id, assigned_coach_id, wants_coach, created_at')
      .in('status', ['admin_bekliyor', 'koc_bekliyor', 'onaylandi'])
      .order('created_at', { ascending: false });
    // Onaylı olanlardan yalnızca koçsuz kalanlar listede görünsün
    basvurular = ((regs ?? []) as Basvuru[]).filter((r) => r.status !== 'onaylandi' || !r.assigned_coach_id);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: kocData } = await (supabase as any)
      .from('profiles').select('id, full_name').eq('role', 'koc').eq('is_approved', true).eq('is_system', false).order('full_name');
    koclar = kocData ?? [];
  }

  const SECTIONS = [
    {
      title: 'Hesap',
      items: [
        { label: 'Profil bilgileri', desc: 'Ad, telefon ve rol bilgileri', icon: IconUser, href: '/hesabim' },
        { label: 'Şifre değiştir', desc: 'Hesap güvenliği', icon: IconLock, href: '#' },
        { label: 'Abonelik', desc: 'Paket, ödeme ve verilerini indirme', icon: IconCreditCard, href: '/abonelik' },
      ],
    },
    ...(isAdmin ? [{
      title: 'Yönetim',
      items: [
        { label: 'Abonelikler', desc: 'Ödeme onayları, ücretsiz hesaplar, kurumlar, fiyatlar ve banka bilgisi', icon: IconCreditCard, href: '/ayarlar/abonelikler' },
        { label: 'Geri bildirimler', desc: '"Bize bildir" ile gelen sorunlar, öneriler ve mesajlar', icon: IconMessageReport, href: '/ayarlar/geri-bildirimler' },
        { label: 'Web sitesi', desc: 'Ana sayfa, üst menü, alt bilgi, renkler, yazı tipleri ve görseller', icon: IconWorld, href: '/ayarlar/site' },
      ],
    }] : []),
    {
      title: 'Öğrenciler',
      items: [
        { label: 'Öğrenci listesi', desc: 'Tüm öğrencileri yönet', icon: IconUsers, href: '/ogrenciler' },
        { label: 'Dönem yönetimi', desc: 'Yeni dönem aç, öğrencileri taşı', icon: IconCalendar, href: '/ayarlar/donemler' },
        ...(isAdmin ? [{ label: 'Kurum personeli', desc: 'Yurt yöneticisi ve belletmen hesabı aç', icon: IconShield, href: '/ayarlar/personel' }] : []),
      ],
    },
    {
      title: 'Bildirimler ve otomasyonlar',
      items: [
        { label: 'Otomasyonlar', desc: 'Otomatik bildirimleri aç/kapat, sabah listesi saati, rapor günü, hatırlatmalar', icon: IconBell, href: '/ayarlar/otomasyonlar' },
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-lg">
      <PageHero
        theme="slate"
        icon={<IconSettings size={22} />}
        title="Ayarlar"
      />

      <div className="space-y-4">
        {SECTIONS.map((section) => (
          <div key={section.title}>
            <h2 className="mb-2 px-1 text-[12px] font-medium uppercase tracking-wide text-gray-400">
              {section.title}
            </h2>
            <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50"
                  >
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100">
                      <Icon size={16} className="text-gray-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-medium text-gray-900">{item.label}</div>
                      <div className="text-[12px] text-gray-500">{item.desc}</div>
                    </div>
                    <IconChevronRight size={16} className="flex-shrink-0 text-gray-400" />
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        <div>
          <h2 className="mb-2 px-1 text-[12px] font-medium uppercase tracking-wide text-gray-400">Kurumlar</h2>
          <div className="rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3.5">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100">
                <IconBuilding size={16} className="text-gray-600" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-medium text-gray-900">Kurum yönetimi</div>
                <div className="text-[12px] text-gray-500">Kurum adlarını düzenle, aynı kurumun farklı yazımlarını birleştir</div>
              </div>
            </div>
            <KurumYonetimiClient />
          </div>
        </div>

        {/* Admin paneli */}
        {isAdmin && (
          <div>
            <h2 className="mb-2 px-1 text-[12px] font-medium uppercase tracking-wide text-gray-400">
              Yönetim
            </h2>
            <div className="rounded-xl border border-gray-200 bg-white">
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50">
                  <IconShield size={16} className="text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-gray-900">Öğretmen Yönetimi</div>
                  <div className="text-[12px] text-gray-500">Kayıt olan öğretmenleri onayla veya reddet</div>
                </div>
              </div>
              <OgretmenYonetimiClient teachers={teachers} currentUserId={user.id} />
            </div>

            <div className="mt-3 rounded-xl border border-gray-200 bg-white">
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-50">
                  <IconUsers size={16} className="text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-gray-900">Öğrenci Başvuruları</div>
                  <div className="text-[12px] text-gray-500">Koç isteyen öğrencileri onayla, koç ata; koçsuz (sadece platform) öğrencilere istediğinde koç ata</div>
                </div>
              </div>
              <BasvuruListesi basvurular={basvurular} koclar={koclar} mode="admin" />
            </div>
          </div>
        )}
      </div>

      <p className="mt-6 text-center text-[12px] text-gray-400">KoçDefterim · v0.1.0</p>
    </div>
  );
}