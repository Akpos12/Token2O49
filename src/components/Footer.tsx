import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { ASSETS, SOCIAL_LINKS } from '../data';
import { SmartImage } from './SmartImage';

const NEWSLETTER_KEY = 'token2049_newsletter_email';

function SocialGlyph({ name }: { name: string }) {
  switch (name) {
    case 'X':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case 'Instagram':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
        </svg>
      );
    case 'YouTube':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />
        </svg>
      );
    case 'LinkedIn':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A1.97 1.97 0 1 0 5.25 7.44 1.97 1.97 0 0 0 5.25 3.5ZM20.44 13.02C20.44 9.75 18.69 8.22 16.36 8.22C14.48 8.22 13.64 9.25 13.17 9.98V8.5H9.8C9.84 9.48 9.8 19.5 9.8 19.5H13.17V13.36C13.17 13.02 13.2 12.69 13.3 12.45C13.57 11.78 14.18 11.09 15.22 11.09C16.57 11.09 17.07 12.12 17.07 13.63V19.5H20.44V13.02Z" />
        </svg>
      );
    case 'Telegram':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M21.9 4.6c.2-.9-.6-1.6-1.4-1.3L2.8 10.2c-1 .4-.9 1.8.1 2.1l4.5 1.4 1.7 5.3c.3.9 1.4 1.1 2 .4l2.5-2.7 4.7 3.5c.8.6 1.9.1 2.1-.8l1.5-14.8ZM8.7 13.3l9.2-5.8-7.4 7.2-.3 3.2-1.5-4.6Z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <circle cx="8" cy="12" r="3.4" />
          <circle cx="16" cy="12" r="3.4" />
        </svg>
      );
  }
}

interface FooterProps {
  citySlug?: 'dubai' | 'new-york' | 'singapore';
}

export function Footer({ citySlug }: FooterProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);
  const navigate = useNavigate();
  const tapStateRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });

  const cityLabel =
    citySlug === 'dubai'
      ? 'Dubai'
      : citySlug === 'new-york'
        ? 'New York'
        : citySlug === 'singapore'
          ? 'Singapore'
          : null;

  const handleCopyrightTap = () => {
    const now = Date.now();
    const state = tapStateRef.current;
    if (now - state.lastAt > 2500) {
      state.count = 1;
    } else {
      state.count += 1;
    }
    state.lastAt = now;
    if (state.count >= 5) {
      state.count = 0;
      navigate('/control-room');
    }
  };

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(NEWSLETTER_KEY);
      if (saved) setSubscribedEmail(saved);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!isValid) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubscribedEmail(trimmed);
    setEmail('');
    try {
      window.localStorage.setItem(NEWSLETTER_KEY, trimmed);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <footer className="bg-[var(--frame)] text-[var(--ink-invert)]">
      <div className="site-container py-[48px] lg:py-[72px]">
        {/* Top row: Socials + Newsletter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-[44px] lg:pb-[64px] border-b border-[var(--hairline-dark)]">
          {/* Social links */}
          <div className="lg:col-span-5">
            <p className="label-kicker text-white/60 mb-4">Stay connected</p>
            <div className="flex flex-wrap items-center gap-2.5">
              {SOCIAL_LINKS.map((item) => {
                const handleLabel =
                  item.name === 'X'
                    ? 'X/Twitter Handle'
                    : item.name === 'Flickr'
                      ? 'Flicker Handle'
                      : item.name === 'YouTube'
                        ? 'Youtube Handle'
                        : item.name === 'LinkedIn'
                          ? 'Linkedin Handle'
                          : `${item.name} Handle`;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={handleLabel}
                    className="w-[36px] h-[36px] rounded-[8px] border border-[var(--hairline-dark)] bg-[var(--frame-raised)] text-white flex items-center justify-center opacity-75 hover:opacity-100 hover:text-[var(--accent)] transition-all duration-200"
                  >
                    <SocialGlyph name={item.name} />
                    <span className="sr-only">{handleLabel}</span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-7">
            <p className="label-kicker text-white/60 mb-4">Sign-up for updates</p>
            {subscribedEmail ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b border-[var(--hairline-dark)]"
              >
                <p className="inline-flex items-center gap-2 text-[15px] text-white">
                  <Check className="w-4 h-4 text-[var(--accent-light)] shrink-0" aria-hidden="true" />
                  <span>
                    Thank you! Email submitted for <span className="text-white/70">{subscribedEmail}</span>.
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubscribedEmail(null);
                    try {
                      window.localStorage.removeItem(NEWSLETTER_KEY);
                    } catch {
                      // ignore
                    }
                  }}
                  className="label-kicker text-white/60 hover:text-[var(--accent)] cursor-pointer shrink-0 transition-colors duration-200"
                >
                  Change email
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                  <div className="flex-1 min-w-0">
                    <label htmlFor="footer-newsletter-email" className="sr-only">
                      Email address
                    </label>
                    <input
                      id="footer-newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Your Email Here"
                      autoComplete="email"
                      className="w-full bg-transparent border-0 border-b border-[var(--hairline-dark)] focus:border-white py-2.5 text-[15px] text-white placeholder:text-white/40 transition-colors duration-200"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 h-[44px] text-[12px] font-medium uppercase tracking-[0.08em] text-white border border-[var(--hairline-dark)] rounded-full hover:bg-[var(--accent)] hover:border-transparent transition-colors duration-240 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Subscribe</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                {error && (
                  <p role="alert" className="mt-2.5 text-[13px] text-[var(--ink-invert)] opacity-85">
                    {error}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Bottom row: wordmark + copyright + two link columns */}
        <div className="pt-[36px] lg:pt-[48px] grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-6 flex flex-col justify-between gap-6">
            <Link
              to={citySlug ? `/${citySlug}` : '/'}
              aria-label={cityLabel ? `TOKEN2049 ${cityLabel}` : 'TOKEN2049 Home'}
              className="inline-flex items-center gap-3 w-fit"
            >
              <SmartImage
                src={ASSETS.logo}
                alt="TOKEN2049"
                loading="lazy"
                width={150}
                height={19}
                fallbackLabel="TOKEN2049"
                className="h-[19px] w-auto brightness-0 invert"
              />
              {cityLabel && (
                <span className="text-[12px] uppercase tracking-[0.14em] text-white/65 border-l border-white/25 pl-3">
                  {cityLabel}
                </span>
              )}
            </Link>
            <div
              className="text-[13px] text-white/60 leading-[1.6] select-none"
              onClick={handleCopyrightTap}
            >
              <p>© 2026 TOKEN2049</p>
              <p>All rights reserved.</p>
            </div>
          </div>

          {citySlug ? (
            <>
              <div className="md:col-span-3">
                <ul className="space-y-2.5 text-[14px]">
                  <li>
                    <Link
                      to={`/${citySlug}/speakers`}
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      Speakers
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={`/${citySlug}/partners`}
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      Sponsors
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={`/${citySlug}/media`}
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      Media
                    </Link>
                  </li>
                  <li>
                    <Link
                      to={`/${citySlug}/reports/2025-report`}
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      2025 Report
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/terms-conditions"
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      Terms &amp; Conditions
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/privacy-policy"
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      Privacy Policy
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-3">
                <ul className="space-y-2.5 text-[14px]">
                  <li>
                    <Link
                      to="/"
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      TOKEN2049 Global
                    </Link>
                  </li>
                  {citySlug !== 'singapore' && (
                    <li>
                      <Link
                        to="/singapore"
                        className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                      >
                        TOKEN2049 Singapore
                      </Link>
                    </li>
                  )}
                  {citySlug !== 'dubai' && (
                    <li>
                      <Link
                        to="/dubai"
                        className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                      >
                        TOKEN2049 Dubai
                      </Link>
                    </li>
                  )}
                  {citySlug !== 'new-york' && (
                    <li>
                      <Link
                        to="/new-york"
                        className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                      >
                        TOKEN2049 New York
                      </Link>
                    </li>
                  )}
                  <li>
                    <Link
                      to={`/${citySlug}/brand-kit`}
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      Brand Kit
                    </Link>
                  </li>
                  <li>
                    <a
                      href="mailto:info@token2049.com"
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      Contact us
                    </a>
                  </li>
                  <li className="pt-1">
                    <a
                      href="mailto:careers@token2049.com"
                      className="label-kicker text-white/60 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      Careers
                    </a>
                  </li>
                </ul>
              </div>
            </>
          ) : (
            <>
              <div className="md:col-span-3">
                <ul className="space-y-2.5 text-[14px]">
                  <li>
                    <a
                      href="mailto:info@token2049.com"
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      Contact us
                    </a>
                  </li>
                  <li>
                    <Link
                      to="/terms-conditions"
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      Terms &amp; Conditions
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/privacy-policy"
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/mobile-app"
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      Mobile App
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-3">
                <ul className="space-y-2.5 text-[14px]">
                  <li>
                    <Link
                      to="/"
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      TOKEN2049 Global
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/singapore"
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      TOKEN2049 Singapore
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/dubai"
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      TOKEN2049 Dubai
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/new-york"
                      className="text-white/75 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      TOKEN2049 New York
                    </Link>
                  </li>
                  <li className="pt-1">
                    <a
                      href="mailto:careers@token2049.com"
                      className="label-kicker text-white/60 hover:text-[var(--accent)] transition-colors duration-200"
                    >
                      CAREERS
                    </a>
                  </li>
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
