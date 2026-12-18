import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  ASSETS,
  CityInfo,
  FAQ_ITEMS,
  GALLERY_ITEMS,
  GalleryItem,
  HOME_STATS,
  TESTIMONIALS,
} from '../data';
import { Button } from '../components/Button';
import { Section } from '../components/Section';
import { Reveal } from '../components/Reveal';
import { Marquee } from '../components/Marquee';
import { PartnerLogoMarquee } from '../components/PartnerLogoMarquee';
import { Accordion } from '../components/Accordion';
import { Lightbox } from '../components/Lightbox';
import { SmartImage } from '../components/SmartImage';

interface CityProps {
  city: CityInfo;
  onOpenTickets: () => void;
}

export function City({ city, onOpenTickets }: CityProps) {
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [usePosterFallback, setUsePosterFallback] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setUsePosterFallback(false);
    const video = videoRef.current;
    if (!video) return;

    video.play().catch(() => {
      // Autoplay may be blocked; 2s check below switches to poster background
    });

    const timer = window.setTimeout(() => {
      if (videoRef.current && videoRef.current.paused) {
        setUsePosterFallback(true);
      }
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [city.slug]);

  const marqueeStats = [
    `${city.stats.attendees} attendees`,
    `${city.stats.companies} companies`,
    `${city.stats.speakers} speakers`,
    `${city.stats.exhibitors} exhibitors`,
    `${city.stats.cLevel} C-level`,
  ];

  const faqAccordionItems = FAQ_ITEMS.map((item) => ({
    id: item.id,
    title: item.question,
    content: item.answer,
  }));

  return (
    <div className="bg-[var(--canvas)] text-[var(--ink)]">
      {/* Hero directly under 88px header: 78vh, video + 70% hue wash + scrim */}
      <section
        className="relative w-full h-[78vh] min-h-[520px] max-h-[820px] overflow-hidden bg-[var(--frame)]"
        style={
          usePosterFallback
            ? {
                backgroundImage: `url(${city.photo})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : undefined
        }
      >
        {!usePosterFallback && (
          <video
            ref={videoRef}
            key={city.slug}
            src={`/${city.slug}-hero.mp4`}
            poster={city.photo}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Restored 3-layer wash + scrim at 70% strength */}
        <div className="absolute inset-0 opacity-70 pointer-events-none" aria-hidden="true">
          <div className="wash-a" />
          <div className="wash-b" />
          <div className="wash-c" />
          <div className="wash-scrim" />
        </div>

        {/* Hero content: left 24px, bottom 48px, right 24px */}
        <div className="absolute left-[24px] right-[24px] bottom-[48px] z-10">
          <div className="max-w-[1232px] mx-auto">
            <h1
              tabIndex={-1}
              className="text-[34px] font-medium uppercase text-white leading-[1.08] tracking-[-0.015em] max-w-[18ch]"
            >
              {city.tagline}
            </h1>

            {/* 2px var(--accent) underline 48px wide */}
            <div className="w-[48px] h-[2px] bg-[var(--accent)] mt-4 mb-6" aria-hidden="true" />

            <button
              type="button"
              onClick={onOpenTickets}
              className="picker-cta-btn cursor-pointer"
            >
              <span>{city.ctaLabel} · {city.dates}</span>
              <ArrowRight className="w-[18px] h-[18px] text-white shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Infinite stat marquee on white canvas */}
      <div className="bg-[var(--canvas)] border-b border-[var(--hairline)] py-5">
        <Marquee ariaLabel={`Key metrics for TOKEN2049 ${city.name}`}>
          {marqueeStats.map((stat) => (
            <div key={stat} className="flex items-center shrink-0">
              <span className="text-[15px] sm:text-[17px] font-semibold text-[var(--ink)] uppercase tracking-[0.04em] px-6 whitespace-nowrap">
                {stat}
              </span>
              <span
                className="w-1.5 h-1.5 rounded-full bg-[var(--hairline)] shrink-0"
                aria-hidden="true"
              />
            </div>
          ))}
        </Marquee>
      </div>

      {/* Exhibit section */}
      <Section>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-8">
            <Reveal>
              <p className="label-kicker text-[var(--ink-soft)] mb-3">
                Exhibit at TOKEN2049 {city.name}, {city.dates}
              </p>
              <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
                Be the first to secure exhibition space
              </h2>
            </Reveal>
            <Reveal delay={80}>
              <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.6] text-[var(--ink-soft)] max-w-[65ch]">
                {city.exhibitCopy}
              </p>
            </Reveal>
          </div>
          <Reveal delay={160} className="lg:col-span-4 lg:flex lg:justify-end">
            <Button variant="secondary" size="lg" to={`/${city.slug}/partners`}>
              <span>Exhibit with us</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Reveal>
        </div>
      </Section>

      {/* Join us editorial band (white canvas, hairline rule — no blue section background) */}
      <Section bordered>
        <Reveal>
          <div className="border border-[var(--hairline)] rounded-[8px] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-[700px]">
              <p className="label-kicker text-[var(--ink-soft)] mb-3">{city.venueAddress}</p>
              <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
                Join us in {city.name} · {city.dates}
              </h2>
              <p className="mt-3 text-[15px] leading-[1.6] text-[var(--ink-soft)]">
                {city.joinCopy}
              </p>
            </div>
            <div className="shrink-0">
              <Button variant="primary" size="lg" onClick={onOpenTickets}>
                <span>Secure your ticket</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* Festival section with warm-red right-edge decorative dot SVG */}
      <Section bordered dotted>
        <div className="max-w-[760px] mb-10">
          <Reveal>
            <p className="label-kicker text-[var(--ink-soft)] mb-3">TOKEN2049 Week</p>
            <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
              More than just an event. A festival unlike any other.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.6] text-[var(--ink-soft)] max-w-[65ch]">
              {city.festivalCopy}
            </p>
          </Reveal>
        </div>

        {/* 6-image gallery */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GALLERY_ITEMS.map((item, idx) => (
            <Reveal key={item.id} delay={(idx % 3) * 80}>
              <button
                type="button"
                onClick={() => setLightboxItem(item)}
                aria-label={`View gallery photo: ${item.caption}`}
                className="group relative w-full aspect-[4/3] overflow-hidden rounded-[8px] border border-[var(--hairline)] bg-[var(--frame)] text-left cursor-pointer block"
              >
                <SmartImage
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  width={640}
                  height={480}
                  fallbackLabel={item.caption}
                  className="photo-scale w-full h-full object-cover object-[50%_20%] group-hover:scale-[1.05]"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(5,7,15,0) 40%, rgba(5,7,15,0.88) 100%)',
                  }}
                />
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-[14px] font-semibold text-white">{item.caption}</p>
                  <p className="label-kicker text-white/70 mt-1">{item.subcaption}</p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Testimonial marquee on white canvas */}
      <div className="py-[48px] lg:py-[72px] border-t border-[var(--hairline)] bg-[var(--canvas)]">
        <div className="site-container mb-8">
          <p className="label-kicker text-[var(--ink-soft)] mb-3">Voices from the floor</p>
          <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
            Why global teams return
          </h2>
        </div>

        <Marquee slow ariaLabel="Attendee testimonials">
          {TESTIMONIALS.map((item) => (
            <article
              key={item.id}
              className="w-[310px] sm:w-[390px] mr-5 shrink-0 p-6 rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] flex flex-col justify-between gap-6 min-h-[210px] whitespace-normal"
            >
              <p className="text-[15px] leading-[1.6] text-[var(--ink)]">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="pt-4 border-t border-[var(--hairline)]">
                <p className="text-[14px] font-semibold text-[var(--ink)]">{item.author}</p>
                <p className="label-kicker text-[var(--ink-soft)] mt-1">
                  {item.role} · {item.company}
                </p>
              </div>
            </article>
          ))}
        </Marquee>
      </div>

      {/* Networking section with 3 stats & 3-image collage */}
      <Section bordered>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <Reveal>
              <p className="label-kicker text-[var(--ink-soft)] mb-3">Unmatched scale</p>
              <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
                Built for serious dealmaking
              </h2>
              <p className="mt-4 text-[15px] leading-[1.6] text-[var(--ink-soft)]">
                From scheduled one-on-one meetings to spontaneous hallway introductions, TOKEN2049
                compresses an entire year of global business development into two high-signal days.
              </p>
            </Reveal>

            <div className="border-t border-[var(--hairline)]">
              {HOME_STATS.map((stat, i) => (
                <Reveal
                  key={stat.label}
                  delay={i * 80}
                  className="py-5 border-b border-[var(--hairline)] flex items-baseline justify-between gap-4"
                >
                  <div>
                    <p className="label-kicker text-[var(--ink-soft)]">{stat.label}</p>
                    <p className="text-[13px] text-[var(--ink-soft)] mt-1">{stat.unit}</p>
                  </div>
                  <p className="text-[28px] font-semibold text-[var(--ink)] tabular-nums shrink-0">
                    {stat.value}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-4">
            <Reveal className="col-span-2">
              <div className="w-full aspect-[16/9] rounded-[8px] overflow-hidden border border-[var(--hairline)] bg-[var(--frame)]">
                <SmartImage
                  src={ASSETS.networking[0].src}
                  alt={ASSETS.networking[0].alt}
                  loading="lazy"
                  width={900}
                  height={506}
                  fallbackLabel="Executive networking"
                  className="w-full h-full object-cover"
                />
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="w-full aspect-[4/3] rounded-[8px] overflow-hidden border border-[var(--hairline)] bg-[var(--frame)]">
                <SmartImage
                  src={ASSETS.networking[1].src}
                  alt={ASSETS.networking[1].alt}
                  loading="lazy"
                  width={480}
                  height={360}
                  fallbackLabel="Investor meetings"
                  className="w-full h-full object-cover"
                />
              </div>
            </Reveal>
            <Reveal delay={160}>
              <div className="w-full aspect-[4/3] rounded-[8px] overflow-hidden border border-[var(--hairline)] bg-[var(--frame)]">
                <SmartImage
                  src={ASSETS.networking[2].src}
                  alt={ASSETS.networking[2].alt}
                  loading="lazy"
                  width={480}
                  height={360}
                  fallbackLabel="Evening reception"
                  className="w-full h-full object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </Section>

      {/* Partner logo strip: WHITE background, 9 rows, pure black 80x30 logos */}
      <PartnerLogoMarquee />

      {/* Two image CTA cards */}
      <Section bordered>
        <Reveal>
          <p className="label-kicker text-[var(--ink-soft)] mb-3">Get involved</p>
          <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)] mb-8">
            The premier crypto gathering
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Reveal>
            <div className="group relative rounded-[8px] overflow-hidden border border-[var(--hairline)] aspect-[16/10] bg-[var(--frame)] flex flex-col justify-end p-6 sm:p-8">
              <SmartImage
                src={ASSETS.ctaSpeaker}
                alt="Speaker presenting under stage lights at TOKEN2049"
                loading="lazy"
                width={760}
                height={475}
                fallbackLabel="Become a speaker"
                className="photo-scale absolute inset-0 w-full h-full object-cover group-hover:scale-[1.05]"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(5,7,15,0.20) 0%, rgba(5,7,15,0.88) 78%, rgba(5,7,15,0.96) 100%)',
                }}
              />
              <div className="relative z-10 flex flex-col items-start gap-4">
                <h3 className="text-[22px] font-semibold text-white">Become a speaker</h3>
                <p className="text-[14px] text-white/75 max-w-[40ch]">
                  Share market-moving insight with thousands of founders, allocators, and media.
                </p>
                <Button variant="secondary-dark" size="sm" to={`/${city.slug}/speakers`}>
                  <span>Meet the lineup</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="group relative rounded-[8px] overflow-hidden border border-[var(--hairline)] aspect-[16/10] bg-[var(--frame)] flex flex-col justify-end p-6 sm:p-8">
              <SmartImage
                src={ASSETS.ctaSponsor}
                alt="Exhibition pavilion and sponsor showcase at TOKEN2049"
                loading="lazy"
                width={760}
                height={475}
                fallbackLabel="Become a sponsor"
                className="photo-scale absolute inset-0 w-full h-full object-cover group-hover:scale-[1.05]"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(5,7,15,0.20) 0%, rgba(5,7,15,0.88) 78%, rgba(5,7,15,0.96) 100%)',
                }}
              />
              <div className="relative z-10 flex flex-col items-start gap-4">
                <h3 className="text-[22px] font-semibold text-white">Become a sponsor</h3>
                <p className="text-[14px] text-white/75 max-w-[40ch]">
                  Anchor your brand across our main stages, hospitality suites, and expo floor.
                </p>
                <Button variant="secondary-dark" size="sm" to={`/${city.slug}/partners`}>
                  <span>Enquire now</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* 5-item FAQ accordion */}
      <Section bordered>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="label-kicker text-[var(--ink-soft)] mb-3">FAQ</p>
              <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
                Frequently asked questions
              </h2>
              <p className="mt-4 text-[14px] leading-[1.6] text-[var(--ink-soft)]">
                Need help with group registrations or media credentials? Reach our team at{' '}
                <a
                  href="mailto:info@token2049.com"
                  className="text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)] transition-colors duration-200"
                >
                  info@token2049.com
                </a>
                .
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <Reveal delay={80}>
              <Accordion items={faqAccordionItems} />
            </Reveal>
          </div>
        </div>
      </Section>

      <Lightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </div>
  );
}
