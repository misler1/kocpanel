import { konuAnalizliSinavSonucuTemplate } from './konuAnalizliSinavSonucu';
import { tytSiraliListeTemplate } from './tytSiraliListe';
import { tytTekKarneTemplate } from './tytTekKarne';
import { tytAytBirlesikKarneTemplate } from './tytAytBirlesikKarne';
import { okulTytNetListesiTemplate } from './okulTytNetListesi';
import { denemeSonucBelgesiTemplate } from './denemeSonucBelgesi';
import { akbimTytKarneTemplate } from './akbimTytKarne';
import { mergeRepeatedRecords } from './mergeRepeatedRecords';
import type { PdfItem, FillRect } from './items';
import type { PdfTemplate, PdfParseResult, PdfExamType } from './types';

export type { PdfTemplate, PdfParseResult, PdfExamType } from './types';

const TEMPLATES: PdfTemplate[] = [
  akbimTytKarneTemplate, // AKBİM "SINAV SONUÇ BELGESİ": kazanım tablosu + Türkiye/il/ilçe/kurum/şube sıraları
  tytAytBirlesikKarneTemplate, // iki sütunlu TYT+AYT karnesi, tek öğrenci karnesinden önce denenmeli
  denemeSonucBelgesiTemplate, // "DENEME SINAVI SONUÇ BELGESİ" (sıralama listesi + karneler, renkli cevap çizelgesi)
  okulTytNetListesiTemplate, // "OKUL TYT NET LİSTESİ" + öğrenci karneleri (Ders / Test tablosu, cevap anahtarı)
  tytSiraliListeTemplate,
  tytTekKarneTemplate,
  konuAnalizliSinavSonucuTemplate,
  // yeni şablonlar buraya eklenecek
];

export function parsePdfWithTemplates(
  text: string,
  spaced?: string,
  items?: PdfItem[],
  rects?: FillRect[],
): { result: PdfParseResult; templateId: string; examType: PdfExamType; duplicateCount: number } {
  for (const t of TEMPLATES) {
    if (!t.canParse(text, items)) continue;
    const result = t.parse(text, spaced, items, rects);
    if (result.records.length === 0) {
      // İki sütunlu TYT+AYT karnesi tanındıysa ama okunamadıysa, yanlış şablona düşüp hatalı veri üretme
      if (t.id === tytAytBirlesikKarneTemplate.id) throw new Error('UNKNOWN_FORMAT');
      continue;
    }
    const examType = t.examType ?? 'LGS';
    const records = mergeRepeatedRecords(result, examType);
    return { result: { ...result, records }, templateId: t.id, examType, duplicateCount: result.records.length - records.length };
  }
  throw new Error('UNKNOWN_FORMAT');
}
