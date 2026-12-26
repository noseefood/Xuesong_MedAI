'use client';

import { ArrowUp } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-width flex items-center justify-between gap-3 border-t border-neutral-200 py-4 text-sm text-neutral-500">
      <a className="visitor-map" href="https://mapmyvisitors.com/web/1c1gv" target="_blank" rel="noopener noreferrer">
        <span>Visitor map ↗</span>
        {/* This live map comes from the visitor counter, outside the static export. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={image => {
            // An offline or blocked map can fail before hydration attaches onError.
            if (image?.complete && !image.naturalWidth) image.hidden = true;
          }}
          src="https://mapmyvisitors.com/map.png?cl=ffffff&w=300&t=n&d=spoPd5-cyxNR5RAQ7OyMY_SvoDWSA8epaipXvu3ozig&co=2d78ad&ct=ffffff"
          alt="" width={128} height={64} loading="lazy" decoding="async" fetchPriority="low"
          onError={e => { e.currentTarget.hidden = true; }}
        />
      </a>
      <a href="#main" aria-label="Back to top" className="icon-link border border-neutral-200">
        <ArrowUp size={18} aria-hidden />
      </a>
    </footer>
  );
}
