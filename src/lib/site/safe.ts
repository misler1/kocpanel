// Tarayıcı ve sunucuda ortak: panelden gelen bağlantı, görsel ve renk değerlerini güvenli hale getirir.

/** Yalnızca site içi yol, https/http, e-posta, telefon ve sayfa içi bağlantıya izin verir (javascript: vb. engellenir) */
export function safeHref(href: unknown): string {
  const v = typeof href === 'string' ? href.trim() : '';
  if (!v) return '';
  if (/^\/(?!\/)/.test(v) || v.startsWith('#')) return v;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(v)) return v;
  return '';
}

/** Görsel adresi: site içi yol ya da https */
export function safeImage(src: unknown): string {
  const v = typeof src === 'string' ? src.trim() : '';
  if (!v) return '';
  if (/^\/(?!\/)/.test(v) || /^https:\/\//i.test(v)) return v;
  return '';
}

export function safeColor(c: unknown, fallback: string): string {
  return typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c.trim()) ? c.trim() : fallback;
}

export function isExternal(href: string) {
  return /^https?:\/\//i.test(href);
}
