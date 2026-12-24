import React from 'react';
import { Link } from 'react-router-dom';
import { CITY_MAP, CitySlug } from '../data';
import { Section } from '../components/Section';

interface InfoPageProps {
  variant: 'report' | 'brand-kit' | 'media' | 'mobile-app';
  citySlug?: CitySlug;
}

export function InfoPage({ variant, citySlug = 'dubai' }: InfoPageProps) {
  const city = CITY_MAP[citySlug] || CITY_MAP.dubai;

  const content = {
    report: {
      kicker: `TOKEN2049 ${city.name} · Post-Event Report`,
      title: `${city.name} 2025 Event Report`,
      summary: `Explore attendance demographics, executive seniority breakdowns, speaker highlights, and ecosystem reach from TOKEN2049 ${city.name}.`,
      points: [
        `${city.stats.attendees} attendees representing 160+ countries across exchanges, protocols, funds, and sovereign institutions.`,
        `${city.stats.companies} companies and ${city.stats.exhibitors} exhibitors showcasing core infrastructure and consumer crypto products.`,
        `${city.stats.cLevel} C-level executives, founders, and managing partners driving institutional dealmaking.`,
      ],
      ctaLabel: `Back to ${city.name}`,
      ctaHref: `/${city.slug}`,
    },
    'brand-kit': {
      kicker: `TOKEN2049 ${city.name} · Press & Partners`,
      title: 'Brand Kit & Assets',
      summary: `Official wordmarks, city lockups, typography guidelines, and approved media photography for TOKEN2049 ${city.name} partners and press.`,
      points: [
        'Official white and dark horizontal wordmarks for web, print, and stage backdrops.',
        'City edition lockups for Dubai, New York, and Singapore in vector SVG and high-resolution PNG formats.',
        'For custom co-branded sponsor assets, reach out to press@token2049.com.',
      ],
      ctaLabel: 'Become a Partner',
      ctaHref: `/${city.slug}/partners`,
    },
    media: {
      kicker: `TOKEN2049 ${city.name} · Press Accreditation`,
      title: 'Media & Press',
      summary: `Journalists, broadcast teams, and ecosystem publications can request press passes, speaker interviews, and photo library access for TOKEN2049 ${city.name}.`,
      points: [
        'Dedicated press lounge with high-speed fiber, quiet interview booths, and real-time keynote feeds.',
        'Advance embargoed speaker announcements and institutional research briefings.',
        'Submit accreditation inquiries to media@token2049.com with publication details.',
      ],
      ctaLabel: 'View Speakers',
      ctaHref: `/${city.slug}/speakers`,
    },
    'mobile-app': {
      kicker: 'TOKEN2049 · Official Companion',
      title: 'TOKEN2049 Mobile App',
      summary:
        'Plan your conference schedule, discover 300+ side events, message fellow attendees, and navigate the exhibition floor in real time.',
      points: [
        'Personal agenda builder with stage reminders across Main Stage, Stage B, and Stage C.',
        'Interactive venue map with exhibitor booths, private meeting suites, and partner lounges.',
        'Direct networking directory filtered by role, sector, and attendance city.',
      ],
      ctaLabel: 'Explore Dubai',
      ctaHref: '/dubai',
    },
  }[variant];

  return (
    <Section dotted>
      <div className="max-w-[720px]">
        <p className="label-kicker text-[var(--ink-soft)] mb-3">{content.kicker}</p>
        <h1
          tabIndex={-1}
          className="text-[32px] sm:text-[40px] font-semibold tracking-[-0.02em] text-[var(--ink)]"
        >
          {content.title}
        </h1>
        <p className="mt-4 text-[15px] leading-[1.6] text-[var(--ink-soft)]">{content.summary}</p>

        <ul className="mt-8 border-t border-[var(--hairline)]">
          {content.points.map((point, idx) => (
            <li
              key={point}
              className="py-5 border-b border-[var(--hairline)] flex items-baseline gap-4 text-[15px] leading-[1.6] text-[var(--ink)]"
            >
              <span className="font-mono text-[12px] text-[var(--ink-soft)] tabular-nums shrink-0">
                0{idx + 1}
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex items-center gap-6 text-[13px]">
          <Link
            to={content.ctaHref}
            className="inline-flex items-center justify-center px-5 h-[42px] rounded-[4px] bg-[#0b57ff] text-white font-semibold uppercase tracking-[0.06em] hover:bg-[#0041d9] transition-colors"
          >
            {content.ctaLabel}
          </Link>
          <Link
            to="/"
            className="text-[var(--ink-soft)] hover:text-[var(--accent)] transition-colors"
          >
            TOKEN2049 Global
          </Link>
        </div>
      </div>
    </Section>
  );
}
