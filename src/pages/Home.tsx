import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ASSETS, CITIES, CITY_SPEAKERS, HOME_STATS } from '../data';
import { DesktopGateway } from '../components/DesktopGateway';
import { MobileGateway } from '../components/MobileGateway';
import { PartnerLogoMarquee } from '../components/PartnerLogoMarquee';
import { Reveal } from '../components/Reveal';
import { Button } from '../components/Button';
import { SmartImage } from '../components/SmartImage';

export function Home() {
  return (
    <div className="picker-wrap w-full bg-[var(--canvas)] text-[var(--ink)]">
      <h1 className="sr-only">TOKEN2049 — Choose your destination</h1>

      {/* Hero: min-height 100svh, no height, owns its own overflow:hidden */}
      <DesktopGateway />
      <MobileGateway />

      {/* Sibling section immediately after hero: #FFFFFF, 96px top & bottom padding */}
      <section className="w-full bg-[#FFFFFF] text-[var(--ink)] pt-[96px] pb-[96px]">
        {/* Full-width 9-row logo marquee: white bg, pure black 80x30 logos */}
        <PartnerLogoMarquee className="pb-[16px]" />

        {/* Stats + editorial overview */}
        <div className="site-container pt-[80px] lg:pt-[96px]">
          <div className="max-w-[760px]">
            <Reveal>
              <p className="label-kicker text-[var(--ink-soft)] mb-3">
                The world&apos;s largest crypto event
              </p>
              <h2 className="text-[28px] sm:text-[34px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
                One ecosystem. Three cities.
              </h2>
              <p className="mt-4 text-[15px] sm:text-[16px] leading-[1.6] text-[var(--ink-soft)] max-w-[64ch]">
                TOKEN2049 is where the industry&apos;s decision-makers gather. Join 25,000+ attendees,
                7,000+ companies, and 160+ countries across Dubai, New York, and Singapore.
              </p>
            </Reveal>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 border-t border-l border-[var(--hairline)]">
            {HOME_STATS.map((stat, i) => (
              <Reveal
                key={stat.label}
                delay={i * 70}
                className="p-6 sm:p-8 border-r border-b border-[var(--hairline)] bg-[#FFFFFF] flex flex-col justify-between gap-5"
              >
                <p className="label-kicker text-[var(--ink-soft)]">{stat.label}</p>
                <div>
                  <p className="text-[36px] sm:text-[42px] font-semibold text-[var(--ink)] tabular-nums leading-none">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-[13px] font-medium uppercase tracking-[0.1em] text-[var(--ink-soft)]">
                    {stat.unit}
                  </p>
                </div>
                <p className="text-[14px] text-[var(--ink-soft)] leading-[1.55]">
                  {stat.detail}
                </p>
              </Reveal>
            ))}
          </div>
        </div>

        {/* 2027 edition cards with city-specific headliners & direct booking links */}
        <div className="site-container pt-[80px] lg:pt-[96px]">
          <Reveal>
            <p className="label-kicker text-[var(--ink-soft)] mb-3">2027 Global Calendar</p>
            <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)] mb-8">
              Choose your next destination
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {CITIES.map((city, i) => {
              const headliners = CITY_SPEAKERS[city.slug]
                .slice(0, 4)
                .map((s) => s.name)
                .join(', ');
              return (
                <Reveal key={city.slug} delay={i * 70} className="flex flex-col">
                  <div className="group flex flex-col h-full rounded-[8px] overflow-hidden border border-[var(--hairline)] bg-[#FFFFFF]">
                    <div className="relative aspect-[4/3] bg-[var(--frame)] overflow-hidden">
                      <SmartImage
                        src={city.photo}
                        alt={city.photoAlt}
                        loading="lazy"
                        width={640}
                        height={480}
                        fallbackLabel={city.name}
                        className="photo-scale w-full h-full object-cover group-hover:scale-[1.05]"
                      />
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(5,7,15,0.12) 0%, rgba(5,7,15,0.86) 85%, rgba(5,7,15,0.95) 100%)',
                        }}
                      />
                      <div className="absolute bottom-0 left-0 right-0 p-5">
                        <p className="label-kicker text-white/75">{city.dates}</p>
                        <h3 className="text-[24px] font-semibold text-white mt-1">{city.name}</h3>
                        <p className="text-[13px] text-white/75">{city.venue}</p>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                      <div>
                        <p className="label-kicker text-[var(--ink-soft)] mb-1.5">
                          Featured speakers
                        </p>
                        <p className="text-[13px] leading-[1.55] text-[var(--ink)]">
                          {headliners} &amp; {city.stats.speakers} more.
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-4 border-t border-[var(--hairline)]">
                        <Link
                          to={`/${city.slug}`}
                          className="text-[13px] font-medium text-[var(--ink)] hover:text-[var(--accent)] transition-colors duration-200 whitespace-nowrap"
                        >
                          Explore {city.name}
                        </Link>
                        <Button variant="primary" size="sm" to={`/${city.slug}/tickets`}>
                          <span>Book passes</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* Two image CTA cards */}
        <div className="site-container pt-[64px] lg:pt-[80px]">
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
                  <h3 className="text-[22px] font-semibold text-white">Guest speakers</h3>
                  <p className="text-[14px] text-white/75 max-w-[40ch]">
                    Each edition hosts its own lineup of founders, allocators, and global leaders.
                  </p>
                  <Button variant="secondary-dark" size="sm" to="/dubai/speakers">
                    <span>Explore lineups</span>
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
                  <Button variant="secondary-dark" size="sm" to="/dubai/partners">
                    <span>Enquire now</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
