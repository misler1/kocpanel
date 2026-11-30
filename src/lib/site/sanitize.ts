// YALNIZCA SUNUCU: panelden gelen zengin metni (HTML) izin verilen etiket ve stillerle sınırlar.
// Kayıtta ve sayfada gösterirken iki kez uygulanır; yönetici hesabı ele geçirilse bile sayfaya betik giremez.
import sanitizeHtml from 'sanitize-html';
import { safeHref, safeImage } from './safe';

const COLOR = [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s,.%]+\)$/i];

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    'p', 'br', 'h2', 'h3', 'h4', 'strong', 'b', 'em', 'i', 'u', 's', 'mark', 'span', 'a', 'ul', 'ol', 'li',
    'blockquote', 'hr', 'img', 'figure', 'figcaption', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'code', 'pre',
    'iframe', 'div',
  ],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    img: ['src', 'alt', 'width', 'height', 'data-align'],
    iframe: ['src', 'width', 'height', 'allowfullscreen', 'allow', 'title'],
    th: ['colspan', 'rowspan'],
    td: ['colspan', 'rowspan'],
    div: ['data-youtube-video'],
    '*': ['style'],
  },
  allowedStyles: {
    '*': {
      color: COLOR,
      'background-color': COLOR,
      'text-align': [/^(left|right|center|justify)$/],
      'font-size': [/^\d{1,2}(\.\d+)?(px|rem|em)$/],
      'font-family': [/^[\w\s,'"-]{1,80}$/],
      width: [/^\d{1,3}%$/],
    },
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'youtube.com', 'player.vimeo.com'],
  transformTags: {
    a: (tagName, attribs) => {
      const href = safeHref(attribs.href);
      const ext = /^https?:\/\//i.test(href);
      return { tagName, attribs: { href, ...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {}) } };
    },
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, src: safeImage(attribs.src) } }),
  },
};

export function cleanHtml(html: unknown): string {
  if (typeof html !== 'string' || !html) return '';
  return sanitizeHtml(html.slice(0, 200_000), OPTIONS);
}

/**
 * Kaydedilecek içeriği baştan sona dolaşır: 'html' alanları temizlenir, bağlantı ve görsel alanları süzülür,
 * çok uzun metin ve liste kısaltılır. Bilinmeyen türdeki değerler atılır.
 */
export function sanitizeContent(value: unknown, key = '', depth = 0): unknown {
  if (depth > 12) return null;
  if (typeof value === 'string') {
    if (key === 'html' || key.endsWith('Html')) return cleanHtml(value);
    if (key === 'href' || key.endsWith('Href')) return safeHref(value);
    if (key === 'image' || key === 'logoUrl') return safeImage(value);
    return value.slice(0, 5000);
  }
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'boolean' || value === null) return value;
  if (Array.isArray(value)) return value.slice(0, 200).map((v) => sanitizeContent(v, key, depth + 1));
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>).slice(0, 100)) {
      if (!/^[a-zA-Z][\w-]{0,40}$/.test(k)) continue;
      out[k] = sanitizeContent(v, k, depth + 1);
    }
    return out;
  }
  return null;
}
