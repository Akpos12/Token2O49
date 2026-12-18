import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { CITIES, CITY_MAP, CitySlug } from '../data';
import { SmartImage } from './SmartImage';

interface HeaderProps {
  activeCity: CitySlug;
  ticketCount: number;
  onOpenTickets: () => void;
}

export function Header({ activeCity, ticketCount, onOpenTickets }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const city = CITY_MAP[activeCity];

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const navLinks = [
    { label: `${city.name} Home`, to: `/${activeCity}` },
    { label: 'Speakers', to: `/${activeCity}/speakers` },
    { label: 'Agenda', to: `/${activeCity}/agenda` },
    { label: 'Partners', to: `/${activeCity}/partners` },
  ];

  const isActive = (to: string) => location.pathname === to;

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--frame)] text-[var(--ink-invert)] border-b border-[var(--hairline-dark)]">
      <div className="relative h-[88px] w-full overflow-hidden">
        {/* Dotted pattern overlay: 1.5px dots, 22px grid, #1E3A8A, 30% opacity, fade by 70% width */}
        <div className="header-dots-overlay" aria-hidden="true" />

        <div className="site-container relative z-10 h-full flex items-center justify-between gap-6">
          {/* Country logo left */}
          <Link
            to={`/${activeCity}`}
            className="inline-flex items-center shrink-0 py-2"
            aria-label={`TOKEN2049 ${city.name}`}
          >
            <SmartImage
              src={city.wordmark}
              alt={`TOKEN2049 ${city.name}`}
              height={40}
              width={140}
              fallbackLabel={`TOKEN2049 ${city.name}`}
              className="h-[36px] sm:h-[42px] w-auto object-contain object-left"
            />
          </Link>

          {/* Hamburger right inside var(--frame-raised) 44px rounded-8px button */}
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="site-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="w-[44px] h-[44px] rounded-[8px] bg-[var(--frame-raised)] border border-[var(--hairline-dark)] text-[var(--ink-invert)] flex items-center justify-center hover:border-white/40 transition-colors duration-240 cursor-pointer shrink-0"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Elevated drawer menu */}
      {menuOpen && (
        <div
          id="site-nav-drawer"
          className="w-full bg-[var(--frame-raised)] border-t border-[var(--hairline-dark)] text-[var(--ink-invert)]"
        >
          <div className="site-container py-6 flex flex-col gap-6">
            <nav aria-label="Main navigation" className="flex flex-col">
              {navLinks.map((link) => {
                const active = isActive(link.to);
                return (
                  <Link
                    key={link.label}
                    to={link.to}
                    className={`py-3.5 text-[16px] font-medium border-b border-[var(--hairline-dark)] flex items-center justify-between transition-colors duration-200 hover:text-[var(--accent)] ${
                      active ? 'text-white' : 'text-white/75'
                    }`}
                  >
                    <span>{link.label}</span>
                    {active && <span className="w-2 h-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />}
                  </Link>
                );
              })}
            </nav>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/"
                  className="text-[12px] font-medium uppercase tracking-[0.1em] text-white/65 hover:text-[var(--accent)] transition-colors duration-200"
                >
                  All cities
                </Link>
                {CITIES.map((c) => (
                  <Link
                    key={c.slug}
                    to={`/${c.slug}`}
                    className={`text-[12px] font-medium uppercase tracking-[0.1em] transition-colors duration-200 hover:text-[var(--accent)] ${
                      c.slug === activeCity ? 'text-white underline underline-offset-4 decoration-[var(--accent)]' : 'text-white/60'
                    }`}
                  >
                    {c.name}
                  </Link>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenTickets();
                }}
                className="btn-cta-pulse h-[48px] px-6 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-deep)] text-white text-[12px] font-medium uppercase tracking-[0.08em] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors duration-240 shrink-0"
              >
                <span>Get tickets{ticketCount > 0 ? ` (${ticketCount})` : ''}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
