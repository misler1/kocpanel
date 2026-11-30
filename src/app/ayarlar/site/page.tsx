import { redirect } from 'next/navigation';
import { IconWorld } from '@tabler/icons-react';
import { getRequestUser } from '@/lib/supabase/request-cache';
import { requireSiteAdmin } from '@/lib/site/admin-guard';
import { PageHero } from '@/components/ui/PageHero';
import { SiteEditorClient } from './SiteEditorClient';

// Yönetici: tanıtım sitesini (ana sayfa, üst menü, alt bilgi, tema, görseller) düzenleme paneli. SQL: supabase/site_icerik.sql
export default async function SiteDuzenlePage() {
  const user = await getRequestUser();
  if (!user) redirect('/giris');
  if (!(await requireSiteAdmin())) redirect('/ayarlar');
  return (
    <div className="mx-auto max-w-5xl">
      <PageHero theme="slate" icon={<IconWorld size={22} />} title="Web sitesi" />
      <SiteEditorClient />
    </div>
  );
}
