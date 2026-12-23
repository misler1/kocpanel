'use client';

import { useState } from 'react';

export function RecoveryEmailForm({ initialEmail }: { initialEmail: string | null }) {
  const [verifiedEmail, setVerifiedEmail] = useState(initialEmail);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [enterCode, setEnterCode] = useState(false);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/ogrenci/kurtarma-epostasi', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(enterCode ? { code } : { email, password }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? 'İşlem tamamlanamadı. Daha sonra tekrar dene.');
        return;
      }
      if (enterCode) {
        setVerifiedEmail(result.email);
        setCode('');
        setEmail('');
        setEditing(false);
      } else {
        setPassword('');
      }
      setEnterCode(!enterCode);
    } catch {
      setError('İşlem tamamlanamadı. Daha sonra tekrar dene.');
    } finally {
      setBusy(false);
    }
  }

  const inputClass = 'w-full rounded-xl border border-[var(--border)] bg-[var(--paper)] px-3 py-2 text-sm text-[var(--ink)]';
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
      <h2 className="font-semibold text-[var(--ink)]">Kurtarma e-postası</h2>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">Şifreni unutursan sıfırlama bağlantısını bu adresten alabilirsin.</p>
      {verifiedEmail && <p role="status" className="mt-2 break-all text-sm text-[var(--ink)]">Doğrulanmış adres: {verifiedEmail}</p>}
      {!editing && (
        <button type="button" onClick={() => setEditing(true)} className="mt-3 text-sm font-semibold text-[var(--accent-dark)] hover:underline">
          {verifiedEmail ? 'E-postayı değiştir' : 'Kurtarma e-postası ekle'}
        </button>
      )}
      {editing && (
        <form onSubmit={submit} className="mt-3 max-w-md space-y-3">
          {enterCode ? (
            <>
              <p className="text-sm text-[var(--ink-muted)]">{email} adresine gönderilen doğrulama kodunu yapıştır.</p>
              <label className="block text-sm" htmlFor="recovery-code">Doğrulama kodu</label>
              <input id="recovery-code" className={inputClass} value={code} onChange={event => setCode(event.target.value)} autoComplete="one-time-code" maxLength={40} required />
            </>
          ) : (
            <>
              <label className="block text-sm" htmlFor="recovery-email">E-posta adresi</label>
              <input id="recovery-email" type="email" className={inputClass} value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" maxLength={254} required />
              <label className="block text-sm" htmlFor="recovery-password">Mevcut şifren</label>
              <input id="recovery-password" type="password" className={inputClass} value={password} onChange={event => setPassword(event.target.value)} autoComplete="current-password" required />
            </>
          )}
          {error && <p role="alert" className="text-sm text-[var(--danger)]">{error}</p>}
          <button type="submit" disabled={busy} className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            {busy ? 'İşleniyor...' : enterCode ? 'E-postayı doğrula' : 'Doğrulama kodu gönder'}
          </button>
          <button type="button" disabled={busy} onClick={() => {
            setError('');
            setCode('');
            setPassword('');
            if (enterCode) setEnterCode(false);
            else setEditing(false);
          }} className="ml-3 text-sm font-semibold text-[var(--accent-dark)] hover:underline">
            {enterCode ? 'Yeni kod iste' : 'Vazgeç'}
          </button>
        </form>
      )}
    </section>
  );
}
