import type { CardPageConfig } from '@/types/page';
import PageHeader from '@/components/ui/PageHeader';
import Markdown from '@/components/ui/Markdown';

export default function CardPage({ config, embedded }: { config: CardPageConfig; embedded?: boolean }) {
  return (
    <div>
      <PageHeader title={config.title} description={config.description} embedded={embedded} />
      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
        {config.items.map((item, index) => (
          <li key={index} className="grid items-baseline gap-3 py-6 sm:grid-cols-[9rem_1fr] sm:gap-8 sm:py-8 lg:grid-cols-[11rem_1fr]">
            <div className="flex items-baseline justify-between gap-3 sm:block">
              <h2 className="font-serif text-2xl font-medium text-primary sm:text-[1.65rem]">{item.title}</h2>
              {item.date && <span className="block text-[.95rem] whitespace-nowrap text-neutral-500 tabular-nums sm:mt-1">{item.date}</span>}
            </div>
            <div className="min-w-0 space-y-2 text-pretty [&_em]:inline-block">
              {item.subtitle && (
                <p className="text-[1.05rem] leading-relaxed text-balance text-neutral-600 sm:text-lg">
                  {Array.isArray(item.subtitle) ? item.subtitle.map((name, i, names) => (
                    <span key={name}>
                      {i > 0 && ' '}
                      <span className="inline-block max-w-full">{name}{i < names.length - 1 && ','}</span>
                    </span>
                  )) : item.subtitle}
                </p>
              )}
              {item.content && <Markdown content={item.content} />}
              {item.tags && <p className="text-sm text-neutral-500">{item.tags.join(' · ')}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
