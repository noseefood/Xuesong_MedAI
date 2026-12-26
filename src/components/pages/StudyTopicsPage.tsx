'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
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
      <PageHeader title={config.title} description={config.description} embedded={embedded} />
      <div className="relative max-w-xl">
        <Search className="absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-500" size={18} aria-hidden />
        <input type="search" className="search-field" value={query} onChange={e => setQuery(e.target.value)}
          aria-label="Search study notes" placeholder="Search study notes" />
      </div>
      {topics.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-1" role="group" aria-label="Filter by topic">
          {['', ...topics].map(value => (
            <button type="button" className="filter-button" key={value} aria-pressed={value === topic}
              onClick={() => setTopic(value)}>{value || 'All'}</button>
          ))}
        </div>
      )}
      <p className="mt-7 mb-3 text-sm text-neutral-500 tabular-nums" role="status">
        {filtered.length} {filtered.length === 1 ? 'note' : 'notes'}
      </p>
      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
        {filtered.map(entry => (
          <li key={entry.slug}>
            <button type="button" onClick={() => setActive(entry)} aria-haspopup="dialog"
              className="group flex w-full items-start gap-4 py-6 text-left sm:gap-6">
              {entry.thumbnail && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={withBasePath(entry.thumbnail)} alt="" width={100} height={100} loading="lazy"
                  className="aspect-square w-16 shrink-0 rounded-md object-cover sm:w-24" />
              )}
              <span className="min-w-0 flex-1">
                <time dateTime={entry.updatedAt} className="text-sm text-neutral-500">{formatDate(entry.updatedAt)}</time>
                <span className="mt-1 flex items-start justify-between gap-4 text-xl font-semibold text-primary group-hover:text-accent">
                  <span className="wrap-anywhere">{entry.title}</span>
                  <ArrowUpRight size={19} className="mt-1 text-accent" aria-hidden />
                </span>
                {entry.excerpt && <span className="mt-2 line-clamp-3 leading-relaxed wrap-anywhere text-neutral-600">{entry.excerpt}</span>}
              </span>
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
        <ReaderDialog title={active.title} subtitle={formatDate(active.updatedAt)} onClose={() => setActive(null)}>
          <div className="overflow-y-auto overscroll-contain px-5 py-6 sm:px-10 sm:py-8" tabIndex={0}>
            <Markdown content={active.content.replace(/^\s*#\s+.+\n/, '')} />
          </div>
        </ReaderDialog>
      )}
    </div>
  );
}
