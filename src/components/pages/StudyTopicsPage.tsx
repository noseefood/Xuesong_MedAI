'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { StudyPageConfig } from '@/types/page';
import type { StudyEntry } from '@/lib/studyIndex';
import { formatDate, withBasePath } from '@/lib/utils';
import PageHeader from '@/components/ui/PageHeader';
import ReaderDialog from '@/components/ui/ReaderDialog';

const Markdown = dynamic(() => import('@/components/ui/Markdown'), {
  loading: () => <p role="status">Opening note…</p>,
});

interface StudyTopicsPageProps {
  config: StudyPageConfig;
  entries: StudyEntry[];
  embedded?: boolean;
}

function topicOf(entry: StudyEntry) {
  return entry.title.split(/[:：|]|\s+-\s+/)[0].trim();
}

export default function StudyTopicsPage({ config, entries, embedded }: StudyTopicsPageProps) {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('');
  const [active, setActive] = useState<StudyEntry | null>(null);
  const topics = Array.from(new Set(entries.map(topicOf).filter(Boolean))).slice(0, 6);
  const term = query.trim().toLowerCase();
  const filtered = entries.filter(entry => {
    if (topic && topic !== topicOf(entry)) return false;
    return !term || entry.title.toLowerCase().includes(term) || entry.content.toLowerCase().includes(term);
  });

  return (
    <div>
      <div className="mb-6 grid items-end gap-5 md:grid-cols-[1fr_16rem] md:gap-8 [&>header]:mb-0">
        <PageHeader title={config.title} description={config.description} embedded={embedded} />
        <div className="relative">
          <Search className="absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-500" size={18} aria-hidden />
          <input type="search" className="search-field" value={query} onChange={e => setQuery(e.target.value)}
            aria-label="Search study notes" placeholder="Search study notes" />
        </div>
      </div>
      <div className={entries.length <= 1 ? 'sr-only' : 'mb-4 flex flex-wrap items-center gap-2'}>
        {topics.length > 1 && (
          <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by topic">
            {['', ...topics].map(value => (
              <button type="button" className="filter-button" key={value} aria-pressed={value === topic}
                onClick={() => setTopic(value)}>{value || 'All'}</button>
            ))}
          </div>
        )}
        <p className="ml-auto text-sm text-neutral-500 tabular-nums" role="status">
          {filtered.length} {filtered.length === 1 ? 'note' : 'notes'}
        </p>
      </div>
      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
        {filtered.map(entry => (
          <li key={entry.slug}>
            <button type="button" onClick={() => setActive(entry)} aria-haspopup="dialog"
              className="group flex w-full items-start gap-3 py-6 text-left sm:gap-6 sm:py-8">
              {entry.thumbnail && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={withBasePath(entry.thumbnail)} alt="" width={100} height={100} loading="lazy"
                  className="aspect-square w-16 shrink-0 rounded-md object-cover sm:w-24" />
              )}
              <span className="grid min-w-0 flex-1 items-baseline gap-1.5 sm:grid-cols-[9rem_1fr] sm:gap-x-5">
                <time dateTime={entry.updatedAt} className="text-sm text-neutral-500 tabular-nums">{formatDate(entry.updatedAt)}</time>
                <span className="min-w-0">
                  <span className="block text-xl font-semibold text-balance wrap-anywhere text-primary group-hover:text-accent sm:text-2xl">{entry.title}</span>
                  {entry.excerpt && <span className="mt-1.5 line-clamp-3 leading-relaxed text-balance wrap-anywhere text-neutral-600">{entry.excerpt}</span>}
                </span>
              </span>
              <ArrowRight size={19} className="mt-1 self-center text-neutral-500 group-hover:text-accent" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {!filtered.length && (
        <p className="py-6 text-neutral-600">
          {entries.length ? 'No matching notes. Try another topic or keyword.' : 'No notes yet.'}
        </p>
      )}
      {active && (
        <ReaderDialog variant="note" title={active.title} subtitle={formatDate(active.updatedAt)} onClose={() => setActive(null)}>
          <div className="note-body overflow-y-auto overscroll-contain" tabIndex={0}>
            <Markdown content={active.content.replace(/^\s*#\s+.+\n/, '')} />
          </div>
        </ReaderDialog>
      )}
    </div>
  );
}
