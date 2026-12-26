'use client';

import { useState } from 'react';
import { ArrowUpRight, ChevronDown, Copy, Search, SlidersHorizontal } from 'lucide-react';
import type { Publication } from '@/types/publication';
import type { PublicationPageConfig } from '@/types/page';
import PageHeader from '@/components/ui/PageHeader';
import TopicMark from '@/components/ui/TopicMark';
import { TOPIC_ORDER, type Topic } from '@/lib/topics';
import { Authors, PaperTitle } from './Citation';

interface PublicationsListProps {
  config: PublicationPageConfig;
  publications: Publication[];
  embedded?: boolean;
}

function Bibtex({ text }: { text: string }) {
  const [message, setMessage] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Copied');
    } catch {
      setMessage('Select the citation below to copy it manually.');
    }
  }

  return (
    <div className="paper-details">
      <div className="mb-3 flex items-center justify-between gap-3 text-sm text-neutral-500">
        <span role="status">{message}</span>
        <button type="button" className="flex items-center gap-1 text-accent" onClick={copy}>
          <Copy size={14} aria-hidden /> Copy
        </button>
      </div>
      <pre>{text}</pre>
    </div>
  );
}

function PublicationEntry({ pub, first }: { pub: Publication; first: boolean }) {
  const [abstract, setAbstract] = useState(false);
  const [citation, setCitation] = useState(false);

  return (
    <article className="grid grid-cols-[minmax(0,1fr)_26%] items-start gap-x-4 py-6 sm:grid-cols-[25%_minmax(0,1fr)] sm:gap-x-7 sm:py-8">
      <header className={pub.preview ? 'col-start-1 row-start-1 sm:col-start-2' : 'col-span-2'}>
        <p className="mb-2 flex items-center gap-3 text-sm font-medium text-neutral-500">
          <TopicMark topic={pub.topic} />
          <span className="border-l border-neutral-300 pl-3 tabular-nums">{pub.year}</span>
        </p>
        <h2 className="text-[1.3rem] leading-tight font-semibold text-pretty text-primary">
          <PaperTitle paper={pub} />
        </h2>
      </header>
      {pub.preview && (
        <a className="col-start-2 row-start-1 mt-1 cursor-zoom-in sm:col-start-1 sm:row-span-2 sm:row-start-1"
          href={pub.figure || pub.preview} target="_blank" rel="noopener noreferrer"
          aria-label={`Open full-size figure for ${pub.title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pub.preview} alt="" className="paper-preview aspect-4/3 w-full rounded-md border border-neutral-200 bg-white object-contain"
            width={480} height={360} decoding="async" loading={first ? 'eager' : 'lazy'} />
        </a>
      )}
      <div className={pub.preview ? 'col-span-2 min-w-0 sm:col-span-1 sm:col-start-2' : 'col-span-2 min-w-0'}>
        <p className="mt-2 leading-snug text-neutral-600"><Authors authors={pub.authors} /></p>
        <p className="mt-1 text-[.965rem] text-neutral-500 italic">{pub.journal || pub.conference}</p>
        {pub.description && <p className="mt-3 text-base leading-relaxed">{pub.description}</p>}

        <div className="paper-actions">
          {pub.doi && (
            <a href={`https://doi.org/${pub.doi}`} target="_blank" rel="noopener noreferrer">
              DOI <ArrowUpRight size={14} aria-hidden />
            </a>
          )}
          {pub.code && (
            <a href={pub.code} target="_blank" rel="noopener noreferrer">
              Code <ArrowUpRight size={14} aria-hidden />
            </a>
          )}
          {pub.abstract && (
            <button type="button" aria-expanded={abstract} onClick={() => setAbstract(!abstract)}>
              Abstract <ChevronDown size={14} aria-hidden />
            </button>
          )}
          {pub.bibtex && (
            <button type="button" aria-expanded={citation} onClick={() => setCitation(!citation)}>
              BibTeX <ChevronDown size={14} aria-hidden />
            </button>
          )}
        </div>

        {abstract && pub.abstract && (
          <div className="paper-details paper-abstract">
            <p>{pub.abstract}</p>
            {!!pub.keywords?.length && <p className="mt-3 text-sm text-neutral-500">{pub.keywords.join(' · ')}</p>}
          </div>
        )}
        {citation && pub.bibtex && <Bibtex text={pub.bibtex} />}
      </div>
    </article>
  );
}

export default function PublicationsList({ config, publications, embedded }: PublicationsListProps) {
  const [query, setQuery] = useState('');
  const [year, setYear] = useState('');
  const [type, setType] = useState('');
  const [topic, setTopic] = useState<Topic | ''>('');
  const [showFilters, setShowFilters] = useState(false);
  const years = [...new Set(publications.map(p => p.year))].sort((a, b) => b - a);
  const types = [...new Set(publications.map(p => p.type))].sort();
  const term = query.trim().toLowerCase();
  const filtered = publications.filter(pub => {
    if (year && year !== String(pub.year)) return false;
    if (type && type !== pub.type) return false;
    if (topic && topic !== pub.topic) return false;
    if (!term) return true;
    return [pub.title, pub.journal, pub.conference, pub.doi, ...pub.tags, ...pub.authors.map(a => a.name)]
      .some(value => value?.toLowerCase().includes(term));
  });

  function reset() {
    setQuery('');
    setYear('');
    setType('');
    setTopic('');
  }

  return (
    <div>
      <PageHeader title={config.title} description={config.description} embedded={embedded} />
      <div className="flex items-stretch gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-500" size={18} aria-hidden />
          <input type="search" className="search-field" placeholder="Search publications" aria-label="Search publications"
            value={query} onChange={event => setQuery(event.target.value)} />
        </div>
        <button type="button" aria-expanded={showFilters} aria-controls="filters"
          onClick={() => setShowFilters(!showFilters)} className="filter-button border border-neutral-300">
          <SlidersHorizontal size={16} aria-hidden /> Filters
          {(year || type) && <span>({[year, type].filter(Boolean).length})</span>}
        </button>
      </div>
      <div id="filters" hidden={!showFilters} className="mt-4 flex flex-wrap gap-5 rounded-lg bg-neutral-50 p-4">
        <label className="flex items-center gap-2 text-sm text-neutral-600">
          Year
          <select value={year} onChange={event => setYear(event.target.value)} className="rounded border border-neutral-300 bg-background p-1.5 text-base">
            <option value="">All years</option>
            {years.map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-neutral-600">
          Type
          <select value={type} onChange={event => setType(event.target.value)} className="rounded border border-neutral-300 bg-background p-1.5 text-base capitalize">
            <option value="">All types</option>
            {types.map(value => <option key={value} value={value}>{value.replaceAll('-', ' ')}</option>)}
          </select>
        </label>
      </div>
      <div className="mt-3 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-y-1" role="group" aria-label="Filter by topic">
          <button type="button" className="filter-button" aria-pressed={!topic} onClick={() => setTopic('')}>All</button>
          {TOPIC_ORDER.map(value => (
            <button type="button" key={value} className="filter-button" aria-pressed={topic === value}
              onClick={() => setTopic(topic === value ? '' : value)}>
              <TopicMark topic={value} />
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-4 text-[.92rem] text-neutral-500">
          {(term || topic || year || type) && <button type="button" onClick={reset} className="text-accent hover:underline">Clear all</button>}
          <span role="status" className="tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'paper' : 'papers'}
          </span>
        </div>
      </div>

      <div className="divide-y divide-neutral-200 border-t border-neutral-200">
        {filtered.length === 0 && <p className="py-9 text-neutral-600">No matching publications. Try another keyword or clear the filters.</p>}
        {filtered.map((pub, index) => <PublicationEntry key={pub.id} pub={pub} first={index === 0} />)}
      </div>
    </div>
  );
}
