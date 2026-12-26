import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { withBasePath } from '@/lib/utils';

export default function Markdown({ content }: { content: string }) {
  return (
    <div className="prose-copy">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
        a: ({ href, children }) => (
          <a href={href} className="text-link" target={href?.startsWith('http') ? '_blank' : undefined}
            rel="noopener noreferrer">{children}</a>
        ),
        table: ({ children }) => <div className="overflow-x-auto"><table>{children}</table></div>,
        img: ({ src, alt }) => typeof src === 'string' && src ? (
          // Markdown images have varying intrinsic dimensions.
          // eslint-disable-next-line @next/next/no-img-element
          <img loading="lazy" decoding="async" src={withBasePath(src)} alt={alt ?? ''} />
        ) : null,
      }}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
