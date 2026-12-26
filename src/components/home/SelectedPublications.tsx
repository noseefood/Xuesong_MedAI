import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Publication } from '@/types/publication';
import { Authors, PaperTitle } from '@/components/publications/Citation';

interface SelectedPublicationsProps {
  publications: Publication[];
  title?: string;
  enableOnePageMode?: boolean;
}

export default function SelectedPublications({ publications, title = 'Selected Publications', enableOnePageMode }: SelectedPublicationsProps) {
  if (!publications.length) return null;
  return (
    <section aria-label={title}>
      <div className="section-title flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2>{title}</h2>
        <Link href={enableOnePageMode ? '/#publications' : '/publications'} prefetch={false}
          className="inline-flex items-center gap-1 font-sans text-[0.95rem] font-medium tracking-normal text-accent hover:underline underline-offset-4">
          View all <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
      <ul className="divide-y divide-neutral-200">
        {publications.map(pub => {
          const acronym = pub.conference?.match(/\(([A-Z][A-Z0-9-]*)\)\s*$/)?.[1];
          const venue = pub.journal || pub.conference;
          return (
            <li key={pub.id} className="py-5 first:pt-0 last:pb-0">
              <article>
                <h3 className="text-[1.125rem] leading-snug font-semibold text-primary">
                  <PaperTitle paper={pub} />
                </h3>
                <p className="mt-1 text-[0.965rem] leading-relaxed text-neutral-600">
                  <Authors authors={pub.authors} />
                </p>
                <p className="mt-0.5 text-[0.95rem] text-neutral-500">
                  {venue && <><em title={venue}>{pub.journal || acronym || venue}</em> · </>}{pub.year}
                </p>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
