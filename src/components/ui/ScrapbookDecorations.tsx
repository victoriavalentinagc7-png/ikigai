'use client';

import React from 'react';

/**
 * Destello K-pop (4-point sparkle) en SVG.
 */
export function SparkleIcon({
  className = 'w-5 h-5',
  color = '#FF4D8D',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 1.5L14.3 9.7L22.5 12L14.3 14.3L12 22.5L9.7 14.3L1.5 12L9.7 9.7L12 1.5Z"
        fill={color}
      />
    </svg>
  );
}

/**
 * Ganchito / Clip decorativo estilo K-pop scrapbook & photocard.
 */
export function PaperClipDeco({
  className = 'w-7 h-10',
  color = '#3A86FF',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M11 14V34C11 37.866 14.134 41 18 41C21.866 41 25 37.866 25 34V11C25 5.477 20.523 1 15 1C9.477 1 5 5.477 5 11V31"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M11 14V34C11 37.866 14.134 41 18 41C21.866 41 25 37.866 25 34V11C25 5.477 20.523 1 15 1C9.477 1 5 5.477 5 11V31"
        stroke="#1B263B"
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Horquilla / Ganchito de cabello estilo Y2K K-pop.
 */
export function HairPinClip({
  className = 'w-10 h-4',
  color = '#F48FB1',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 18"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="3"
        width="44"
        height="12"
        rx="6"
        fill={color}
        stroke="#1B263B"
        strokeWidth="2"
      />
      <circle cx="12" cy="9" r="2.2" fill="#FFFFFF" />
      <circle cx="20" cy="9" r="2.2" fill="#FFFFFF" />
      <path
        d="M34 5.5L35.2 7.8L37.5 9L35.2 10.2L34 12.5L32.8 10.2L30.5 9L32.8 7.8L34 5.5Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

/**
 * Cluster de puntos (dots) decorativos para esquinas de tarjetas.
 */
export function DotsCluster({
  className = 'w-12 h-8',
  color = '#A9BCD0',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {[6, 18, 30, 42].map((cx) =>
        [6, 14, 22].map((cy) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="2"
            fill={color}
          />
        ))
      )}
    </svg>
  );
}

/**
 * Washi tape decorativa para efecto photocard / scrapbook.
 */
export function WashiTape({
  className = '',
  color = 'bg-pinky/70',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none block h-4 w-14 -rotate-3 border border-navy/25 shadow-sm backdrop-blur-xs ${color} ${className}`}
      style={{
        clipPath: 'polygon(4% 0%, 96% 0%, 100% 50%, 96% 100%, 4% 100%, 0% 50%)',
      }}
    />
  );
}
