import { AYT_SUBJECTS, LGS_SUBJECTS, TYT_SUBJECTS } from '@/app/denemeler/examConstants';

const normalize = (label: string) => label.toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
const testLabels = new Set([
  ...[...TYT_SUBJECTS, ...AYT_SUBJECTS, ...LGS_SUBJECTS].map(subject => normalize(subject.label)),
  'sosyal', 'sosyal bilimler', 'fen', 'fen bilimleri', 'felsefe (seçmeli)', 'din kültürü / felsefe (seçmeli)',
]);

/** Sayısal cevap çizelgesindeki ders etiketleri kazanım olarak sayılmaz. */
export function countTopicQuestions(questions: unknown): number {
  if (!Array.isArray(questions)) return 0;
  return questions.filter((question: unknown) => {
    if (!question || typeof question !== 'object' || !('k' in question) || typeof question.k !== 'string') return false;
    const topic = normalize(question.k).replace(/[- ]+[12]$/, '');
    return /\p{L}/u.test(topic) && !testLabels.has(topic);
  }).length;
}
