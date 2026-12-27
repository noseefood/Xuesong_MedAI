'use client';

import { useEffect, useId, useRef } from 'react';
import { withBasePath } from '@/lib/utils';

const duration = 2400;
// The inked sides meet at (175.5, 304) on the 640 × 585 illustration.
const halfAngle = 38.2;

export default function UltrasoundScan() {
  const id = 'scan-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const plate = useRef<HTMLImageElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const field = useRef<SVGGElement>(null);
  const beam = useRef<SVGGElement>(null);
  const echo = useRef<SVGPathElement>(null);

  useEffect(() => {
    const image = plate.current!;
    const button = control.current!;
    const sector = field.current!;
    const ray = beam.current!;
    const aperture = echo.current!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = !('IntersectionObserver' in window);
    let firstPass = true;
    let frame: number | null = null;

    function stop() {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      button.removeAttribute('data-playing');
    }

    function play() {
      if (frame !== null || !image.naturalWidth || !image.complete || document.hidden) return;
      firstPass = false;
      const start = performance.now();

      function draw(now: number) {
        const t = Math.max(0, (now - start) / duration);
        if (t >= 1) return stop();
        // Keep the wash and echo aperture on the same ray, including at the edges.
        const angle = halfAngle * (1 - 2 * t);
        const rotation = `rotate(${angle} 175.5 304)`;
        ray.setAttribute('transform', rotation);
        aperture.setAttribute('transform', rotation);
        sector.setAttribute('opacity', String(Math.min(1, t * 20, (1 - t) * 20)));
        frame = requestAnimationFrame(draw);
      }
      button.setAttribute('data-playing', '');
      draw(start);
    }

    function autoplay() {
      if (firstPass && visible && !motion.matches) play();
    }

    function hover(event: PointerEvent) {
      if (event.pointerType === 'mouse' && !motion.matches) play();
    }

    function visibilityChanged() {
      if (document.hidden) stop();
      else autoplay();
    }

    // Wait for both the plate and the viewport. A cached image may already be loaded.
    const observer = visible ? null : new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .75;
      autoplay();
    }, { threshold: .75 });
    observer?.observe(image);
    image.addEventListener('load', autoplay);
    document.addEventListener('visibilitychange', visibilityChanged);
    motion.addEventListener('change', stop);
    button.addEventListener('pointerenter', hover);
    button.addEventListener('click', play);
    autoplay();
    return () => {
      stop();
      observer?.disconnect();
      image.removeEventListener('load', autoplay);
      document.removeEventListener('visibilitychange', visibilityChanged);
      motion.removeEventListener('change', stop);
      button.removeEventListener('pointerenter', hover);
      button.removeEventListener('click', play);
    };
  }, []);

  return (
    <figure className="robot-sketch">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={plate} width={640} height={585} decoding="async"
        src={withBasePath('icons/robotic-ultrasound.webp')}
        alt="A Franka Research 3 arm with an ultrasound probe mounted to its wrist." />
      <button ref={control} className="ultrasound-scan" type="button" aria-label="Play ultrasound scan">
        {/* Leave the illustration's 10% left and 5% right margins outside the button. */}
        <svg viewBox="64 0 544 585" fill="none" aria-hidden>
          <defs>
            <clipPath id={id + '-sector'}>
              <path d="M161.5 322H189.5L276 433Q175.5 491 75 433Z" />
            </clipPath>
            <clipPath id={id + '-echo'}>
              <path ref={echo} d="M175.5 304L162 475H189Z" />
            </clipPath>
            <linearGradient id={id + '-wash'}>
              <stop stopColor="currentColor" stopOpacity="0" />
              <stop offset=".5" stopColor="currentColor" stopOpacity=".24" />
              <stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g ref={field} className="scan-field" clipPath={`url(#${id}-sector)`}>
            <g ref={beam}>
              <path d="M175.5 304L144 475H207Z" fill={`url(#${id}-wash)`} />
              <path d="M175.5 304V475" stroke="currentColor" strokeWidth="2.5" opacity=".8" />
            </g>
            <g clipPath={`url(#${id}-echo)`} stroke="currentColor" strokeWidth="4" strokeLinecap="round">
              <path d="M152 366C162 366 169 379 183 370Q193 363 201 367
                       M135 382C161 370 176 406 199 387Q214 376 225 382
                       M108 411C132 409 140 425 159 427Q171 427 181 421
                       M150 419C162 413 167 399 188 406S210 405 222 399Q230 394 239 397
                       M92 424C127 412 137 456 176 432
                       M143 445Q174 453 196 438C211 426 222 437 243 427Q254 422 262 426" />
            </g>
          </g>
          <g className="scan-play" stroke="currentColor" strokeWidth="3" opacity=".8">
            <circle cx="175.5" cy="514" r="22" />
            <path d="M170 505L185 514L170 523Z" fill="currentColor" />
          </g>
        </svg>
      </button>
    </figure>
  );
}
