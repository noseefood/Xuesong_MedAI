'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import type { SiteConfig } from '@/lib/config';

interface NavigationProps {
  items: SiteConfig['navigation'];
  siteTitle: string;
  enableOnePageMode?: boolean;
}

export default function Navigation({ items, siteTitle, enableOnePageMode }: NavigationProps) {
  const pathname = usePathname();
  const [activeHash, setActiveHash] = useState('');
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  useEffect(() => {
    if (!enableOnePageMode) return;
    const updateHash = () => setActiveHash(window.location.hash);
    updateHash();
    window.addEventListener('hashchange', updateHash);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          setActiveHash(id === 'about' ? '' : `#${id}`);
        }
      }
    }, { rootMargin: '-20% 0px -60% 0px' });
    items.forEach(item => {
      const section = document.getElementById(item.target);
      if (section) observer.observe(section);
    });
    return () => {
      window.removeEventListener('hashchange', updateHash);
      observer.disconnect();
    };
  }, [enableOnePageMode, items]);

  return (
    <header
      ref={header}
      className="sticky top-0 z-40 border-b border-neutral-200 bg-background"
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={e => {
        if (open && e.key === 'Escape') {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <div className="site-width flex h-16 items-center gap-2 md:h-[4.75rem]">
        <Link href="/" prefetch={false} onClick={() => setOpen(false)} className="wordmark mr-auto">
          <svg width="33" height="33" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 3.5a11 11 0 0 0 12 0M12 8a14 14 0 0 0 12 0l10 17a26 26 0 0 1-32 0Z" />
            <path d="M9.8 15c5.8 4 10.6-2 17-.6M7.4 19.5c8.8 4.7 12.1-3.8 22.2-.2M5 23.8c10.2 6.7 16-4.1 26.4-.2" strokeWidth="1.35" />
          </svg>
          <span>{siteTitle}</span>
        </Link>
        <div className="order-2 flex items-center md:ml-6 md:border-l md:border-neutral-200 md:pl-5">
          <ThemeToggle />
          <button type="button" ref={menuButton} className="icon-link md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}
            aria-controls="primary-nav" onClick={() => setOpen(!open)}>
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
        <nav className="primary-nav" aria-label="Main" id="primary-nav" data-open={open}>
          {items.map(item => {
            const anchored = enableOnePageMode && item.type !== 'link';
            const hash = item.href === '/' ? '' : `#${item.target}`;
            const active = anchored ? activeHash === hash : pathname === item.href || pathname === item.href + '/';
            return (
              <Link key={item.target} href={anchored ? '/' + hash : item.href} prefetch={false}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setOpen(false);
                  if (anchored) setActiveHash(hash);
                }}>
                {item.title}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
