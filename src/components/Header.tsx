import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Lock, Menu, X } from 'lucide-react';
import { CITIES, CITY_MAP, CitySlug } from '../data';
import { SmartImage } from './SmartImage';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  activeCity: CitySlug;
  ticketCount: number;
}

export function Header({ activeCity, ticketCount }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const city = CITY_MAP[activeCity];
  const { isOwner } = useAuth();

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
    { label: 'Overview', to: `/${activeCity}` },
    { label: 'Speakers', to: `/${activeCity}/speakers` },
    { label: 'Agenda', to: `/${activeCity}/agenda` },
    { label: 'Partners', to: `/${activeCity}/partners` },
    { label: 'Payment Links', to: '/payments' },
  ];

  const isActive = (to: string) => location.pathname === to;

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--frame)] text-[var(--ink-invert)] border-b border-[var(--hairline-dark)]">
      <div className="relative h-[88px] w-full overflow-hidden">
        {/* Dotted pattern overlay */}
        <div className="header-dots-overlay" aria-hidden="true" />

        {/* Clean 3-zone Top Bar Contract */}
        <div className="site-container relative z-10 h-full flex items-center justify-between gap-8">
          {/* Zone 1: City wordmark */}
          <Link
            to={`/${activeCity}`}
            className="inline-flex items-center shrink-0 py-2 whitespace-nowrap"
            aria-label={`TOKEN2049 ${city.name}`}
          >
            <SmartImage
              src={city.wordmark}
              alt={`TOKEN2049 ${city.name}`}
              height={40}
              width={140}
              fallbackLabel={`TOKEN2049 ${city.name}`}
              className="h-[34px] sm:h-[40px] w-auto object-contain object-left"
            />
          </Link>

          {/* Zone 2: Concise single-line desktop nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-8 text-[14px] font-medium"
          >
            {navLinks.map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-white py-1 border-b-2 ${
                    active
                      ? 'text-white border-[var(--accent)]'
                      : 'text-white/70 border-transparent hover:border-white/30'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Control Room link (owner only when signed in) + Primary Action (Desktop) + Hamburger (Mobile) */}
          <div className="flex items-center gap-3 shrink-0">
            {isOwner && (
              <Link
                to="/control-room"
                className="hidden lg:inline-flex items-center gap-1.5 px-3.5 h-[42px] rounded-full border border-[var(--hairline-dark)] bg-[var(--frame-raised)] text-[12px] font-medium text-white/85 hover:text-white hover:border-white/40 transition-colors duration-200 whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Control Room</span>
              </Link>
            )}

            <Link
              to={`/${activeCity}/tickets`}
              className="hidden lg:inline-flex items-center justify-center gap-2 px-5 h-[42px] rounded-full bg-[var(--accent)] hover:bg-[var(--accent-deep)] text-white text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200"
            >
              <span>Get Tickets{ticketCount > 0 ? ` (${ticketCount})` : ''}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="site-nav-drawer"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="lg:hidden w-[44px] h-[44px] rounded-[8px] bg-[var(--frame-raised)] border border-[var(--hairline-dark)] text-[var(--ink-invert)] flex items-center justify-center hover:border-white/40 transition-colors duration-240 cursor-pointer shrink-0"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer menu */}
      {menuOpen && (
        <div
          id="site-nav-drawer"
          className="lg:hidden w-full bg-[var(--frame-raised)] border-t border-[var(--hairline-dark)] text-[var(--ink-invert)]"
        >
          <div className="site-container py-6 flex flex-col gap-6">
            <nav aria-label="Mobile navigation" className="flex flex-col">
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
                  </Link>
                );
              })}
            </nav>

            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-4 text-[12px] font-medium">
                <Link
                  to="/"
                  className="text-white/65 hover:text-white transition-colors duration-200"
                >
                  All cities
                </Link>
                {CITIES.map((c) => (
                  <Link
                    key={c.slug}
                    to={`/${c.slug}`}
                    className={`transition-colors duration-200 hover:text-white ${
                      c.slug === activeCity
                        ? 'text-white underline underline-offset-4 decoration-[var(--accent)]'
                        : 'text-white/60'
                    }`}
                  >
                    {c.name}
                  </Link>
                ))}
              </div>

              {isOwner && (
                <Link
                  to="/control-room"
                  className="h-[44px] px-5 rounded-full border border-[var(--hairline-dark)] bg-[var(--frame-raised)] text-white text-[13px] font-medium inline-flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Control Room</span>
                </Link>
              )}

              <Link
                to={`/${activeCity}/tickets`}
                className="h-[48px] px-6 rounded-full bg-[var(--accent)] hover:bg-[var(--accent-deep)] text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors duration-240 shrink-0"
              >
                <span>Get Tickets{ticketCount > 0 ? ` (${ticketCount})` : ''}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
