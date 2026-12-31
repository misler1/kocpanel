const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();

export const GA_MEASUREMENT_ID = measurementId && /^G-[A-Z0-9]+$/.test(measurementId) ? measurementId : null;
export const ANALYTICS_PREFERENCE_DAYS = 180;
const COACH_LEAD_EVENT = 'generate_lead';
const GOOGLE_ADS_ID = 'AW-18658752620';
const GOOGLE_ADS_COACH_LEAD = GOOGLE_ADS_ID + '/dPe5CL_ay9UdEOzwl8FF';

// Only the public website and its student application form belong in GA4.
const PUBLIC_PAGES = new Set([
  '/', '/hakkimizda', '/koclarimiz', '/koclarimiz/musa-isler', '/hizmetlerimiz',
  '/yks', '/lgs', '/dil-sinav-koclugu', '/diger-sinavlar', '/koc-defterim',
  '/yks-kocu', '/online-yks-kocu', '/lgs-kocu', '/egitim-kocu', '/ders-takibi', '/uygulama',
  '/kvkk', '/acik-riza', '/gizlilik', '/kullanim-kosullari', '/kayit/ogrenci', '/gorusme-talebi',
]);

export function isAnalyticsPage(pathname: string) {
  return PUBLIC_PAGES.has(pathname) || /^\/(yks|lgs|dil-sinav-koclugu|sayfa)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pathname);
}

const PREFERENCE_KEY = 'kd:site-measurement-v1';
const PREFERENCE_CHANGED = 'kd:site-measurement-changed';
const PREFERENCE_AGE = ANALYTICS_PREFERENCE_DAYS * 24 * 60 * 60 * 1000;
const CAMPAIGN_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_content'];
const ADS_PARAMS = ['gclid', 'gbraid', 'wbraid', 'dclid'];

export type MeasurementPreference = 'required' | 'analytics' | 'analytics-and-ads';
type GoogleTag = (command: string, ...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GoogleTag;
    [flag: `ga-disable-${string}`]: boolean | undefined;
  }
}

let memoryPreference: MeasurementPreference | null = null;
let configured = false;
let adsConfigured = false;
const recordedCoachLeads = new Set<string>();
let appliedPreference: MeasurementPreference | null = null;
let lastPage: { pathname: string; location: string; referrer: string } | null = null;

function isPreference(value: unknown): value is MeasurementPreference {
  return value === 'required' || value === 'analytics' || value === 'analytics-and-ads';
}

export function readMeasurementPreference(): MeasurementPreference | null {
  try {
    const stored = localStorage.getItem(PREFERENCE_KEY);
    if (!stored) return memoryPreference;
    const { choice, expiresAt } = JSON.parse(stored);
    return isPreference(choice) && expiresAt > Date.now() ? choice : null;
  } catch {
    return memoryPreference;
  }
}

export function subscribeToMeasurementPreference(listener: () => void) {
  function storageChanged(event: StorageEvent) {
    if (event.key !== null && event.key !== PREFERENCE_KEY) return;
    memoryPreference = null;
    listener();
  }
  window.addEventListener('storage', storageChanged);
  window.addEventListener(PREFERENCE_CHANGED, listener);
  return () => {
    window.removeEventListener('storage', storageChanged);
    window.removeEventListener(PREFERENCE_CHANGED, listener);
  };
}

export function canMeasure(preference: MeasurementPreference | null) {
  return preference === 'analytics' || preference === 'analytics-and-ads';
}

export function saveMeasurementPreference(choice: MeasurementPreference) {
  memoryPreference = choice;
  try {
    localStorage.setItem(PREFERENCE_KEY, JSON.stringify({ choice, expiresAt: Date.now() + PREFERENCE_AGE }));
  } catch {
    // A browser that blocks storage can still honor the choice for the current page session.
  }
  updateSiteAnalytics(location.pathname, choice);
  if (choice !== 'analytics-and-ads') removeMeasurementCookies(/^_gcl_/);
  if (!canMeasure(choice)) removeMeasurementCookies(/^_ga(?:_|$)/);
  window.dispatchEvent(new Event(PREFERENCE_CHANGED));
}

function removeMeasurementCookies(pattern: RegExp) {
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim();
    if (!pattern.test(name)) continue;
    document.cookie = `${name}=; Max-Age=0; Path=/`;
    if (location.hostname.endsWith('.kocdefterim.com.tr') || location.hostname === 'kocdefterim.com.tr') {
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=kocdefterim.com.tr`;
    }
  }
}

function getPageLocation(pathname: string, includeAds: boolean) {
  const url = new URL(pathname, location.origin);
  const activeParams = new URLSearchParams(location.search);
  for (const key of includeAds ? [...CAMPAIGN_PARAMS, ...ADS_PARAMS] : CAMPAIGN_PARAMS) {
    const value = activeParams.get(key);
    if (value && /^[\w.-]{1,150}$/.test(value) && !/^\d{9,15}$/.test(value)) {
      url.searchParams.set(key, value);
    }
  }
  return url.href;
}

function getReferrer() {
  try {
    const url = new URL(document.referrer);
    if (!['https:', 'http:'].includes(url.protocol)) return '';
    if (url.origin !== location.origin) return url.origin;
    return isAnalyticsPage(url.pathname) ? url.origin + url.pathname : '';
  } catch {
    return '';
  }
}

function consentState(preference: MeasurementPreference | null) {
  return {
    analytics_storage: canMeasure(preference) ? 'granted' : 'denied',
    ad_storage: preference === 'analytics-and-ads' ? 'granted' : 'denied',
    ad_user_data: preference === 'analytics-and-ads' ? 'granted' : 'denied',
    ad_personalization: 'denied',
  };
}

export function updateSiteAnalytics(pathname: string, preference: MeasurementPreference | null) {
  if (!GA_MEASUREMENT_ID) return;
  const google = window;
  const enabled = isAnalyticsPage(pathname) && canMeasure(preference);
  google[`ga-disable-${GA_MEASUREMENT_ID}`] = !enabled;
  if (!enabled) {
    lastPage = null;
    if (configured && appliedPreference !== preference) {
      google.gtag?.('consent', 'update', consentState(preference));
      appliedPreference = preference;
    }
    return;
  }

  if (!configured) {
    google.dataLayer ??= [];
    // The Google tag expects its queued commands as Arguments objects.
    // eslint-disable-next-line prefer-rest-params
    google.gtag ??= function () { google.dataLayer?.push(arguments); };
    google.gtag('consent', 'default', consentState(null));
    google.gtag('js', new Date());
  }
  if (!configured || appliedPreference !== preference) {
    google.gtag?.('consent', 'update', consentState(preference));
    appliedPreference = preference;
  }

  const pageLocation = getPageLocation(pathname, preference === 'analytics-and-ads');
  const samePage = lastPage?.pathname === pathname;
  const pageReferrer = samePage ? lastPage?.referrer ?? '' : lastPage?.location.split('?')[0] ?? getReferrer();
  const page = { page_location: pageLocation, page_referrer: pageReferrer };
  if (!configured) {
    google.gtag?.('config', GA_MEASUREMENT_ID, {
      ...page,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: 'none',
      cookie_expires: PREFERENCE_AGE / 1000,
      cookie_update: false,
      ignore_referrer: !pageReferrer,
    });
    configured = true;
  } else {
    google.gtag?.('set', page);
  }
  // The existing Google tag serves both destinations; do not load a second tag.
  // The Ads destination is configured only after explicit advertising consent.
  if (preference === 'analytics-and-ads' && !adsConfigured && google.gtag) {
    google.gtag('config', GOOGLE_ADS_ID, {
      ...page,
      send_page_view: false,
      allow_ad_personalization_signals: false,
    });
    adsConfigured = true;
  }
  if (!samePage) google.gtag?.('event', 'page_view', { ...page, send_to: GA_MEASUREMENT_ID });
  lastPage = { pathname, location: pageLocation, referrer: pageReferrer };
}

export function recordCoachLead(conversionId?: unknown) {
  if (!GA_MEASUREMENT_ID || typeof window === 'undefined' || location.pathname !== '/gorusme-talebi') return;
  const preference = readMeasurementPreference();
  if (!canMeasure(preference)) return;
  const google = window;
  if (!configured || google[`ga-disable-${GA_MEASUREMENT_ID}`] || !google.gtag) return;
  // Only the random ID of the persisted request may be used as a transaction ID.
  // Never send form names, phone numbers, expectations or contact data to Google.
  const id = typeof conversionId === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(conversionId)
    ? conversionId.toLowerCase() : null;
  if (id && recordedCoachLeads.has(id)) return;
  if (id) recordedCoachLeads.add(id);
  google.gtag('event', COACH_LEAD_EVENT, { send_to: GA_MEASUREMENT_ID });
  if (id && preference === 'analytics-and-ads' && adsConfigured) {
    google.gtag('event', 'conversion', {
      send_to: GOOGLE_ADS_COACH_LEAD,
      transaction_id: id,
    });
  }
}
