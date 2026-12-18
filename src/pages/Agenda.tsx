import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CITIES, CITY_AGENDAS, CityInfo, SessionStage } from '../data';
import { Section } from '../components/Section';
import { Reveal } from '../components/Reveal';
import { Button } from '../components/Button';

interface AgendaProps {
  city: CityInfo;
}

type StageFilter = 'All' | 'Main Stage' | 'Stage B' | 'Stage C' | 'Break';
const STAGE_FILTERS: StageFilter[] = ['All', 'Main Stage', 'Stage B', 'Stage C', 'Break'];

function stageMatches(stage: SessionStage, filter: StageFilter) {
  if (filter === 'All') return true;
  if (filter === 'Break') return stage === 'Break' || stage === 'Outdoor Arena';
  return stage === filter;
}

export function Agenda({ city }: AgendaProps) {
  const [day, setDay] = useState<1 | 2>(1);
  const [stageFilter, setStageFilter] = useState<StageFilter>('All');

  useEffect(() => {
    setDay(1);
    setStageFilter('All');
  }, [city.slug]);

  const cityAgenda = CITY_AGENDAS[city.slug];

  const filteredSessions = useMemo(() => {
    return cityAgenda.filter(
      (session) => session.day === day && stageMatches(session.stage, stageFilter)
    );
  }, [cityAgenda, day, stageFilter]);

  return (
    <div className="bg-[var(--canvas)] text-[var(--ink)]">
      <Section className="pb-[24px] lg:pb-[36px]" dotted>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="label-kicker text-[var(--ink-soft)] mb-3">
              TOKEN2049 {city.name} · {city.dates}
            </p>
            <h1
              tabIndex={-1}
              className="text-[32px] sm:text-[42px] font-semibold tracking-[-0.025em] leading-[1.1] text-[var(--ink)]"
            >
              {city.name} Agenda
            </h1>
            <p className="mt-3 text-[15px] text-[var(--ink-soft)] max-w-[60ch]">
              Two full days of keynotes, institutional debates, and live founder conversations at{' '}
              {city.venue}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="navigation" aria-label="Switch city agenda">
            {CITIES.map((c) => {
              const active = c.slug === city.slug;
              return (
                <Link
                  key={c.slug}
                  to={`/${c.slug}/agenda`}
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

        {/* Filter bar */}
        <div className="mt-8 pt-6 border-t border-[var(--hairline)] flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-2" role="group" aria-label="Filter by day">
            {([1, 2] as const).map((d) => {
              const active = day === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDay(d)}
                  aria-pressed={active}
                  className="filter-chip px-5 py-2 rounded-[6px] text-[12px] font-medium cursor-pointer whitespace-nowrap"
                >
                  Day {d}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by stage">
            {STAGE_FILTERS.map((sf) => {
              const active = stageFilter === sf;
              return (
                <button
                  key={sf}
                  type="button"
                  onClick={() => setStageFilter(sf)}
                  aria-pressed={active}
                  className="filter-chip px-3.5 py-2 rounded-[6px] text-[12px] font-medium cursor-pointer whitespace-nowrap"
                >
                  {sf}
                </button>
              );
            })}
          </div>
        </div>
      </Section>

      {/* Time-rail session list */}
      <Section className="pt-0 lg:pt-0">
        {filteredSessions.length === 0 ? (
          <div className="py-16 px-6 text-center rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)]">
            <h2 className="text-[20px] font-semibold text-[var(--ink)]">No sessions match this filter</h2>
            <p className="mt-2 text-[14px] text-[var(--ink-soft)]">
              Try switching to another stage or viewing the full Day {day} schedule.
            </p>
            <div className="mt-6">
              <Button variant="secondary" size="sm" onClick={() => setStageFilter('All')}>
                Show all stages
              </Button>
            </div>
          </div>
        ) : (
          <div className="border-t border-[var(--hairline)]">
            {filteredSessions.map((session, idx) => (
              <Reveal
                key={session.id}
                delay={Math.min(idx * 35, 210)}
                className="py-6 border-b border-[var(--hairline)] grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start hover:bg-[rgba(10,15,31,0.025)] px-3 -mx-3 rounded-[4px] transition-colors duration-200"
              >
                <div className="md:col-span-2 flex md:flex-col items-center md:items-start gap-2.5">
                  <span className="font-mono text-[16px] sm:text-[18px] font-medium text-[var(--ink)] tabular-nums">
                    {session.time}
                  </span>
                  <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--ink-soft)]">
                    {session.type}
                  </span>
                </div>

                <div className="md:col-span-7">
                  <h2 className="text-[17px] sm:text-[19px] font-semibold text-[var(--ink)] leading-[1.3]">
                    {session.title}
                  </h2>
                  {session.speaker && (
                    <p className="mt-1.5 text-[13px] font-medium text-[var(--accent-deep)]">
                      {session.speaker}
                    </p>
                  )}
                  <p className="mt-2 text-[14px] leading-[1.55] text-[var(--ink-soft)] max-w-[60ch]">
                    {session.description}
                  </p>
                </div>

                <div className="md:col-span-3 md:flex md:justify-end">
                  <span className="text-[12px] font-medium text-[var(--ink-soft)] whitespace-nowrap">
                    {session.stage}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        )}

        {/* Closing ticket CTA band */}
        <div className="mt-14 p-6 sm:p-10 rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="label-kicker text-[var(--ink-soft)] mb-2">
              {city.dates} · {city.afterpartyVenue}
            </p>
            <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
              Lock in your seat for {city.name}
            </h2>
          </div>
          <Button variant="primary" size="lg" to={`/${city.slug}/tickets`}>
            <span>Book passes</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
      </Section>
    </div>
  );
}
