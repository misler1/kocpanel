'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import type { UserRole } from '@/types/database';
import { ConsentChecks } from '@/components/legal/ConsentChecks';
import { LEGAL_VERSION } from '@/lib/legal';

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'koc', label: 'Koç' },
  { value: 'ogretmen', label: 'Öğretmen' },
  { value: 'veli', label: 'Veli' },
];

export default function KayitPage() {
  const router = useRouter();
  const supabase = createClient();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('koc');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [terms, setTerms] = useState(false);
  const [consent, setConsent] = useState(false);
  // Kurum daveti (kayit?davet=KOD, supabase/koc_kayit_davet.sql): kayıttan sonra koç kuruma bağlanır
  const [invite, setInvite] = useState<{ code: string; name: string; full: boolean } | null>(null);
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('davet');
    if (!code) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).rpc('org_invite_info', { p_code: code }).then(({ data }: any) => {
      if (data?.name) setInvite({ code, name: data.name, full: !!data.full });
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      // Kabul edilen yasal metin sürümü hesapta saklanır (src/lib/legal.ts)
      options: { data: { legal_version: LEGAL_VERSION, legal_accepted_at: new Date().toISOString(), explicit_consent: consent } },
    });

    if (signUpError || !data.user) {
      setError(signUpError?.message ?? 'Kayıt sırasında bir hata oluştu.');
      setLoading(false);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: profileError } = await (supabase.from('profiles') as any).insert({
      id: data.user.id,
      full_name: fullName,
      role,
    });

    if (profileError) {
      setError('Profil oluşturulamadı: ' + profileError.message);
      setLoading(false);
      return;
    }

    if (invite && role !== 'veli') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: joinErr } = await (supabase as any).rpc('billing_join_org', { p_code: invite.code });
      if (joinErr) window.alert('Hesabınız oluşturuldu ama kuruma bağlanamadı: ' + joinErr.message);
    }

    router.push('/anasayfa');
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--navy-900)] px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-xl">
        <div className="mb-6">
          <Image src="/brand/kocdefterim-logo.png?v=2" alt="KoçDefterim" width={260} height={75} className="h-14 w-auto max-w-full object-contain" priority />
        </div>

        <h2 className="mb-1 text-xl font-semibold text-[var(--ink)]">Hesap oluştur</h2>
        <p className="mb-6 text-sm text-[var(--ink-muted)]">Bilgilerinizi girerek hesabınızı oluşturun.</p>
        {invite && (
          <p className={`mb-4 rounded-lg px-3 py-2 text-[13px] ${invite.full ? 'bg-amber-50 text-amber-900' : 'bg-emerald-50 text-emerald-900'}`}>
            {invite.full
              ? `${invite.name} kurumunun koç sınırı dolu; kayıt olabilirsiniz ama kuruma bağlanamazsınız.`
              : <><b>{invite.name}</b> kurumuna davet edildiniz. Kayıt olunca kurumun aboneliğiyle hemen kullanmaya başlarsınız.</>}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--ink)]">Ad Soyad</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
              placeholder="Ayşe Yılmaz"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--ink)]">Rol</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--ink)]">E-posta</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
              placeholder="ornek@email.com"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--ink)]">Şifre</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
              placeholder="En az 6 karakter"
            />
          </div>

          <ConsentChecks terms={terms} setTerms={setTerms} consent={consent} setConsent={setConsent} />

          {error && <p className="text-sm font-medium text-[var(--danger)]">{error}</p>}

          <button
            type="submit"
            disabled={loading || !terms || !consent}
            className="w-full rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-dark)] disabled:opacity-60"
          >
            {loading ? 'Oluşturuluyor...' : 'Hesap oluştur'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[var(--ink-muted)]">
          Öğrenci misiniz?{' '}
          <Link href="/kayit/ogrenci" className="font-medium text-[var(--accent-dark)] hover:underline">
            Öğrenci kaydı
          </Link>
        </p>
        <p className="mt-2 text-center text-sm text-[var(--ink-muted)]">
          Zaten hesabınız var mı?{' '}
          <Link href="/giris" className="font-medium text-[var(--accent-dark)] hover:underline">
            Giriş yapın
          </Link>
        </p>
      </div>
    </div>
  );
}