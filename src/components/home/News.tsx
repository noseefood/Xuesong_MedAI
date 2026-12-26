export interface NewsItem {
  date: string;
  content: string;
}

export default function News({ items, title = 'News' }: { items: NewsItem[]; title?: string }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className="section-title">{title}</h2>
      <ul className="space-y-3">
        {items.map(({ date, content }) => (
          <li key={date + content} className="flex items-baseline gap-4 text-base leading-relaxed sm:gap-6">
            <time dateTime={date} className="min-w-16 text-sm whitespace-nowrap text-neutral-500 tabular-nums">
              {/^\d{4}-\d{2}$/.test(date)
                ? new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', timeZone: 'UTC' })
                : date}
            </time>
            <p className="text-pretty">{content}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
