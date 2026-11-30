// Web sitesi için seçilebilen yazı tipleri. Önceden yüklenmez; yalnızca seçilen yazı tipinin dosyası indirilir.
import { Fraunces, Playfair_Display, Merriweather, Lora, Inter, Poppins, Montserrat, Open_Sans, Nunito_Sans, Roboto } from 'next/font/google';
import type { FontKey } from './defaults';

const fraunces = Fraunces({ subsets: ['latin-ext'], weight: ['400', '500', '600'], preload: false });
const playfair = Playfair_Display({ subsets: ['latin-ext'], weight: ['400', '600', '700'], preload: false });
const merriweather = Merriweather({ subsets: ['latin-ext'], weight: ['400', '700'], preload: false });
const lora = Lora({ subsets: ['latin-ext'], weight: ['400', '600'], preload: false });
const inter = Inter({ subsets: ['latin-ext'], preload: false });
const poppins = Poppins({ subsets: ['latin-ext'], weight: ['400', '500', '600', '700'], preload: false });
const montserrat = Montserrat({ subsets: ['latin-ext'], weight: ['400', '500', '600', '700'], preload: false });
const openSans = Open_Sans({ subsets: ['latin-ext'], preload: false });
const nunitoSans = Nunito_Sans({ subsets: ['latin-ext'], preload: false });
const roboto = Roboto({ subsets: ['latin-ext'], weight: ['400', '500', '700'], preload: false });

export const SITE_FONTS: Record<FontKey, string> = {
  fraunces: fraunces.style.fontFamily,
  playfair: playfair.style.fontFamily,
  merriweather: merriweather.style.fontFamily,
  lora: lora.style.fontFamily,
  inter: inter.style.fontFamily,
  poppins: poppins.style.fontFamily,
  montserrat: montserrat.style.fontFamily,
  'open-sans': openSans.style.fontFamily,
  'nunito-sans': nunitoSans.style.fontFamily,
  roboto: roboto.style.fontFamily,
};
