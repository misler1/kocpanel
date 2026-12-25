import type { ExtractedPdfRecord, PdfExamType, PdfParseResult } from './types';
import { countTopicQuestions } from '../examTopics';

const normalize = (value: string) => value.normalize('NFC').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();

/** Aynı sınavın aynı net/puanla tekrar basılmış listesi ve karnesi tek önizleme satırı olur. */
export function mergeRepeatedRecords(result: PdfParseResult, examType: PdfExamType): ExtractedPdfRecord[] {
  const groups = new Map<string, ExtractedPdfRecord[]>();
  for (const record of result.records) {
    const results = Object.entries(record.results).sort(([a], [b]) => a.localeCompare(b));
    const scores = Object.entries(record.puanlar ?? {}).sort(([a], [b]) => a.localeCompare(b));
    const key = JSON.stringify([
      normalize(record.rawName), record.examType ?? examType,
      normalize(record.examName ?? result.examName ?? ''), record.examDate ?? result.examDate,
      record.puan, scores, results.map(([subject, mark]) => [subject, Number(mark.dogru), Number(mark.yanlis)]),
    ]);
    const matches = groups.get(key);
    if (matches) matches.push(record);
    else groups.set(key, [record]);
  }

  return [...groups.values()].flatMap(matches => {
    const studentNumbers = new Set(matches.map(record => record.sourceStudentNumber).filter(Boolean));
    // PDF numaraları farklı olan adaşları ayır. Numarasız satırın kime ait olduğu belirsizse elle eşleşsin.
    if (studentNumbers.size > 1) {
      return [
        ...[...studentNumbers].map(number => preferDetailed(matches.filter(r => r.sourceStudentNumber === number))),
        ...matches.filter(record => !record.sourceStudentNumber),
      ];
    }
    return [preferDetailed(matches)];
  });
}

function preferDetailed(matches: ExtractedPdfRecord[]): ExtractedPdfRecord {
  if (matches.length === 1) return matches[0];
  // Tek karneden gelen kazanım ve soru cevaplarını birlikte koru; kopyaları birleştirip sayıları şişirme.
  const ranked = matches.map(record => ({ record, topics: countTopicQuestions(record.questions) }))
    .sort((a, b) => b.topics - a.topics || (b.record.questions?.length ?? 0) - (a.record.questions?.length ?? 0));
  const best = ranked[0].record;
  const averages = Object.assign({}, ...ranked.map(row => row.record.averages).reverse());
  const rankings = Object.assign({}, ...ranked.map(row => row.record.rankings).reverse());
  return {
    ...best,
    ...(Object.keys(averages).length ? { averages } : {}),
    ...(Object.keys(rankings).length ? { rankings } : {}),
  };
}
