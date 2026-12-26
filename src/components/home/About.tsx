import Markdown from '@/components/ui/Markdown';

export default function About({ content, title = 'About' }: { content: string; title?: string }) {
  return (
    <section>
      <h2 className="section-title">{title}</h2>
      <Markdown content={content} />
    </section>
  );
}
