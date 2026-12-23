'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function StudentForgotPasswordPage() {
  const [phone, setPhone] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/ogrenci/sifre-sifirla', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? 'İstek tamamlanamadı. Biraz sonra tekrar dene.');
        return;
      }
      setSent(true);
    } catch {
      setError('İstek tamamlanamadı. Biraz sonra tekrar dene.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--navy-900)] px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 shadow-xl">
        <h1 className="mb-2 text-xl font-semibold text-[var(--ink)]">{sent ? 'E-posta kutunu kontrol et' : 'Öğrenci şifremi unuttum'}</h1>
        <p className="mb-5 text-sm text-[var(--ink-muted)]">
          {sent ? 'Hesabına doğrulanmış bir kurtarma e-postası eklediysen sıfırlama bağlantısı o adrese ulaşır.'
            : 'Girişte kullandığın telefon numarasını yaz. Sıfırlama bağlantısını doğrulanmış kurtarma e-postana gönderelim.'}
        </p>
        {!sent && (
          <form onSubmit={submit} className="space-y-4">
            <label className="block text-sm font-medium text-[var(--ink)]" htmlFor="recovery-phone">Telefon numarası</label>
            <input id="recovery-phone" type="tel" autoComplete="tel" maxLength={30} required value={phone}
              onChange={event => setPhone(event.target.value)} placeholder="05XX XXX XX XX"
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--paper)] px-3 py-2.5 text-sm text-[var(--ink)]" />
            {error && <p role="alert" className="text-sm text-[var(--danger)]">{error}</p>}
            <button type="submit" disabled={loading} className="w-full rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
              {loading ? 'Gönderiliyor...' : 'Bağlantı gönder'}
            </button>
          </form>
        )}
        <p className="mt-5 text-sm text-[var(--ink-muted)]">Kurtarma e-postası eklemediysen koçunla iletişime geç veya <a href="mailto:bilgi@kocdefterim.com.tr" className="underline">KoçDefterim desteğine yaz</a>.</p>
        <Link href="/giris/ogrenci" className="mt-4 inline-block text-sm font-medium text-[var(--accent-dark)] hover:underline">Öğrenci girişine dön</Link>
      </div>
    </main>
  );
}
