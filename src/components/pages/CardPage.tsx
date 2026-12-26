import type { CardPageConfig } from '@/types/page';
import PageHeader from '@/components/ui/PageHeader';

export default function CardPage({ config, embedded }: { config: CardPageConfig; embedded?: boolean }) {
  return (
    <div>
      <PageHeader title={config.title} description={config.description} embedded={embedded} />
      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
        {config.items.map((item, index) => (
          <li key={index} className="flex items-baseline gap-5 py-5 sm:gap-8 sm:py-6 lg:gap-12">
            {item.date && <span className="shrink-0 text-base font-medium text-accent tabular-nums">{item.date}</span>}
            <div className="grid min-w-0 grow items-baseline gap-x-6 gap-y-1 sm:grid-cols-[7rem_1fr] lg:grid-cols-[9rem_1fr]">
              <h2 className="font-serif text-[1.35rem] font-medium text-primary sm:text-2xl">{item.title}</h2>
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
              {item.content && <p className="leading-relaxed sm:col-span-2">{item.content}</p>}
              {item.tags && <p className="text-sm text-neutral-500 sm:col-span-2">{item.tags.join(' · ')}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
