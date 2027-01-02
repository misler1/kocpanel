'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { expectations } from '@/lib/coaching-request';
import { HONEYPOT_FIELD } from '@/lib/spam-guard';
import { recordCoachLead } from '@/lib/site-analytics';

export default function Consultation() {
  const [formStartedAt] = useState(() => Date.now());
  const [state, setState] = useState<'ready' | 'sending' | 'done'>('ready');
  const [error, setError] = useState('');
  const submissionLocked = useRef(false);
  const successHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (state === 'done') successHeading.current?.focus();
  }, [state]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state !== 'ready' || submissionLocked.current) return;
    const form = new FormData(event.currentTarget);
    const choices = form.getAll('expectations');
    if (!choices.length) return setError('Lütfen en az bir beklenti seçin.');
    submissionLocked.current = true;
    setError('');
    setState('sending');
    let conversionId: unknown;
    try {
      const response = await fetch('/api/gorusme-talebi', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(form), expectations: choices, consent: form.has('consent'), formStartedAt }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error || 'Talep kaydedilemedi.');
        setState('ready');
        submissionLocked.current = false;
        return;
      }
      conversionId = result.conversionId;
    } catch {
      setError('Bağlantı sorunu oluştu. Gönderimi doğrulayamadık.');
      setState('ready');
      submissionLocked.current = false;
      return;
    }
    setState('done');
    recordCoachLead(conversionId);
  }

  const field = 'mt-1 block w-full rounded-xl border border-stone-300 p-3 text-base font-normal focus:outline-teal-700';
  return <main className="kd-premium kd-consultation min-h-screen bg-[#F6F3EC] px-4 py-10 text-[#1D2B3A]">
    <section className="kd-consultation-card mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-sm sm:p-9">
      <Link href="/" className="kd-form-brand font-bold text-[#A13D29]">KoçDefterim</Link>
      {state === 'done' ? <div role="status" className="mt-6 space-y-4">
        <h1 ref={successHeading} tabIndex={-1} className="text-2xl font-bold">Görüşme talebinizi aldık.</h1>
        <p>Koçluk beklentilerinizi konuşmak için belirttiğiniz numaradan size ulaşacağız. Öğrenci hesabı açılmadı.</p>
        <Link className="inline-block underline" href="/">Ana sayfaya dön</Link>
      </div> : <>
        <h1 className="kd-form-title mt-5 text-3xl font-semibold">Koçluk görüşmesi iste</h1>
        <p className="mt-2 text-sm leading-6">Öğrenciye nasıl destek olabileceğimizi birlikte konuşalım. Bu form öğrenci hesabı açmaz ve kayıt yükümlülüğü oluşturmaz.</p>
        <form className="mt-6 space-y-5 accent-teal-700" onSubmit={submit} aria-busy={state === 'sending'}>
          <input hidden name={HONEYPOT_FIELD} autoComplete="off" />
          <label className="block font-medium">Adınız<input className={field} name="name" autoComplete="given-name" required minLength={2} maxLength={80} /></label>
          <label className="block font-medium">Size ulaşabileceğimiz cep telefonu<input className={field} type="tel" name="phone" autoComplete="tel" placeholder="05XX XXX XX XX" required maxLength={24} /></label>
          <fieldset aria-describedby="expectations-help">
            <legend className="font-semibold">Koçluktan beklentiniz nedir?</legend>
            <p id="expectations-help" className="mb-3 text-sm text-slate-600">Bir veya birkaç seçenek işaretleyebilirsiniz (en az bir seçim gerekli).</p>
            {expectations.map(choice => <label key={choice} className="mb-2 flex cursor-pointer items-center gap-3 rounded-xl border border-stone-200 p-3 text-sm has-checked:bg-teal-50">
              <input className="size-4 shrink-0" type="checkbox" name="expectations" value={choice} />{choice}
            </label>)}
          </fieldset>
          <p className="text-sm">18 yaşından küçük öğrenciler formu velileriyle birlikte doldurmalıdır. <Link href="/kvkk" target="_blank" className="underline">Aydınlatma metni</Link></p>
          <label className="flex items-start gap-3 text-sm"><input className="mt-1 size-4 shrink-0" type="checkbox" name="consent" required />Adımın, telefonumun ve beklentilerimin görüşme talebim için kaydedilmesine ve benimle iletişime geçilmesine izin veriyorum.</label>
          {error && <p role="alert" className="text-red-700">{error}</p>}
          <button disabled={state === 'sending'} className="w-full rounded-full bg-[#A13D29] p-3 font-medium text-white disabled:opacity-60">{state === 'sending' ? 'Gönderiliyor…' : 'Görüşme talebimi gönder'}</button>
        </form>
      </>}
    </section>
  </main>;
}
