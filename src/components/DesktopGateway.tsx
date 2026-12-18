import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CITIES } from '../data';
import { SmartImage } from './SmartImage';

const SLIDE_DURATION_MS = 6000;

export function DesktopGateway() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [progressKey, setProgressKey] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % CITIES.length);
      setProgressKey((k) => k + 1);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(id);
  }, []);

  const selectSlide = (idx: number) => {
    setActiveIdx(idx);
    setProgressKey((k) => k + 1);
  };

  return (
    <section
      aria-label="Choose your TOKEN2049 event"
      className="hidden lg:flex relative flex-col w-full min-h-[100svh] overflow-hidden bg-[var(--frame)]"
    >
      {/* 3 equal cards in a 3-col grid, 1px gap, free to grow */}
      <div className="grid grid-cols-3 gap-[1px] flex-1 min-h-[100svh] bg-[var(--frame)]">
        {CITIES.map((city, idx) => (
          <Link
            key={city.slug}
            to={`/${city.slug}`}
            onMouseEnter={() => setActiveIdx(idx)}
            className="picker-card group relative flex flex-col w-full min-h-[100svh] overflow-hidden bg-[var(--frame)]"
            aria-label={`${city.name}: ${city.tagline}. ${city.ctaLabel}`}
          >
            {/* Photo with cool atmospheric filter */}
            <SmartImage
              src={city.photo}
              alt={city.photoAlt}
              width={1200}
              height={1600}
              fallbackLabel={city.name}
              className="picker-card-photo absolute inset-0 w-full h-full object-cover"
            />

            {/* Restored 3-layer wash + scrim */}
            <div className="wash-a" aria-hidden="true" />
            <div className="wash-b" aria-hidden="true" />
            <div className="wash-c" aria-hidden="true" />
            <div className="wash-scrim" aria-hidden="true" />

            {/* Single lockup logo: top 28px, left 24px, max-width 52%, height auto */}
            <SmartImage
              src={city.wordmark}
              alt={`TOKEN2049 ${city.name}`}
              width={180}
              height={84}
              fallbackLabel={`TOKEN2049 ${city.name}`}
              className="absolute top-[28px] left-[24px] z-10 max-w-[52%] h-auto max-h-[84px] w-auto object-contain object-left pointer-events-none"
            />

            {/* Bottom content with safe-area padding + clearance above dots */}
            <div
              className="relative z-10 flex-1 flex flex-col justify-end items-start px-[24px] pt-[128px]"
              style={{ paddingBottom: 'max(28px, env(safe-area-inset-bottom))' }}
            >
              <h2 className="text-[40px] font-medium text-white leading-[1.1] tracking-[-0.025em]">
                {city.headlineLines[0]}{' '}
                <br />
                {city.headlineLines[1]}
              </h2>

              <span className="picker-cta-btn mt-5 mb-[36px]">
                <span>{city.ctaLabel}</span>
                <ArrowRight className="w-[15px] h-[15px] text-white shrink-0" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Dots: absolute, bottom 30px, centered, 8px, inactive 0.25, active #1459FF, no border */}
      <div
        className="absolute left-0 right-0 z-20 flex items-center justify-center gap-[10px]"
        style={{ bottom: '30px' }}
        role="tablist"
        aria-label="Highlight city"
      >
        {CITIES.map((city, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={city.slug}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Highlight ${city.name}`}
              onClick={() => selectSlide(idx)}
              className="w-[8px] h-[8px] rounded-full border-0 p-0 cursor-pointer shrink-0"
              style={{
                backgroundColor: active ? '#1459FF' : 'rgba(255,255,255,0.25)',
              }}
            />
          );
        })}
      </div>

      {/* Progress bar: absolute, bottom 0, 3px, below dots */}
      <div
        className="absolute left-0 right-0 bottom-0 h-[3px] z-20 bg-transparent overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <div key={progressKey} className="picker-progress-fill" />
      </div>
    </section>
  );
}
