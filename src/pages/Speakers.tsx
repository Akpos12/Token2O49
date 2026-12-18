import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CITIES, CityInfo, SPEAKERS, Speaker } from '../data';
import { Section } from '../components/Section';
import { Reveal } from '../components/Reveal';
import { Button } from '../components/Button';
import { SpeakerSheet } from '../components/SpeakerSheet';

interface SpeakersProps {
  city: CityInfo;
}

export function Speakers({ city }: SpeakersProps) {
  const [selectedSpeaker, setSelectedSpeaker] = useState<Speaker | null>(null);

  return (
    <div>
      <Section className="pb-[24px] lg:pb-[40px]" dotted>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="label-kicker text-[var(--ink-soft)] mb-3">
              TOKEN2049 {city.name} · {city.dates}
            </p>
            <h1
              tabIndex={-1}
              className="text-[32px] sm:text-[40px] font-semibold tracking-[-0.02em] text-[var(--ink)]"
            >
              Speakers
            </h1>
            <p className="mt-3 text-[15px] text-[var(--ink-soft)] max-w-[60ch]">
              Founders, CEOs, and institutional leaders shaping global digital asset markets across
              main stage keynotes and live debates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CITIES.map((c) => {
              const active = c.slug === city.slug;
              return (
                <Link
                  key={c.slug}
                  to={`/${c.slug}/speakers`}
                  className={`filter-chip px-3.5 py-2 rounded-[4px] text-[11px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap ${
                    active ? 'filter-chip-active' : ''
                  }`}
                >
                  {c.name}
                </Link>
              );
            })}
          </div>
        </div>
      </Section>

      {/* Grid of 12 speaker cards */}
      <Section className="pt-0 lg:pt-0">
        <div className="grid grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {SPEAKERS.map((speaker, idx) => (
            <Reveal key={speaker.id} delay={(idx % 4) * 60}>
              <button
                type="button"
                onClick={() => setSelectedSpeaker(speaker)}
                aria-label={`View bio for ${speaker.name}, ${speaker.company}`}
                className="group w-full text-left flex flex-col cursor-pointer"
              >
                <div className="relative w-full aspect-[3/4] rounded-[6px] border border-[var(--hairline)] bg-[var(--frame-raised)] overflow-hidden transition-colors duration-240 group-hover:bg-[var(--frame)] flex flex-col justify-between p-3 sm:p-5">
                  <svg
                    viewBox="0 0 120 160"
                    className="absolute inset-0 w-full h-full opacity-18 transition-transform duration-[600ms] ease-[cubic-bezier(0.165,0.84,0.44,1)] group-hover:scale-[1.05]"
                    aria-hidden="true"
                  >
                    <circle cx="60" cy="52" r="24" fill="currentColor" className="text-white" />
                    <path
                      d="M12 160 C12 106, 108 106, 108 160 Z"
                      fill="currentColor"
                      className="text-white"
                    />
                  </svg>

                  <span className="relative z-10 text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-white/65">
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  <span className="relative z-10 text-[22px] sm:text-[34px] font-medium text-white leading-none tracking-[-0.03em]">
                    {speaker.initials}
                  </span>
                </div>

                <div className="pt-2.5 sm:pt-3.5 min-w-0">
                  <p className="text-[12px] sm:text-[15px] font-semibold text-[var(--ink)] leading-snug group-hover:text-[var(--accent)] transition-colors duration-200 truncate">
                    {speaker.name}
                  </p>
                  <p className="text-[11px] sm:text-[13px] text-[var(--ink-soft)] mt-0.5 truncate">
                    {speaker.company}
                  </p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>

        {/* Closing CTA */}
        <div className="mt-14 pt-10 border-t border-[var(--hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
              See when every speaker hits the stage
            </h2>
            <p className="mt-2 text-[14px] text-[var(--ink-soft)]">
              Filter Day 1 and Day 2 sessions across Main Stage, Stage B, and Stage C.
            </p>
          </div>
          <Button variant="primary" size="lg" to={`/${city.slug}/agenda`}>
            <span>Explore agenda</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
      </Section>

      <SpeakerSheet
        speaker={selectedSpeaker}
        citySlug={city.slug}
        onClose={() => setSelectedSpeaker(null)}
      />
    </div>
  );
}
