import type { TextPageConfig } from '@/types/page';
import PageHeader from '@/components/ui/PageHeader';
import Markdown from '@/components/ui/Markdown';

interface TextPageProps {
  config: TextPageConfig;
  content: string;
  embedded?: boolean;
}

export default function TextPage({ config, content, embedded }: TextPageProps) {
  return (
    <article>
      <PageHeader title={config.title} description={config.description} embedded={embedded} />
      <Markdown content={content} />
    </article>
  );
}
