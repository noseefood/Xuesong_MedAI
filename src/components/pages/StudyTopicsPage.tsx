'use client';

import dynamic from 'next/dynamic';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { StudyPageConfig } from '@/types/page';
import type { StudyEntry, StudyText } from '@/lib/studyIndex';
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

type Language = 'zh' | 'en';
const languageKey = 'medai-study-language';

function LanguageSwitch({ language, onChange }: { language: Language; onChange: (value: Language) => void }) {
  return (
    <div role="group" aria-label="Note language" className="note-language">
      <button lang="zh" type="button" aria-pressed={language === 'zh'} onClick={() => onChange('zh')}>中文</button>
      <button lang="en" type="button" aria-pressed={language === 'en'} onClick={() => onChange('en')}>English</button>
    </div>
  );
}

function textFor(entry: StudyEntry, language: Language): StudyText {
  return language === 'en' && entry.english ? entry.english : entry;
}

function topicOf(entry: StudyText) {
  return entry.title.split(/[:：|]|\s+-\s+/)[0].trim();
}

interface StudyReaderProps {
  entry: StudyEntry;
  language: Language;
  onChange: (value: Language) => void;
  onClose: () => void;
}

function StudyReader({ entry, language, onChange, onClose }: StudyReaderProps) {
  const text = textFor(entry, language);
  const body = useRef<HTMLDivElement>(null);
  const position = useRef<{ index: number; fraction: number } | null>(null);

  // Capture the first visible block before React replaces its text.
  function switchText(value: Language) {
    if (value === language) return;
    const reader = body.current;
    if (reader && reader.scrollTop > 0) {
      const top = reader.getBoundingClientRect().top;
      const blocks = Array.from(reader.querySelectorAll('.prose-copy > *'));
      const index = blocks.findIndex(block => block.getBoundingClientRect().bottom > top);
      if (index !== -1) {
        const bounds = blocks[index].getBoundingClientRect();
        position.current = { index, fraction: (top - bounds.top) / bounds.height };
      }
    }
    onChange(value);
  }

  useLayoutEffect(() => {
    const reader = body.current;
    const anchor = position.current;
    position.current = null;
    if (!reader || !anchor) return;
    const block = reader.querySelectorAll('.prose-copy > *')[anchor.index];
    if (!block) return;
    const bounds = block.getBoundingClientRect();
    reader.scrollTop += bounds.top - reader.getBoundingClientRect().top + bounds.height * anchor.fraction;
  }, [text]);

  return (
    <ReaderDialog variant="note" title={text.title} titleLang={text.lang}
      subtitle={formatDate(entry.updatedAt)} onClose={onClose}
      actions={entry.english && <LanguageSwitch language={language} onChange={switchText} />}>
      <div ref={body} lang={text.lang} className="note-body overflow-y-auto overscroll-contain" tabIndex={0}>
        <Markdown content={text.content.replace(/^\s*#\s+.+\n/, '')} />
      </div>
    </ReaderDialog>
  );
}

export default function StudyTopicsPage({ config, entries, embedded }: StudyTopicsPageProps) {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('');
  const [active, setActive] = useState<StudyEntry | null>(null);
  const [language, setLanguage] = useState<Language>('zh');
  useEffect(() => {
    try {
      if (localStorage.getItem(languageKey) === 'en') setLanguage('en');
    } catch { /* The reader also works without storage. */ }
  }, []);

  function changeLanguage(value: Language) {
    setLanguage(value);
    setTopic('');
    try { localStorage.setItem(languageKey, value); } catch { /* Session only. */ }
  }

  const bilingual = entries.some(entry => entry.english);
  const topics = Array.from(new Set(entries.map(entry => topicOf(textFor(entry, language))).filter(Boolean))).slice(0, 6);
  const term = query.trim().toLowerCase();
  const filtered = entries.filter(entry => {
    if (topic && topic !== topicOf(textFor(entry, language))) return false;
    return !term || [entry, entry.english].some(text =>
      text && (text.title.toLowerCase().includes(term) || text.content.toLowerCase().includes(term))
    );
  });

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-5 [&>header]:mb-0">
        <PageHeader title={config.title} description={config.description} embedded={embedded} />
        <div className="flex w-full items-center gap-3 sm:gap-5 lg:w-auto">
          <div className="relative min-w-0 flex-1 lg:w-56 lg:flex-none">
            <Search className="absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-500" size={18} aria-hidden />
            <input type="search" className="search-field" value={query} onChange={e => setQuery(e.target.value)}
              aria-label="Search study notes" placeholder="Search notes" />
          </div>
          {bilingual && <LanguageSwitch language={language} onChange={changeLanguage} />}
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
        {filtered.map(entry => {
          const text = textFor(entry, language);
          const thumbnail = text.thumbnail || entry.thumbnail;
          return (
            <li key={entry.slug}>
              <button type="button" onClick={() => setActive(entry)} aria-haspopup="dialog"
                className="group flex w-full items-start gap-3 py-6 text-left sm:gap-6 sm:py-8">
                {thumbnail && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={withBasePath(thumbnail)} alt="" width={100} height={100} loading="lazy"
                    className="aspect-square w-16 shrink-0 rounded-md object-cover sm:w-24" />
                )}
                <span className="grid min-w-0 flex-1 items-baseline gap-1.5 sm:grid-cols-[9rem_1fr] sm:gap-x-5">
                  <time dateTime={entry.updatedAt} className="text-sm text-neutral-500 tabular-nums">{formatDate(entry.updatedAt)}</time>
                  <span lang={text.lang} className="min-w-0">
                    <span className="block text-xl font-semibold text-balance wrap-anywhere text-primary group-hover:text-accent sm:text-2xl">{text.title}</span>
                    {text.excerpt && <span className="mt-1.5 line-clamp-3 leading-relaxed text-balance wrap-anywhere text-neutral-600">{text.excerpt}</span>}
                  </span>
                </span>
                <ArrowRight size={19} className="mt-1 self-center text-neutral-500 group-hover:text-accent" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
      {!filtered.length && (
        <p className="py-6 text-neutral-600">
          {entries.length ? 'No matching notes. Try another topic or keyword.' : 'No notes yet.'}
        </p>
      )}
      {active && (
        <StudyReader entry={active} language={language} onChange={changeLanguage} onClose={() => setActive(null)} />
      )}
    </div>
  );
}
