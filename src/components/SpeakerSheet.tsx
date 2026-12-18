import React, { useEffect } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { CitySlug, Speaker } from '../data';
import { Button } from './Button';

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
      <div className="w-full max-w-[560px] bg-[var(--canvas)] border border-[var(--hairline)] rounded-[8px] overflow-hidden">
        <div className="flex items-start justify-between gap-4 p-6 border-b border-[var(--hairline)]">
          <div>
            <p className="label-kicker text-[var(--ink-soft)] mb-2">{speaker.track}</p>
            <h2
              id="speaker-sheet-title"
              className="text-[22px] sm:text-[24px] font-semibold text-[var(--ink)]"
            >
              {speaker.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close speaker details"
            className="w-9 h-9 rounded-[4px] border border-[var(--hairline)] flex items-center justify-center text-[var(--ink)] hover:bg-[rgba(0,0,0,0.05)] transition-colors duration-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col sm:flex-row gap-6">
          {/* Neutral frame-raised portrait tile */}
          <div className="bg-[var(--frame-raised)] w-[120px] sm:w-[152px] aspect-[3/4] shrink-0 rounded-[6px] border border-[var(--hairline)] relative overflow-hidden flex items-end p-4">
            <svg
              viewBox="0 0 100 130"
              className="absolute inset-0 w-full h-full opacity-18"
              aria-hidden="true"
            >
              <circle cx="50" cy="42" r="20" fill="currentColor" className="text-white" />
              <path d="M12 128 C12 88, 88 88, 88 128 Z" fill="currentColor" className="text-white" />
            </svg>
            <span className="relative z-10 text-[26px] font-medium text-white tracking-[-0.03em]">
              {speaker.initials}
            </span>
          </div>

          <div className="flex flex-col justify-between gap-4 min-w-0">
            <div>
              <p className="text-[15px] font-semibold text-[var(--ink)]">{speaker.role}</p>
              <p className="text-[14px] text-[var(--ink-soft)]">{speaker.company}</p>
              <p className="mt-4 text-[15px] leading-[1.6] text-[var(--ink-soft)]">
                {speaker.bio}
              </p>
              <p className="mt-4 label-kicker text-[var(--ink-soft)]">
                Scheduled · {speaker.sessionTime}
              </p>
            </div>

            <div className="pt-2">
              <Button variant="primary" size="md" to={`/${citySlug}/agenda`} onClick={onClose}>
                <span>See agenda</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
