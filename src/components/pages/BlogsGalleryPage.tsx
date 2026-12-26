'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { GalleryPageConfig } from '@/types/page';
import type { BlogGalleryEntry, BlogGalleryImage } from '@/lib/blogGallery';
import { cn, withBasePath } from '@/lib/utils';
import { formatGalleryDate } from '@/lib/formatDate';
import PageHeader from '@/components/ui/PageHeader';
import ReaderDialog from '@/components/ui/ReaderDialog';

interface BlogsGalleryPageProps {
  config: GalleryPageConfig;
  entries: BlogGalleryEntry[];
  embedded?: boolean;
}

// Reserve the grid space, but request another month's thumbnails only as it approaches.
function PhotoGroup({ entry, first, onOpen }: {
  entry: BlogGalleryEntry;
  first: boolean;
  onOpen: (index: number) => void;
}) {
  const section = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(first);
  useEffect(() => {
    if (visible) return;
    if (!window.IntersectionObserver) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([item]) => {
      if (item.isIntersecting) setVisible(true);
    }, { rootMargin: '320px' });
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <section ref={section}>
      <div className="mb-4 flex items-center gap-4">
        <h2 className="font-serif text-2xl font-medium text-primary">{formatGalleryDate(entry.label)}</h2>
        <span className="h-px flex-1 bg-neutral-200" aria-hidden />
        <span className="text-sm text-neutral-500 tabular-nums">
          {entry.images.length} {entry.images.length === 1 ? 'photo' : 'photos'}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5 sm:gap-3">
        {entry.images.map((image, i) => {
          const feature = i === 0 && entry.images.length > 3;
          const source = withBasePath(feature ? image.thumbSrc || image.src : image.smallSrc || image.thumbSrc || image.src);
          return (
            <a key={image.src} href={withBasePath(image.src)}
              onClick={e => {
                if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
                e.preventDefault();
                onOpen(i);
              }}
              className={cn(
                'gallery-tile group relative aspect-square overflow-hidden rounded-md bg-neutral-100',
                feature && 'col-span-2 row-span-2'
              )}
              aria-label={`Open ${image.caption}, photo ${i + 1}`}
            >
              {visible && (
                // The static sources are sized at build time.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={source} alt="" width={360} height={360} decoding="async"
                  loading={first && i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={first && i === 0 ? 'high' : 'auto'}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.025]" />
              )}
              {!visible && <noscript>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={source} alt="" className="absolute inset-0 h-full w-full object-cover" />
              </noscript>}
              <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/75 to-transparent px-3 pt-7 pb-2 text-sm text-white sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100">
                {image.caption}
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}

function ViewerPhoto({ image }: { image: BlogGalleryImage }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {!loaded && image.thumbSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={withBasePath(image.thumbSrc)} alt="" className="absolute inset-0 h-full w-full object-contain" />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={withBasePath(image.src)} alt={image.caption} onLoad={() => setLoaded(true)}
        className="absolute inset-0 h-full w-full object-contain" decoding="async" draggable={false} />
    </>
  );
}

export default function BlogsGalleryPage({ config, entries, embedded }: BlogsGalleryPageProps) {
  const [active, setActive] = useState<{ group: number; index: number } | null>(null);
  const swipe = useRef<number | null>(null);
  const group = active && entries[active.group];

  function move(delta: number) {
    setActive(current => {
      if (!current) return null;
      const index = current.index + delta;
      if (index >= 0 && index < entries[current.group].images.length) return { ...current, index };
      const group = (current.group + delta + entries.length) % entries.length;
      return { group, index: delta > 0 ? 0 : entries[group].images.length - 1 };
    });
  }

  function endSwipe(e: PointerEvent<HTMLDivElement>) {
    if (swipe.current === null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
  }

  return (
    <div onKeyDown={e => {
      if (!active) return;
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'ArrowRight') move(1);
    }}>
      <PageHeader title={config.title} description={config.description} embedded={embedded} />
      <div className="space-y-10">
        {!entries.length && <p>No photos yet.</p>}
        {entries.map((entry, group) => (
          <PhotoGroup key={entry.key} entry={entry} first={group === 0}
            onOpen={index => setActive({ group, index })} />
        ))}
      </div>
      {active && group && (
        <ReaderDialog title={group.images[active.index].caption}
          subtitle={`${formatGalleryDate(group.label)} · ${active.index + 1} / ${group.images.length}`}
          onClose={() => setActive(null)}>
          <div className="relative h-[70dvh] touch-pan-y bg-black select-none"
            onPointerDown={e => { swipe.current = e.clientX; }} onPointerUp={endSwipe}
            onPointerCancel={() => { swipe.current = null; }}>
            <ViewerPhoto image={group.images[active.index]} key={group.images[active.index].src} />
            {(entries.length > 1 || group.images.length > 1) && ([-1, 1] as const).map(delta => (
              <button key={delta} type="button" onClick={() => move(delta)}
                aria-label={delta < 0 ? 'Previous' : 'Next'}
                className={cn('absolute top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2.5 text-white hover:bg-black/80',
                  delta < 0 ? 'left-3' : 'right-3')}>
                {delta < 0 ? <ChevronLeft /> : <ChevronRight />}
              </button>
            ))}
          </div>
        </ReaderDialog>
      )}
    </div>
  );
}
