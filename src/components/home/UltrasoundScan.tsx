'use client';

import { useId } from 'react';

export default function UltrasoundScan() {
  const id = useId();

  function replay(button: HTMLButtonElement) {
    const animations = button.getAnimations({ subtree: true });
    if (animations.some(animation => animation.playState === 'running')) return;
    for (const animation of animations) {
      // Only the first pass waits for the illustration to appear.
      animation.currentTime = animation.effect?.getTiming().delay ?? 0;
      animation.play();
    }
  }

  return (
    <button className="ultrasound-scan" type="button" aria-label="Replay ultrasound scan"
      onPointerEnter={e => { if (e.pointerType === 'mouse') replay(e.currentTarget); }}
      onClick={e => replay(e.currentTarget)}>
      {/* Coordinates on the 640 × 585 plate, excluding its 10% left and 5% right margins. */}
      <svg viewBox="64 0 544 585" fill="none" aria-hidden>
        <defs>
          <clipPath id={id + '-sector'}>
            <path d="M160 322H191L275 432Q175 491 73 434Z" />
          </clipPath>
          <clipPath id={id + '-echo'}>
            <path className="scan-sweep" d="M176 300V473L151 471Z" />
          </clipPath>
          <linearGradient id={id + '-wash'} gradientUnits="userSpaceOnUse" x1="120" x2="176">
            <stop stopColor="currentColor" stopOpacity="0" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".24" />
          </linearGradient>
        </defs>
        <g clipPath={`url(#${id}-sector)`}>
          <g className="scan-sweep">
            <path d="M176 300V475L113 464Z" fill={`url(#${id}-wash)`} />
            <path d="M176 300V475" stroke="currentColor" strokeWidth="2.5" opacity=".8" />
          </g>
          {/* Only the intersections of the beam and the existing ink lines catch the light. */}
          <g clipPath={`url(#${id}-echo)`} stroke="currentColor" strokeWidth="4" strokeLinecap="round">
            <path d="M152 366C164 366 169 380 184 370Q193 364 201 367
                     M126 389C153 361 169 414 205 385Q214 378 225 382
                     M106 412C129 406 139 431 161 412S195 419 219 402Q227 395 239 397
                     M91 425C123 409 138 451 176 433
                     M143 445Q174 453 196 438C211 426 222 437 243 427Q254 422 262 426" />
          </g>
        </g>
      </svg>
    </button>
  );
}
