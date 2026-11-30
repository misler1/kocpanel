import { fraunces, inter } from '@/lib/fonts';
import { SITE_FONTS } from '@/lib/site/fonts';
import { DEFAULT_THEME, type FontKey, type ThemeContent } from '@/lib/site/defaults';
import { safeColor } from '@/lib/site/safe';

// Panelde seçilen ana renk / ikinci renk ve yazı tiplerini tanıtım sayfalarına uygular.
// Varsayılandan farklı bir şey seçilmediyse hiçbir şey eklemez (site bugünkü gibi görünür).
// Renk tonları seçilen renkten türetilir: açık tonlar beyazla, koyu tonlar siyahla karıştırılarak.
function palette(name: 'navy' | 'aqua', hex: string, base: number) {
  const light: Record<number, number> = { 50: 7, 100: 15, 200: 30, 300: 48, 400: 70, 500: 88 };
  const dark: Record<number, number> = { 600: 82, 700: 66, 800: 52, 900: 40 };
  const lines: string[] = [];
  for (const [shade, pct] of Object.entries(light)) {
    const s = Number(shade);
    lines.push(s === base ? `--color-${name}-${s}:${hex}` : `--color-${name}-${s}:color-mix(in oklab, ${hex} ${pct}%, white)`);
  }
  for (const [shade, pct] of Object.entries(dark)) {
    const s = Number(shade);
    lines.push(s === base ? `--color-${name}-${s}:${hex}` : `--color-${name}-${s}:color-mix(in oklab, ${hex} ${pct}%, black)`);
  }
  return lines.join(';');
}

export function SiteTheme({ theme }: { theme: ThemeContent }) {
  const primary = safeColor(theme.primary, DEFAULT_THEME.primary);
  const accent = safeColor(theme.accent, DEFAULT_THEME.accent);
  const display = SITE_FONTS[theme.displayFont as FontKey] ? (theme.displayFont as FontKey) : DEFAULT_THEME.displayFont;
  const body = SITE_FONTS[theme.bodyFont as FontKey] ? (theme.bodyFont as FontKey) : DEFAULT_THEME.bodyFont;

  const rules: string[] = [];
  const vars: string[] = [];
  if (primary.toLowerCase() !== DEFAULT_THEME.primary.toLowerCase()) vars.push(palette('navy', primary, 600));
  if (accent.toLowerCase() !== DEFAULT_THEME.accent.toLowerCase()) vars.push(palette('aqua', accent, 500));
  if (vars.length) rules.push(`:root{${vars.join(';')}}`);
  // Sayfalardaki yazı tipi değişkenleri next/font sınıfıyla tanımlı; aynı sınıfı iki kez yazarak üstüne yazılır
  if (display !== DEFAULT_THEME.displayFont) rules.push(`.${fraunces.variable}.${fraunces.variable}{--font-display:${SITE_FONTS[display]}}`);
  if (body !== DEFAULT_THEME.bodyFont) rules.push(`.${inter.variable}.${inter.variable}{--font-body:${SITE_FONTS[body]}}`);
  if (!rules.length) return null;
  return <style dangerouslySetInnerHTML={{ __html: rules.join('\n') }} />;
}
