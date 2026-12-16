'use client';

import Link from 'next/link';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import {
  GA_MEASUREMENT_ID,
  canMeasure,
  isAnalyticsPage,
  readMeasurementPreference,
  saveMeasurementPreference,
  subscribeToMeasurementPreference,
  updateSiteAnalytics,
  type MeasurementPreference,
} from '@/lib/site-analytics';

const OPEN_PREFERENCES = 'kd:open-measurement-preferences';
const buttonStyle = 'rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-100';

export function MeasurementPreferencesButton({ className }: { className?: string }) {
  if (!GA_MEASUREMENT_ID) return null;
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_PREFERENCES))}>
      Çerez tercihleri
    </button>
  );
}

export function SiteMeasurement() {
  const pathname = usePathname();
  const preference = useSyncExternalStore(subscribeToMeasurementPreference, readMeasurementPreference, () => undefined);
  const [showSettings, setShowSettings] = useState(false);
  const publicPage = isAnalyticsPage(pathname);

  useLayoutEffect(() => {
    if (preference !== undefined) updateSiteAnalytics(pathname, preference);
  }, [pathname, preference]);

  useEffect(() => {
    function openSettings() { setShowSettings(true); }
    window.addEventListener(OPEN_PREFERENCES, openSettings);
    return () => window.removeEventListener(OPEN_PREFERENCES, openSettings);
  }, []);

  if (!GA_MEASUREMENT_ID || !publicPage || preference === undefined) return null;

  function choose(choice: MeasurementPreference) {
    saveMeasurementPreference(choice);
    setShowSettings(false);
  }

  return (
    <>
      {canMeasure(preference) && (
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
      )}
      {(preference === null || showSettings) && (
        <>
          <div aria-hidden="true" className="h-72 shrink-0 sm:h-40" />
          <section aria-labelledby="site-measurement-title" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-h-[75dvh] max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-4 text-gray-900 shadow-xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:mx-0 sm:p-5">
            <h2 id="site-measurement-title" className="text-base font-semibold">Çerez tercihleri</h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-700">
              İzin verirseniz Google Analytics ziyaretleri ve sayfalarla etkileşimi ölçer. Reklam ölçümü de reklam tıklamalarını tamamlanan koçluk başvurularıyla ilişkilendirmemize yardımcı olur. Tercihinizi dilediğiniz zaman değiştirebilirsiniz.{' '}
              <Link href="/gizlilik" className="underline underline-offset-2">Gizlilik ve Çerez Politikası</Link>
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={buttonStyle} aria-pressed={preference === 'required'} onClick={() => choose('required')}>Yalnızca gerekli</button>
              <button type="button" className={buttonStyle} aria-pressed={preference === 'analytics'} onClick={() => choose('analytics')}>Analitik ölçüme izin ver</button>
              <button type="button" className={buttonStyle} aria-pressed={preference === 'analytics-and-ads'} onClick={() => choose('analytics-and-ads')}>Analitik ve reklam ölçümüne izin ver</button>
            </div>
          </section>
        </>
      )}
    </>
  );
}
