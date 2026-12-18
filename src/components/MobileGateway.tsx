import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CITIES } from '../data';
import { SmartImage } from './SmartImage';

const SLIDE_DURATION_MS = 6000;
const SWIPE_THRESHOLD_PX = 40;

export function MobileGateway() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [progressKey, setProgressKey] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchDeltaXRef = useRef(0);
  const elapsedBeforePauseRef = useRef(0);
  const slideStartedAtRef = useRef(Date.now());
  const autoplayRef = useRef<number | null>(null);

  const clearAutoplay = useCallback(() => {
    if (autoplayRef.current !== null) {
      window.clearTimeout(autoplayRef.current);
      autoplayRef.current = null;
    }
  }, []);

  const goToSlide = useCallback((nextIdx: number) => {
    const normalized = ((nextIdx % CITIES.length) + CITIES.length) % CITIES.length;
    setActiveIdx(normalized);
    elapsedBeforePauseRef.current = 0;
    slideStartedAtRef.current = Date.now();
    setProgressKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (isPaused) {
      clearAutoplay();
      return;
    }
    const remaining = Math.max(0, SLIDE_DURATION_MS - elapsedBeforePauseRef.current);
    slideStartedAtRef.current = Date.now();
    autoplayRef.current = window.setTimeout(() => {
      goToSlide(activeIdx + 1);
    }, remaining);
    return clearAutoplay;
  }, [activeIdx, isPaused, progressKey, goToSlide, clearAutoplay]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchDeltaXRef.current = 0;
    elapsedBeforePauseRef.current = Math.min(
      SLIDE_DURATION_MS,
      elapsedBeforePauseRef.current + (Date.now() - slideStartedAtRef.current)
    );
    if (progressFillRef.current) {
      const computedWidth = window.getComputedStyle(progressFillRef.current).width;
      progressFillRef.current.style.animation = 'none';
      progressFillRef.current.style.width = computedWidth;
    }
    setIsPaused(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    touchDeltaXRef.current = e.touches[0].clientX - touchStartXRef.current;
  };

  const handleTouchEnd = () => {
    const delta = touchDeltaXRef.current;
    touchStartXRef.current = null;
    touchDeltaXRef.current = 0;

    if (Math.abs(delta) >= SWIPE_THRESHOLD_PX) {
      setIsPaused(false);
      goToSlide(delta < 0 ? activeIdx + 1 : activeIdx - 1);
    } else {
      elapsedBeforePauseRef.current = 0;
      setProgressKey((k) => k + 1);
      setIsPaused(false);
    }
  };

  return (
    <section
      aria-label="Choose your TOKEN2049 event"
      className="lg:hidden relative flex flex-col w-full min-h-[100svh] overflow-hidden bg-[var(--frame)] touch-pan-y select-none"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      {CITIES.map((city, idx) => {
        const active = idx === activeIdx;
        return (
          <div
            key={city.slug}
            aria-hidden={!active}
            inert={!active ? true : undefined}
            className={`transition-opacity duration-[600ms] ease-out ${
              active
                ? 'relative flex-1 flex flex-col min-h-[100svh] opacity-100 z-10'
                : 'absolute inset-0 opacity-0 z-0 pointer-events-none'
            }`}
          >
            <Link
              to={`/${city.slug}`}
              className="picker-card relative flex-1 flex flex-col w-full min-h-[100svh] overflow-hidden bg-[var(--frame)]"
              aria-label={`${city.name}: ${city.tagline}. ${city.ctaLabel}`}
            >
              {/* Photo with cool atmospheric filter */}
              <SmartImage
                src={city.photo}
                alt={city.photoAlt}
                width={900}
                height={1400}
                draggable={false}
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
                draggable={false}
                fallbackLabel={`TOKEN2049 ${city.name}`}
                className="absolute top-[28px] left-[24px] z-10 max-w-[52%] h-auto max-h-[82px] w-auto object-contain object-left pointer-events-none"
              />

              {/* Bottom content with safe-area padding + clearance above dots */}
              <div
                className="relative z-10 flex-1 flex flex-col justify-end items-start px-[24px] pt-[128px]"
                style={{ paddingBottom: 'max(28px, env(safe-area-inset-bottom))' }}
              >
                <h2 className="text-[34px] sm:text-[40px] font-medium text-white leading-[1.1] tracking-[-0.025em]">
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
          </div>
        );
      })}

      {/* Dots: absolute, bottom 30px, centered, 8px, inactive 0.25, active #1459FF, no border */}
      <div
        className="absolute left-0 right-0 z-20 flex items-center justify-center gap-[10px]"
        style={{ bottom: '30px' }}
        role="tablist"
        aria-label="Select city slide"
      >
        {CITIES.map((city, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={city.slug}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Show ${city.name}`}
              onClick={() => goToSlide(idx)}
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
        <div
          key={progressKey}
          ref={progressFillRef}
          className="picker-progress-fill"
        />
      </div>
    </section>
  );
}
