import type { EditorialSource } from '@/lib/editorial-sources';
import { safeHref } from '@/lib/site/safe';

export function EditorialReferences({ sources, className }: { sources: readonly EditorialSource[]; className?: string }) {
  if (!sources.length) return null;
  return (
    <section className={className} aria-labelledby="kaynakca">
      <h2 id="kaynakca" className="font-[family-name:var(--font-display)] text-2xl text-[#1D2B3A]">Kaynakça</h2>
      <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-[#524B40]">
        {sources.map((source, index) => {
          const url = safeHref(source.url);
          return (
            <li key={`${source.title}-${index}`}>
              {url ? <a href={url} className="font-semibold text-[#9C3925] underline underline-offset-4">{source.title}</a> : <cite className="font-semibold not-italic">{source.title}</cite>}
              {source.detail && <p className="mt-1">{source.detail}</p>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
