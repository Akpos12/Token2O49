import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ASSETS, Speaker } from '../data';
import { SmartImage } from './SmartImage';

interface SpeakerCardProps {
  speaker: Speaker;
  index: number;
  onSelect: (speaker: Speaker) => void;
}

export function SpeakerCard({ speaker, index, onSelect }: SpeakerCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(speaker)}
      aria-label={`View bio for ${speaker.name}, ${speaker.role} at ${speaker.company}`}
      className="group w-full h-full text-left flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--focus)] focus-visible:outline-offset-2 rounded-[8px]"
    >
      <div className="relative w-full aspect-square rounded-[8px] border border-[var(--hairline)] overflow-hidden bg-[#0E1A33] transition-colors duration-240 group-hover:border-[var(--ink)]">
        {/* Official TOKEN2049 dot backdrop */}
        <img
          src={ASSETS.speakerBackdrop}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
        />

        {/* Subtle blue studio gradient matching official speaker tiles */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 75% 22%, rgba(20, 89, 255, 0.24) 0%, rgba(10, 15, 31, 0.35) 55%, rgba(5, 7, 15, 0.78) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Real verified speaker portrait face */}
        <SmartImage
          src={speaker.photo}
          alt={speaker.name}
          width={824}
          height={824}
          loading="lazy"
          fallbackLabel={speaker.initials}
          className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />

        {/* Subtle bottom scrim for crisp badge/logo contrast */}
        <div
          className="absolute inset-x-0 bottom-0 h-[42%] pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(5, 7, 15, 0) 0%, rgba(5, 7, 15, 0.42) 55%, rgba(5, 7, 15, 0.88) 100%)',
          }}
          aria-hidden="true"
        />

        {/* Top row: editorial index + expand arrow */}
        <div className="relative z-10 flex items-center justify-between gap-2 p-3 sm:p-3.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/80 tabular-nums drop-shadow-sm">
            {String(index + 1).padStart(2, '0')}
          </span>
          <ArrowUpRight
            className="w-4 h-4 text-white/75 transition-all duration-200 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 drop-shadow-sm"
            aria-hidden="true"
          />
        </div>

        {/* Bottom row: company wordmark or stage label */}
        <div className="absolute inset-x-0 bottom-0 z-10 px-3 sm:px-3.5 pb-3 pt-2 flex items-end justify-between gap-2">
          {speaker.logoUrl ? (
            <SmartImage
              src={speaker.logoUrl}
              alt=""
              loading="lazy"
              width={82}
              height={20}
              fallbackLabel={speaker.company}
              className="h-[15px] w-auto max-w-[90px] object-contain object-left brightness-0 invert opacity-95"
            />
          ) : (
            <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-white/85 truncate">
              {speaker.company}
            </span>
          )}
          <span className="text-[10px] font-medium text-white/65 whitespace-nowrap shrink-0">
            {speaker.stage === 'Main Stage' ? 'Main' : speaker.stage}
          </span>
        </div>
      </div>

      {/* Caption below portrait */}
      <div className="pt-3 flex flex-col gap-0.5 min-w-0">
        <p className="text-[14px] sm:text-[15px] font-semibold text-[var(--ink)] leading-snug group-hover:text-[var(--accent)] transition-colors duration-200 truncate">
          {speaker.name}
        </p>
        <p className="text-[12px] sm:text-[13px] text-[var(--ink-soft)] leading-snug truncate">
          {speaker.role}
        </p>
        <p className="text-[11px] text-[var(--ink-soft)]/80 mt-0.5 truncate">
          {speaker.company} · {speaker.sessionTime}
        </p>
      </div>
    </button>
  );
}
