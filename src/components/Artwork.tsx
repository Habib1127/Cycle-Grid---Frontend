'use client';

/**
 * Category Illustrations & Brand Mark
 * -----------------------------------
 * Renders custom SVG artwork for waste categories (with uploaded photo override)
 * and the CycleGrid brand emblem used across navigation and cards.
 */

import React from 'react';
import type { CategoryArtworkKey } from '../types';

export function CycleGridMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="28" height="28" rx="6" fill="#165a3e" />
      <path
        d="M11 12.5C12.2 10.1 14.7 8.5 17.5 8.5C21.4 8.5 24.5 11.6 24.5 15.5M21 19.5C19.8 21.9 17.3 23.5 14.5 23.5C10.6 23.5 7.5 20.4 7.5 16.5"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path d="M22.2 11.5L24.5 15.5L20.5 14.2" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.8 20.5L7.5 16.5L11.5 17.8" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="2.2" fill="#FFFFFF" />
    </svg>
  );
}

export function XLogo({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function HeroFacilityIllustration() {
  return (
    <svg
      viewBox="0 0 640 480"
      fill="none"
      className="w-full h-full object-cover"
      role="img"
      aria-label="Structured illustration of urban waste sorting bins, route dispatch grid, and clean recycling loop"
    >
      <rect width="640" height="480" fill="#EBF1EC" />
      {/* Subtle architectural grid */}
      <path d="M0 96H640M0 192H640M0 288H640M0 384H640" stroke="#D5DFD7" strokeWidth="1" />
      <path d="M128 0V480M256 0V480M384 0V480M512 0V480" stroke="#D5DFD7" strokeWidth="1" />

      {/* Circular flow track */}
      <circle cx="320" cy="240" r="158" stroke="#165A3E" strokeWidth="1.5" strokeDasharray="6 8" opacity="0.4" />
      <circle cx="320" cy="240" r="108" fill="#FFFFFF" stroke="#CFD9D1" strokeWidth="1.5" />

      {/* Three sorted stream bins */}
      {/* Left bin - Paper */}
      <g transform="translate(88, 224)">
        <rect x="0" y="28" width="96" height="122" rx="10" fill="#FFFFFF" stroke="#165A3E" strokeWidth="2" />
        <rect x="-6" y="14" width="108" height="20" rx="6" fill="#165A3E" />
        <rect x="20" y="64" width="56" height="10" rx="3" fill="#D5E4DC" />
        <rect x="20" y="84" width="42" height="6" rx="3" fill="#E3ECE7" />
        <rect x="20" y="98" width="50" height="6" rx="3" fill="#E3ECE7" />
        <text x="48" y="132" textAnchor="middle" fill="#132119" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600">
          Paper
        </text>
      </g>

      {/* Center elevated bin - Plastic */}
      <g transform="translate(264, 152)">
        <rect x="0" y="28" width="112" height="148" rx="12" fill="#165A3E" />
        <rect x="-6" y="12" width="124" height="22" rx="7" fill="#0F4630" />
        <path
          d="M44 82C47 75 51 71 56 71C61 71 65 75 68 82M68 104C65 111 61 115 56 115C51 115 47 111 44 104"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M64 78L69 83L63 85M48 108L43 103L49 101" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="56" y="150" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="DM Sans, sans-serif" fontWeight="600">
          Recyclables
        </text>
      </g>

      {/* Right bin - Organics / Glass */}
      <g transform="translate(456, 224)">
        <rect x="0" y="28" width="96" height="122" rx="10" fill="#FFFFFF" stroke="#165A3E" strokeWidth="2" />
        <rect x="-6" y="14" width="108" height="20" rx="6" fill="#2E6F52" />
        <path d="M48 64C34 72 34 92 48 102C62 92 62 72 48 64Z" fill="#DCEAE2" stroke="#165A3E" strokeWidth="1.8" />
        <path d="M48 66V102" stroke="#165A3E" strokeWidth="1.5" />
        <text x="48" y="132" textAnchor="middle" fill="#132119" fontSize="11" fontFamily="DM Sans, sans-serif" fontWeight="600">
          Organic
        </text>
      </g>

      {/* Bottom verified route line */}
      <rect x="132" y="408" width="376" height="40" rx="8" fill="#FFFFFF" stroke="#CFD9D1" strokeWidth="1.5" />
      <text x="156" y="432" fill="#34443B" fontSize="13" fontFamily="DM Sans, sans-serif" fontWeight="600">
        Pickup
      </text>
      <path d="M214 428H252" stroke="#165A3E" strokeWidth="1.8" />
      <text x="266" y="432" fill="#34443B" fontSize="13" fontFamily="DM Sans, sans-serif" fontWeight="600">
        Sorting
      </text>
      <path d="M332 428H370" stroke="#165A3E" strokeWidth="1.8" />
      <text x="384" y="432" fill="#145A3C" fontSize="13" fontFamily="DM Sans, sans-serif" fontWeight="600">
        Recovery
      </text>

      {/* Top clean route card */}
      <rect x="206" y="46" width="228" height="44" rx="8" fill="#FFFFFF" stroke="#CFD9D1" strokeWidth="1.5" />
      <text x="320" y="72" textAnchor="middle" fill="#132119" fontSize="12" fontFamily="DM Sans, sans-serif" fontWeight="600">
        Verified Material Recovery Loop
      </text>
    </svg>
  );
}

const ARTWORK_PALETTES: Record<CategoryArtworkKey, { bg: string; accent: string; stroke: string }> = {
  plastic: { bg: '#EAF3EE', accent: '#165A3E', stroke: '#2F7A5B' },
  paper: { bg: '#F2F0EA', accent: '#6B5C3E', stroke: '#8C7A57' },
  glass: { bg: '#EBF2F4', accent: '#235969', stroke: '#3B7A8C' },
  metal: { bg: '#EEF0F2', accent: '#334155', stroke: '#526275' },
  ewaste: { bg: '#EFF0F5', accent: '#2E3A67', stroke: '#4A5991' },
  organic: { bg: '#EDF3E8', accent: '#3D632B', stroke: '#5A8544' },
  textile: { bg: '#F2EEF0', accent: '#6B4256', stroke: '#8E5E75' },
  general: { bg: '#EEF2EE', accent: '#165A3E', stroke: '#4B5950' },
};

export function CategoryArtwork({
  artworkKey,
  imageUrl,
  alt,
  className = 'w-full h-44',
}: {
  artworkKey: CategoryArtworkKey;
  imageUrl?: string;
  alt: string;
  className?: string;
}) {
  if (imageUrl) {
    return (
      <div className={`overflow-hidden bg-surface-muted ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      </div>
    );
  }

  const p = ARTWORK_PALETTES[artworkKey] ?? ARTWORK_PALETTES.general;

  return (
    <div
      className={`flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundColor: p.bg }}
      aria-label={alt}
    >
      <svg viewBox="0 0 240 160" fill="none" className="w-full h-full" aria-hidden="true">
        <path d="M0 40H240M0 80H240M0 120H240" stroke="#000000" strokeOpacity="0.04" strokeWidth="1" />
        <path d="M60 0V160M120 0V160M180 0V160" stroke="#000000" strokeOpacity="0.04" strokeWidth="1" />
        {artworkKey === 'plastic' && (
          <g transform="translate(88, 28)">
            <rect x="20" y="0" width="24" height="12" rx="3" fill={p.accent} />
            <path d="M16 24C16 18 22 14 22 12H42C42 14 48 18 48 24V92C48 99 42 104 36 104H28C22 104 16 99 16 92V24Z" fill="#FFFFFF" stroke={p.accent} strokeWidth="2.5" />
            <rect x="16" y="48" width="32" height="24" fill={p.accent} fillOpacity="0.16" />
            <path d="M22 58H42M22 65H38" stroke={p.accent} strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
        {artworkKey === 'paper' && (
          <g transform="translate(72, 34)">
            <rect x="10" y="16" width="76" height="72" rx="4" fill="#FFFFFF" stroke={p.accent} strokeWidth="2.5" />
            <path d="M10 38H86M48 16V38" stroke={p.accent} strokeWidth="2.2" />
            <rect x="26" y="54" width="44" height="8" rx="2" fill={p.accent} fillOpacity="0.2" />
            <rect x="26" y="68" width="30" height="6" rx="2" fill={p.accent} fillOpacity="0.15" />
          </g>
        )}
        {artworkKey === 'glass' && (
          <g transform="translate(84, 28)">
            <path d="M26 0H46V20C46 28 58 34 58 46V94C58 100 52 104 46 104H26C20 104 14 100 14 94V46C14 34 26 28 26 20V0Z" fill="#FFFFFF" stroke={p.accent} strokeWidth="2.5" />
            <rect x="22" y="0" width="28" height="8" rx="2" fill={p.accent} />
            <path d="M24 54V88" stroke={p.stroke} strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
          </g>
        )}
        {artworkKey === 'metal' && (
          <g transform="translate(82, 30)">
            <rect x="14" y="14" width="48" height="76" rx="8" fill="#FFFFFF" stroke={p.accent} strokeWidth="2.5" />
            <ellipse cx="38" cy="14" rx="24" ry="7" fill="#FFFFFF" stroke={p.accent} strokeWidth="2.5" />
            <path d="M14 42H62M14 66H62" stroke={p.accent} strokeWidth="1.8" strokeOpacity="0.35" />
            <circle cx="38" cy="54" r="8" stroke={p.accent} strokeWidth="2" fill={p.accent} fillOpacity="0.12" />
          </g>
        )}
        {artworkKey === 'ewaste' && (
          <g transform="translate(68, 34)">
            <rect x="8" y="8" width="88" height="58" rx="6" fill="#FFFFFF" stroke={p.accent} strokeWidth="2.5" />
            <rect x="18" y="18" width="68" height="38" rx="3" fill={p.accent} fillOpacity="0.1" />
            <path d="M2 74H102L96 84H8L2 74Z" fill={p.accent} />
            <path d="M40 37L48 29L56 37L64 29" stroke={p.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {artworkKey === 'organic' && (
          <g transform="translate(82, 26)">
            <path d="M38 14C10 28 8 68 38 96C68 68 66 28 38 14Z" fill="#FFFFFF" stroke={p.accent} strokeWidth="2.5" />
            <path d="M38 18V96M38 42L52 34M38 60L22 50M38 76L54 66" stroke={p.accent} strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
        {(artworkKey === 'textile' || artworkKey === 'general') && (
          <g transform="translate(84, 34)">
            <circle cx="36" cy="44" r="34" fill="#FFFFFF" stroke={p.accent} strokeWidth="2.5" />
            <path
              d="M22 36C25 29 30 25 36 25C43 25 49 30 51 37M50 52C47 59 42 63 36 63C29 63 23 58 21 51"
              stroke={p.accent}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
