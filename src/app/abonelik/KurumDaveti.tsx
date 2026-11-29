'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconCopy, IconCheck, IconUserPlus, IconRefresh } from '@tabler/icons-react';
import { createClient } from '@/lib/supabase/client';
import type { MyBilling } from '@/lib/billing';

// Kurum daveti (supabase/koc_kayit_davet.sql).
// Kurumu yöneten koç: davet bağlantısı (kopyala / yenile) ve kurumdaki koçlar (çıkar).
// Davet bağlantısıyla gelen, hesabı olan koç: "Kuruma katıl".

const card = 'rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-5';

export function KurumDaveti({ billing }: { billing: MyBilling }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient() as any, []);
  const isOwner = !!billing.org?.is_owner;

  // ── Davetle gelen koç ──
  const [joinCode, setJoinCode] = useState<string | null>(null);
  const [joinInfo, setJoinInfo] = useState<{ name: string; full: boolean } | null>(null);
  const [joinMsg, setJoinMsg] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('davet');
    if (!code) return;
    supabase.rpc('org_invite_info', { p_code: code }).then(({ data }: any) => {
      if (data?.name) { setJoinCode(code); setJoinInfo({ name: data.name, full: !!data.full }); }
      else setJoinMsg({ ok: false, text: 'Davet bağlantısı geçersiz ya da yenilenmiş. Kurumunuzdan yeni bağlantı isteyin.' });
    });
  }, [supabase]);
  async function join() {
    if (!joinCode) return;
    const { data, error } = await supabase.rpc('billing_join_org', { p_code: joinCode });
    if (error) { setJoinMsg({ ok: false, text: error.message }); return; }
    setJoinMsg({ ok: true, text: `${data} kurumuna katıldınız. Aboneliğiniz artık kurum tarafından ödeniyor.` });
    setJoinCode(null);
    window.history.replaceState(null, '', '/abonelik');
    router.refresh();
  }
  const alreadyIn = joinInfo && billing.org?.name === joinInfo.name;

  // ── Kurumu yöneten koç ──
  const [code, setCode] = useState<string | null>(null);
  const [members, setMembers] = useState<any[] | null>(null);
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    if (!isOwner) return;
    supabase.rpc('billing_org_invite', { p_new: false }).then(({ data, error }: any) => { if (error) setErr(error.message); else setCode(data); });
    supabase.rpc('billing_org_members').then(({ data }: any) => setMembers(data ?? []));
  }, [isOwner, supabase]);
  const link = code ? `${typeof window !== 'undefined' ? window.location.origin : ''}/kayit?davet=${code}` : '';
  async function renew() {
    if (!confirm('Yeni bağlantı oluşturulsun mu? Eski bağlantı artık çalışmaz.')) return;
    const { data, error } = await supabase.rpc('billing_org_invite', { p_new: true });
    if (error) setErr(error.message); else setCode(data);
  }
  async function remove(m: any) {
    if (!confirm(`${m.full_name} kurumdan çıkarılsın mı? Hesabı kendi aboneliğine döner (ödeme yapmazsa salt okunur olur).`)) return;
    const { error } = await supabase.rpc('billing_org_remove', { p_profile: m.profile_id });
    if (error) { setErr(error.message); return; }
    setMembers((p) => (p ?? []).filter((x) => x.profile_id !== m.profile_id));
  }

  return (
    <>
      {(joinInfo || joinMsg) && !alreadyIn && (
        <section className={`${card} border-emerald-200 bg-emerald-50`}>
          {joinInfo && joinCode && (
            <>
              <p className="text-[14px] text-emerald-900"><b>{joinInfo.name}</b> kurumu sizi davet etti.</p>
              <p className="mt-1 text-[12.5px] text-emerald-800">Katılınca aboneliğiniz kurum tarafından ödenir{billing.org ? `; şu anki kurumunuzdan (${billing.org.name}) ayrılırsınız` : ''}.</p>
              {joinInfo.full
                ? <p className="mt-2 text-[12.5px] text-amber-800">Kurumun koç sınırı dolu; kurumu yöneten koç paketini büyütmeli.</p>
                : <button type="button" onClick={join} className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-emerald-700"><IconUserPlus size={16} /> Kuruma katıl</button>}
            </>
          )}
          {joinMsg && <p className={`mt-2 text-[13px] ${joinMsg.ok ? 'text-emerald-800' : 'text-red-700'}`}>{joinMsg.text}</p>}
        </section>
      )}

      {isOwner && (
        <section className={card}>
          <h2 className="text-[15px] font-semibold text-gray-900">Kurumunuza koç davet edin</h2>
          <p className="mt-1 text-[12.5px] text-gray-600">
            Bu bağlantıyı koçlarınıza gönderin. Bağlantıyla kayıt olan (ya da hesabı olup bağlantıyı açan) koç kurumunuza bağlanır ve
            kurumun aboneliğini kullanır.{billing.org?.coach_limit ? ` Koç sınırı: ${billing.org.coaches}/${billing.org.coach_limit}.` : ''}
          </p>
          {link && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <code className="min-w-0 flex-1 break-all rounded-lg bg-gray-50 px-3 py-2 text-[12.5px] text-gray-800">{link}</code>
              <button type="button" onClick={() => navigator.clipboard?.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }, () => {})}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-[12.5px] font-medium text-gray-700 hover:bg-gray-50">
                {copied ? <IconCheck size={15} /> : <IconCopy size={15} />} {copied ? 'Kopyalandı' : 'Kopyala'}
              </button>
              <button type="button" onClick={renew} title="Eski bağlantıyı geçersiz yapar"
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-[12.5px] font-medium text-gray-700 hover:bg-gray-50">
                <IconRefresh size={15} /> Yenile
              </button>
            </div>
          )}
          {err && <p className="mt-2 text-[12.5px] text-red-600">{err}</p>}
          {members && members.length > 0 && (
            <>
              <p className="mt-4 text-[13px] font-semibold text-gray-900">Kurumdaki koçlar ({members.length})</p>
              <ul className="mt-1 divide-y divide-gray-100 text-[13px]">
                {members.map((m) => (
                  <li key={m.profile_id} className="flex items-center gap-2 py-1.5">
                    <span className="flex-1 text-gray-800">{m.full_name}{m.is_owner && <span className="ml-1 text-[11.5px] text-gray-400">(siz)</span>}</span>
                    <span className="text-[12px] text-gray-500">{m.students} öğrenci</span>
                    {!m.is_owner && <button type="button" onClick={() => remove(m)} className="text-[12px] text-red-600 hover:underline">Çıkar</button>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
    </>
  );
}
