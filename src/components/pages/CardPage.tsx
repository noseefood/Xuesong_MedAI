import type { CardPageConfig } from '@/types/page';
import PageHeader from '@/components/ui/PageHeader';

export default function CardPage({ config, embedded }: { config: CardPageConfig; embedded?: boolean }) {
  return (
    <div>
      <PageHeader title={config.title} description={config.description} embedded={embedded} />
      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
        {config.items.map((item, index) => (
          <li key={index} className="flex items-baseline gap-6 py-6 sm:gap-12">
            {item.date && <span className="text-base text-accent tabular-nums">{item.date}</span>}
            <div className="grid grow items-baseline gap-1.5 sm:grid-cols-[10rem_1fr]">
              <h2 className="font-serif text-2xl font-medium text-primary">{item.title}</h2>
              {item.subtitle && <p className="text-lg text-neutral-600">{item.subtitle}</p>}
              {item.content && <p className="leading-relaxed sm:col-span-2">{item.content}</p>}
              {item.tags && <p className="text-sm text-neutral-500 sm:col-span-2">{item.tags.join(' · ')}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
