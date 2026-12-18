import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  CITIES,
  CITY_SPEAKERS,
  CityInfo,
  Speaker,
  SpeakerCategory,
} from '../data';
import { Section } from '../components/Section';
import { Reveal } from '../components/Reveal';
import { Button } from '../components/Button';
import { SpeakerCard } from '../components/SpeakerCard';
import { SpeakerSheet } from '../components/SpeakerSheet';

interface SpeakersProps {
  city: CityInfo;
}

const CATEGORIES: SpeakerCategory[] = [
  'All',
  'Exchanges',
  'Protocols',
  'Institutional',
  'Founders & Macro',
  'Special Guests',
];

export function Speakers({ city }: SpeakersProps) {
  const [selectedSpeaker, setSelectedSpeaker] = useState<Speaker | null>(null);
  const [category, setCategory] = useState<SpeakerCategory>('All');

  useEffect(() => {
    setSelectedSpeaker(null);
    setCategory('All');
  }, [city.slug]);

  const citySpeakers = CITY_SPEAKERS[city.slug];

  const availableCategories = useMemo(() => {
    const present = new Set(citySpeakers.map((s) => s.category));
    return CATEGORIES.filter((cat) => cat === 'All' || present.has(cat));
  }, [citySpeakers]);

  const filteredSpeakers = useMemo(() => {
    if (category === 'All') return citySpeakers;
    return citySpeakers.filter((s) => s.category === category);
  }, [citySpeakers, category]);

  return (
    <div className="bg-[var(--canvas)] text-[var(--ink)]">
      <Section className="pb-[24px] lg:pb-[36px]" dotted>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="label-kicker text-[var(--ink-soft)] mb-3">
              TOKEN2049 {city.name} · {city.dates} · {city.venue}
            </p>
            <h1
              tabIndex={-1}
              className="text-[32px] sm:text-[42px] font-semibold tracking-[-0.025em] leading-[1.1] text-[var(--ink)]"
            >
              {city.name} Speakers
            </h1>
            <p className="mt-3 text-[15px] text-[var(--ink-soft)] max-w-[60ch]">
              Explore the dedicated lineup of founders, CEOs, and institutional leaders taking the
              stage at TOKEN2049 {city.name}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="navigation" aria-label="Switch city speakers">
            {CITIES.map((c) => {
              const active = c.slug === city.slug;
              return (
                <Link
                  key={c.slug}
                  to={`/${c.slug}/speakers`}
                  className={`filter-chip px-4 py-2 rounded-[6px] text-[12px] font-medium whitespace-nowrap ${
                    active ? 'filter-chip-active' : ''
                  }`}
                >
                  {c.name}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Interactive category filter controls */}
        <div
          className="mt-8 pt-6 border-t border-[var(--hairline)] flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter speakers by track"
        >
          {availableCategories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className="filter-chip px-3.5 py-2 rounded-[6px] text-[12px] font-medium cursor-pointer whitespace-nowrap"
              >
                {cat}
              </button>
            );
          })}
        </div>
      </Section>

      {/* City-specific speaker cards grid */}
      <Section className="pt-0 lg:pt-0">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredSpeakers.map((speaker, idx) => (
            <Reveal key={speaker.id} delay={(idx % 4) * 50}>
              <SpeakerCard
                speaker={speaker}
                index={idx}
                onSelect={setSelectedSpeaker}
              />
            </Reveal>
          ))}
        </div>

        {/* Closing CTA */}
        <div className="mt-14 pt-10 border-t border-[var(--hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
              See when {city.name} speakers hit the stage
            </h2>
            <p className="mt-2 text-[14px] text-[var(--ink-soft)]">
              Browse the full Day 1 and Day 2 schedule at {city.venue}.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button variant="secondary" size="md" to={`/${city.slug}/agenda`}>
              <span>Explore agenda</span>
            </Button>
            <Button variant="primary" size="md" to={`/${city.slug}/tickets`}>
              <span>Get tickets</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </div>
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
