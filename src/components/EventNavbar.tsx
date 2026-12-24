import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { CitySlug } from '../data';

export interface EventNavbarConfig {
  slug: CitySlug;
  logoSrc: string;
  logoAlt: string;
  reportPath: string;
  reportLabel: string;
  weekUrl: string;
}

interface EventNavbarProps {
  config: EventNavbarConfig;
}

export function EventNavbar({ config }: EventNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setIsScrolled(currentY > 24);
      if (currentY > 140 && currentY > lastScrollY.current + 6 && !menuOpen) {
        setIsHidden(true);
      } else if (currentY < lastScrollY.current - 6 || currentY <= 60) {
        setIsHidden(false);
      }
      lastScrollY.current = currentY;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const className = [
    'navbar-v2_component w-nav',
    isScrolled ? 'is-scrolled' : '',
    isHidden ? 'is-hidden' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <header className={className}>
      <div className={`navbar-v2_container is-${config.slug}`}>
        {/* Slot 1: Logo */}
        <div className="navbar-v2_logo-link">
          <Link
            to={`/${config.slug}`}
            aria-current="page"
            className="navbar-v2_logo-wrapper"
            onClick={() => setMenuOpen(false)}
          >
            <img
              src={config.logoSrc}
              alt={config.logoAlt}
              width={326}
              height={200}
              className="navbar-v2_logo"
            />
          </Link>
        </div>

        {/* Slot 2: Nav menu */}
        <nav
          aria-label="Primary navigation"
          className={`navbar-v2_menu${menuOpen ? ' is-open' : ''}`}
        >
          <div className="navbar-v2_menu-list">
            <Link
              to={`/${config.slug}/speakers`}
              className="navbar-v2_menu-link"
              onClick={() => setMenuOpen(false)}
            >
              speakers
            </Link>
            <Link
              to={`/${config.slug}/partners`}
              className="navbar-v2_menu-link"
              onClick={() => setMenuOpen(false)}
            >
              Partners
            </Link>
            <a
              href={config.weekUrl}
              target="_blank"
              rel="noreferrer"
              className="navbar-v2_menu-link"
              onClick={() => setMenuOpen(false)}
            >
              TOKEN2049 WEEK
            </a>
            <Link
              to={config.reportPath}
              className="navbar-v2_menu-link"
              onClick={() => setMenuOpen(false)}
            >
              {config.reportLabel}
            </Link>

            <div className="navbar-v2_mobile-button-wrapper">
              <Link
                to={`/${config.slug}/partners`}
                className="button-enchanced is-alternate"
                onClick={() => setMenuOpen(false)}
              >
                <span className="button-v2-label">Exhibit with us</span>
                <span className="button-v2-pulse" aria-hidden="true" />
              </Link>
              <button
                type="button"
                className="button-enchanced is-secondary get-tickets"
                onClick={() => setMenuOpen(false)}
              >
                <span className="button-v2-label">Get Tickets</span>
                <span className="button-v2-pulse" aria-hidden="true" />
              </button>
            </div>
          </div>

          <Link
            to="/"
            className="navbar-v2_global"
            onClick={() => setMenuOpen(false)}
          >
            <span>Token2049 global</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 32 32"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M10 6v2h12.59L6 24.59L7.41 26L24 9.41V22h2V6z" />
            </svg>
          </Link>
        </nav>

        {/* Slot 3: Desktop buttons + mobile hamburger */}
        <div className="navbar-v2_button-wrapper">
          <div className="navbar-v2_button-grid">
            <Link
              to={`/${config.slug}/partners`}
              className="button-enchanced is-alternate"
            >
              <span className="button-v2-label">Exhibit with us</span>
              <span className="button-v2-pulse" aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="button-enchanced is-secondary get-tickets"
            >
              <span className="button-v2-label">Get Tickets</span>
              <span className="button-v2-pulse" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="navbar2_menu-button"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
