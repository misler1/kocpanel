'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { staffEmailFromPhone, studentEmailFromPhone } from '@/lib/student-account';

export default function GirisPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // '@' yoksa telefon numarası kabul edilir: önce kurum personeli (yurt yöneticisi/belletmen), sonra öğrenci hesabı
    // denenir; koç e-postası aynen çalışır.
    const candidates = email.includes('@')
      ? [email.trim()]
      : [staffEmailFromPhone(email), studentEmailFromPhone(email)].filter((x): x is string => !!x);
    if (!candidates.length) {
      setError('E-posta adresinizi ya da telefon numaranızı yazın.');
      setLoading(false);
      return;
    }

    let error: unknown = null;
    for (const loginEmail of candidates) {
      ({ error } = await supabase.auth.signInWithPassword({ email: loginEmail, password }));
      if (!error) break;
    }

    if (error) {
      setError('E-posta/telefon veya şifre hatalı.');
      setLoading(false);
      return;
    }

    router.push('/anasayfa');
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="mb-6">
          <Image src="/brand/kocdefterim-logo.png?v=2" alt="KoçDefterim" width={260} height={75} className="h-14 w-auto max-w-full object-contain" priority />
        </div>

        <h2 className="mb-1 text-xl font-semibold text-gray-900">Giriş yap</h2>
        <p className="mb-6 text-sm text-gray-500">Hesabınıza giriş yaparak panele ulaşın.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">E-posta veya telefon</label>
            <input
              type="text"
              inputMode="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="ornek@email.com veya 05XX XXX XX XX"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Şifre</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? 'Giriş yapılıyor...' : 'Giriş yap'}
          </button>
        </form>
         <p className="mt-3 text-center text-sm">
          <Link href="/sifremi-unuttum" className="text-gray-500 hover:underline">
            Şifremi unuttum
          </Link>
        </p>
        <p className="mt-5 text-center text-sm text-gray-500">
          Hesabınız yok mu?{' '}
          <Link href="/kayit" className="font-medium text-blue-600 hover:underline">
            Kayıt olun
          </Link>
        </p>
      </div>
    </div>
  );
}
