'use client';

import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { SparkleIcon } from '@/components/ui/ScrapbookDecorations';

export type IkiVariant = 1 | 2 | 3 | 4 | 5;

interface IkiMascotProps {
  variant?: IkiVariant;
  versionName?: string;
  memberName?: string;
  accentColor?: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  showPlaceholderBadge?: boolean;
  className?: string;
}

const IKI_VARIANT_THEMES: Record<
  IkiVariant,
  {
    badge: string;
    hairColor: string;
    outfitColor: string;
    cheekColor: string;
    accessory: 'star-clip' | 'headset' | 'beret' | 'visor' | 'ribbon';
    aura: string;
  }
> = {
  1: {
    badge: 'Iki Starlight',
    hairColor: '#1B263B',
    outfitColor: '#FF4D8D',
    cheekColor: '#F48FB1',
    accessory: 'star-clip',
    aura: 'from-vibrant-pink/25 via-pinky/20 to-electric-blue/20',
  },
  2: {
    badge: 'Iki Velvet',
    hairColor: '#415A77',
    outfitColor: '#3A86FF',
    cheekColor: '#F48FB1',
    accessory: 'headset',
    aura: 'from-electric-blue/25 via-washed-blue/25 to-pinky/20',
  },
  3: {
    badge: 'Iki Peach',
    hairColor: '#778DA9',
    outfitColor: '#FF8A5B',
    cheekColor: '#FF8A5B',
    accessory: 'beret',
    aura: 'from-warm-orange/25 via-pinky/20 to-white',
  },
  4: {
    badge: 'Iki Cyber',
    hairColor: '#1B263B',
    outfitColor: '#F48FB1',
    cheekColor: '#FF4D8D',
    accessory: 'visor',
    aura: 'from-pinky/30 via-electric-blue/20 to-navy/10',
  },
  5: {
    badge: 'Iki Bubble',
    hairColor: '#415A77',
    outfitColor: '#415A77',
    cheekColor: '#F48FB1',
    accessory: 'ribbon',
    aura: 'from-washed-blue/35 via-pinky/20 to-warm-orange/20',
  },
};

const SIZE_MAP = {
  sm: 'w-20 h-20',
  md: 'w-28 h-28',
  lg: 'w-36 h-36',
};

/**
 * Componente modular de la mascota "IKI" con 5 versiones distintas (una por cada integrante).
 * Si `avatarUrl` está definido en Supabase, renderiza la ilustración oficial;
 * de lo contrario muestra el placeholder SVG estilizado listo para reemplazar.
 */
export function IkiMascot({
  variant = 1,
  versionName,
  memberName,
  accentColor,
  avatarUrl,
  size = 'md',
  showPlaceholderBadge = true,
  className = '',
}: IkiMascotProps) {
  const [imgError, setImgError] = useState(false);
  const theme = IKI_VARIANT_THEMES[variant] ?? IKI_VARIANT_THEMES[1];
  const label = versionName || theme.badge;
  const activeColor = accentColor || theme.outfitColor;
  const hasOfficialImage = Boolean(avatarUrl && avatarUrl.trim().length > 0 && !imgError);

  return (
    <div className={`relative inline-flex flex-col items-center ${className}`}>
      <div
        className={`relative flex items-center justify-center rounded-3xl border-2 border-navy bg-gradient-to-br ${theme.aura} p-2 shadow-sticker ${SIZE_MAP[size]}`}
      >
        <SparkleIcon
          className="animate-sparkle absolute -right-2 -top-2 h-5 w-5"
          color={activeColor}
        />
        <SparkleIcon
          className="absolute -bottom-1.5 -left-1.5 h-3.5 w-3.5"
          color="#3A86FF"
        />

        {hasOfficialImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl as string}
            alt={`Mascota Iki - ${label}`}
            onError={() => setImgError(true)}
            className="h-full w-full rounded-2xl object-cover"
          />
        ) : (
          <svg
            viewBox="0 0 120 120"
            className="h-full w-full"
            role="img"
            aria-label={`Mascota Iki versión ${label}`}
          >
            {/* Aura ring */}
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="#FFFFFF"
              stroke="#1B263B"
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />

            {/* Ears / Bunny-cat K-pop mascot silhouette */}
            <path
              d="M32 45C24 24 34 15 44 26L49 38"
              fill={theme.hairColor}
              stroke="#1B263B"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M88 45C96 24 86 15 76 26L71 38"
              fill={theme.hairColor}
              stroke="#1B263B"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path d="M35 39C32 29 36 25 42 30" fill="#F48FB1" />
            <path d="M85 39C88 29 84 25 78 30" fill="#F48FB1" />

            {/* Body / Outfit */}
            <path
              d="M38 98C39 81 48 75 60 75C72 75 81 81 82 98H38Z"
              fill={activeColor}
              stroke="#1B263B"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M52 76L60 85L68 76"
              fill="#FFFFFF"
              stroke="#1B263B"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Head */}
            <ellipse
              cx="60"
              cy="56"
              rx="25"
              ry="22"
              fill="#FFFFFF"
              stroke="#1B263B"
              strokeWidth="2.5"
            />

            {/* Bangs */}
            <path
              d="M36 51C39 38 49 34 60 34C71 34 81 38 84 51C78 46 72 45 66 49C62 44 58 44 54 49C48 45 42 46 36 51Z"
              fill={theme.hairColor}
              stroke="#1B263B"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />

            {/* Eyes */}
            <circle cx="50" cy="57" r="3.4" fill="#1B263B" />
            <circle cx="70" cy="57" r="3.4" fill="#1B263B" />
            <circle cx="51" cy="55.8" r="1.1" fill="#FFFFFF" />
            <circle cx="71" cy="55.8" r="1.1" fill="#FFFFFF" />

            {/* Cheeks */}
            <ellipse cx="43" cy="63" rx="4" ry="2.3" fill={theme.cheekColor} fillOpacity="0.65" />
            <ellipse cx="77" cy="63" rx="4" ry="2.3" fill={theme.cheekColor} fillOpacity="0.65" />

            {/* Smile */}
            <path
              d="M55 64C57 67 63 67 65 64"
              stroke="#1B263B"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Variant-specific K-pop accessory */}
            {theme.accessory === 'star-clip' && (
              <path
                d="M78 36L80 41L85 43L80 45L78 50L76 45L71 43L76 41L78 36Z"
                fill="#FF8A5B"
                stroke="#1B263B"
                strokeWidth="1.5"
              />
            )}
            {theme.accessory === 'headset' && (
              <g>
                <path
                  d="M33 57C33 40 45 30 60 30C75 30 87 40 87 57"
                  stroke="#3A86FF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <rect x="29" y="51" width="7" height="13" rx="3.5" fill="#1B263B" />
                <rect x="84" y="51" width="7" height="13" rx="3.5" fill="#1B263B" />
              </g>
            )}
            {theme.accessory === 'beret' && (
              <g>
                <ellipse
                  cx="63"
                  cy="34"
                  rx="18"
                  ry="7"
                  transform="rotate(-8 63 34)"
                  fill="#FF8A5B"
                  stroke="#1B263B"
                  strokeWidth="2"
                />
                <circle cx="64" cy="27" r="2.2" fill="#1B263B" />
              </g>
            )}
            {theme.accessory === 'visor' && (
              <rect
                x="41"
                y="51"
                width="38"
                height="11"
                rx="5"
                fill="#3A86FF"
                fillOpacity="0.45"
                stroke="#1B263B"
                strokeWidth="2"
              />
            )}
            {theme.accessory === 'ribbon' && (
              <g>
                <path
                  d="M42 35L50 39L42 43V35Z"
                  fill="#FF4D8D"
                  stroke="#1B263B"
                  strokeWidth="1.6"
                />
                <path
                  d="M58 35L50 39L58 43V35Z"
                  fill="#FF4D8D"
                  stroke="#1B263B"
                  strokeWidth="1.6"
                />
                <circle cx="50" cy="39" r="2.5" fill="#FFFFFF" stroke="#1B263B" strokeWidth="1.4" />
              </g>
            )}

            {/* Mini Lightstick */}
            <line x1="90" y1="74" x2="90" y2="96" stroke="#1B263B" strokeWidth="3" strokeLinecap="round" />
            <circle cx="90" cy="70" r="6" fill={activeColor} stroke="#1B263B" strokeWidth="2" />
            <circle cx="90" cy="70" r="2.2" fill="#FFFFFF" />
          </svg>
        )}
      </div>

      {showPlaceholderBadge && (
        <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-navy bg-white px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-navy shadow-xs">
          <Sparkles className="h-3 w-3 text-vibrant-pink" />
          <span>{label}</span>
          {memberName ? <span className="text-dull-gray">• {memberName}</span> : null}
        </span>
      )}
    </div>
  );
}
