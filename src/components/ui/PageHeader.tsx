interface PageHeaderProps {
  title: string;
  description?: string;
  embedded?: boolean;
}

export default function PageHeader({ title, description, embedded }: PageHeaderProps) {
  const Heading = embedded ? 'h2' : 'h1';
  return (
    <header className="mb-7 sm:mb-9">
      <Heading className={embedded ? 'section-title' : 'page-title'}>{title}</Heading>
      {description && <p className="mt-2 text-pretty text-lg leading-relaxed text-neutral-600">{description}</p>}
    </header>
  );
}
