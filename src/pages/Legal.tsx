import React from 'react';
import { Link } from 'react-router-dom';
import { PRIVACY_CLAUSES, TERMS_CLAUSES } from '../data';
import { Section } from '../components/Section';

interface LegalProps {
  variant: 'terms' | 'privacy';
}

export function Legal({ variant }: LegalProps) {
  const isTerms = variant === 'terms';
  const title = isTerms ? 'Terms of Service' : 'Privacy Policy';
  const clauses = isTerms ? TERMS_CLAUSES : PRIVACY_CLAUSES;

  return (
    <Section dotted>
      <div className="max-w-[720px]">
        <p className="label-kicker text-[var(--ink-soft)] mb-3">Legal · Updated December 2026</p>
        <h1
          tabIndex={-1}
          className="text-[32px] sm:text-[40px] font-semibold tracking-[-0.02em] text-[var(--ink)]"
        >
          {title}
        </h1>
        <p className="mt-4 text-[15px] leading-[1.6] text-[var(--ink-soft)]">
          {isTerms
            ? 'Please review the conditions governing ticket issuance, venue conduct, and content rights across TOKEN2049 Dubai, New York, and Singapore.'
            : 'Summary of how delegate, newsletter, and enquiry information is collected, handled, and protected across TOKEN2049 properties.'}
        </p>

        <div className="mt-10 border-t border-[var(--hairline)]">
          {clauses.map((clause) => (
            <article key={clause.number} className="py-7 border-b border-[var(--hairline)]">
              <div className="flex items-baseline gap-4 mb-2.5">
                <span className="font-mono text-[12px] text-[var(--ink-soft)] tabular-nums shrink-0">
                  {clause.number}
                </span>
                <h2 className="text-[18px] font-semibold text-[var(--ink)]">{clause.title}</h2>
              </div>
              <p className="pl-0 sm:pl-9 text-[15px] leading-[1.65] text-[var(--ink-soft)]">
                {clause.body}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex items-center gap-6 text-[13px]">
          <Link
            to={isTerms ? '/privacy-policy' : '/terms-conditions'}
            className="text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)] transition-colors duration-200"
          >
            Read {isTerms ? 'Privacy Policy' : 'Terms of Service'}
          </Link>
          <Link
            to="/"
            className="text-[var(--ink-soft)] hover:text-[var(--accent)] transition-colors duration-200"
          >
            Back to country picker
          </Link>
        </div>
      </div>
    </Section>
  );
}
