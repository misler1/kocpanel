// YALNIZCA SUNUCU: web sitesi paneli adresleri için yönetici kontrolü (profiles.is_admin)
import { createClient } from '@/lib/supabase/server';

export async function requireSiteAdmin(): Promise<{ userId: string } | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: me } = await (supabase as any).from('profiles').select('is_admin').eq('id', user.id).single(); // eslint-disable-line @typescript-eslint/no-explicit-any
  return me?.is_admin ? { userId: user.id } : null;
}
