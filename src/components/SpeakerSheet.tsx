import React, { useEffect } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { ASSETS, CITY_MAP, CitySlug, Speaker } from '../data';
import { Button } from './Button';
import { SmartImage } from './SmartImage';

interface SpeakerSheetProps {
  speaker: Speaker | null;
  citySlug: CitySlug;
  onClose: () => void;
}

export function SpeakerSheet({ speaker, citySlug, onClose }: SpeakerSheetProps) {
  useEffect(() => {
    if (!speaker) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [speaker, onClose]);

  if (!speaker) return null;
  const city = CITY_MAP[citySlug];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05070F]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="speaker-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[620px] bg-[var(--canvas)] border border-[var(--hairline)] rounded-[8px] overflow-hidden">
        <div className="flex items-start justify-between gap-4 p-6 border-b border-[var(--hairline)]">
          <div>
            <p className="label-kicker text-[var(--ink-soft)] mb-2">
              TOKEN2049 {city.name} · {speaker.category}
            </p>
            <h2
              id="speaker-sheet-title"
              className="text-[22px] sm:text-[26px] font-semibold text-[var(--ink)] tracking-[-0.02em]"
            >
              {speaker.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close speaker details"
            className="w-9 h-9 rounded-[6px] border border-[var(--hairline)] flex items-center justify-center text-[var(--ink)] hover:border-[var(--ink)] transition-colors duration-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col sm:flex-row gap-6">
          {/* Verified real speaker portrait over official dot backdrop */}
          <div className="w-[152px] sm:w-[196px] aspect-square shrink-0 rounded-[8px] border border-[var(--hairline)] relative overflow-hidden bg-[#0E1A33]">
            <img
              src={ASSETS.speakerBackdrop}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 75% 22%, rgba(20, 89, 255, 0.24) 0%, rgba(10, 15, 31, 0.35) 55%, rgba(5, 7, 15, 0.78) 100%)',
              }}
              aria-hidden="true"
            />
            <SmartImage
              src={speaker.photo}
              alt={speaker.name}
              width={824}
              height={824}
              fallbackLabel={speaker.initials}
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
            <div
              className="absolute inset-x-0 bottom-0 h-[36%] pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(5, 7, 15, 0) 0%, rgba(5, 7, 15, 0.85) 100%)',
              }}
              aria-hidden="true"
            />
            <div className="absolute top-3 left-3 z-10">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/85 drop-shadow-sm">
                {city.code}
              </span>
            </div>
            {speaker.logoUrl && (
              <div className="absolute bottom-3 left-3 z-10">
                <SmartImage
                  src={speaker.logoUrl}
                  alt={speaker.company}
                  width={84}
                  height={20}
                  fallbackLabel={speaker.company}
                  className="h-[16px] w-auto max-w-[96px] object-contain object-left brightness-0 invert opacity-95"
                />
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between gap-5 min-w-0 flex-1">
            <div>
              <p className="text-[15px] font-semibold text-[var(--ink)]">{speaker.role}</p>
              <p className="text-[14px] text-[var(--ink-soft)]">{speaker.company}</p>
              <p className="mt-4 text-[14px] sm:text-[15px] leading-[1.6] text-[var(--ink-soft)]">
                {speaker.bio}
              </p>

              <div className="mt-5 pt-4 border-t border-[var(--hairline)] space-y-1">
                <p className="label-kicker text-[var(--ink-soft)]">
                  {speaker.stage} · {speaker.sessionTime}
                </p>
                <p className="text-[14px] font-medium text-[var(--ink)] leading-snug">
                  {speaker.sessionTitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="primary" size="md" to={`/${citySlug}/agenda`} onClick={onClose}>
                <span>View in agenda</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
              <Button variant="secondary" size="md" to={`/${citySlug}/tickets`} onClick={onClose}>
                <span>Book passes</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
