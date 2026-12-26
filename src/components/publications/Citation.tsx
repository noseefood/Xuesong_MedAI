import type { Publication, Author } from '@/types/publication';
import { cn } from '@/lib/utils';

export function PaperTitle({ paper }: { paper: Publication }) {
  const url = paper.doi ? `https://doi.org/${paper.doi}` : paper.url || paper.pdfUrl;
  return url ? (
    <a className="paper-link" href={url} target="_blank" rel="noopener noreferrer">
      {paper.title}
    </a>
  ) : paper.title;
}

export function Authors({ authors }: { authors: Author[] }) {
  return authors.map((author, index) => (
    <span key={index}>
      {index > 0 && ', '}
      <span className={cn('inline-block max-w-full', author.isCoAuthor && 'underline underline-offset-4')}>
        {author.isHighlighted ? <strong className="font-semibold text-primary">{author.name}</strong> : author.name}
        {author.isCorresponding && <sup title="Corresponding author">†</sup>}
      </span>
    </span>
  ));
}
