import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { CITIES, CityInfo, PARTNER_LOGOS, SPONSORSHIP_TIERS } from '../data';
import { Section } from '../components/Section';
import { Reveal } from '../components/Reveal';
import { LogoWall } from '../components/LogoWall';
import { Accordion } from '../components/Accordion';
import { Button } from '../components/Button';

interface PartnersProps {
  city: CityInfo;
}

const BUDGET_OPTIONS = ['Under $25k', '$25k–$75k', '$75k–$200k', '$200k+'];

const BUDGET_DEPOSIT_MAP: Record<string, string> = {
  'Under $25k': '10000',
  '$25k–$75k': '25000',
  '$75k–$200k': '75000',
  '$200k+': '200000',
};

export function Partners({ city }: PartnersProps) {
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [budget, setBudget] = useState('');
  const [errors, setErrors] = useState<{ company?: string; email?: string; budget?: string }>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { company?: string; email?: string; budget?: string } = {};
    if (company.trim().length < 2) {
      nextErrors.company = 'Please enter your company or project name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid work email address.';
    }
    if (!budget) {
      nextErrors.budget = 'Please select an estimated sponsorship budget.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitted(true);
  };

  const tierAccordionItems = SPONSORSHIP_TIERS.map((tier) => ({
    id: tier.id,
    title: tier.name,
    meta: tier.investment,
    content: tier.deliverables,
  }));

  return (
    <div>
      <Section className="pb-[24px] lg:pb-[36px]" dotted>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="label-kicker text-[var(--ink-soft)] mb-3">
              TOKEN2049 {city.name} · {city.dates}
            </p>
            <h1
              tabIndex={-1}
              className="text-[32px] sm:text-[40px] font-semibold tracking-[-0.02em] text-[var(--ink)]"
            >
              Partners
            </h1>
            <p className="mt-3 text-[15px] text-[var(--ink-soft)] max-w-[60ch]">
              Sponsor stages, host custom exhibition pavilions, and connect directly with{' '}
              {city.stats.attendees} decision-makers in {city.name}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CITIES.map((c) => {
              const active = c.slug === city.slug;
              return (
                <Link
                  key={c.slug}
                  to={`/${c.slug}/partners`}
                  className={`filter-chip px-3.5 py-2 rounded-[4px] text-[11px] font-semibold uppercase tracking-[0.12em] whitespace-nowrap ${
                    active ? 'filter-chip-active' : ''
                  }`}
                >
                  {c.name}
                </Link>
              );
            })}
          </div>
        </div>
      </Section>

      {/* Two-column layout: 10-logo grid + enquiry form */}
      <Section className="pt-0 lg:pt-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="label-kicker text-[var(--ink-soft)] mb-4">
                Featured ecosystem partners
              </p>
              <LogoWall
                logos={PARTNER_LOGOS.slice(0, 10)}
                columnsClass="grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2"
              />
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={80}>
              <div className="p-6 sm:p-8 rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)]">
                <p className="label-kicker text-[var(--ink-soft)] mb-2">Partnership enquiry</p>
                <h2 className="text-[24px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)] mb-6">
                  Request the {city.name} prospectus
                </h2>

                {submitted ? (
                  <div role="status" aria-live="polite" className="py-6 space-y-4">
                    <div className="w-11 h-11 rounded-full bg-[var(--frame)] flex items-center justify-center">
                      <Check className="w-5 h-5 text-[var(--accent-light)]" aria-hidden="true" />
                    </div>
                    <h3 className="text-[18px] font-semibold text-[var(--ink)]">Enquiry received</h3>
                    <p className="text-[14px] leading-[1.6] text-[var(--ink-soft)]">
                      Thank you, <span className="text-[var(--ink)] font-medium">{company}</span>. Our
                      partnerships team has logged your {budget} request for TOKEN2049 {city.name} and
                      will follow up at <span className="text-[var(--ink)] font-medium">{email}</span>{' '}
                      within one business day.
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Button
                        variant="primary"
                        size="sm"
                        to={`/payments?kind=sponsorship&city=${city.slug}&title=${encodeURIComponent(`TOKEN2049 ${city.name} Sponsorship (${budget})`)}&amount=${BUDGET_DEPOSIT_MAP[budget] || '25000'}&company=${encodeURIComponent(company)}&email=${encodeURIComponent(email)}`}
                      >
                        Generate crypto payment link
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setSubmitted(false);
                          setCompany('');
                          setEmail('');
                          setBudget('');
                        }}
                      >
                        Submit another enquiry
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <div>
                      <label
                        htmlFor="partner-company"
                        className="block label-kicker text-[var(--ink)] mb-2"
                      >
                        Company name
                      </label>
                      <input
                        id="partner-company"
                        type="text"
                        value={company}
                        onChange={(e) => {
                          setCompany(e.target.value);
                          if (errors.company) setErrors((p) => ({ ...p, company: undefined }));
                        }}
                        placeholder="Acme Protocol"
                        className="w-full px-3.5 py-2.5 rounded-[4px] bg-[var(--canvas)] border border-[var(--hairline)] focus:border-[var(--focus)] text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-soft)]/70 transition-colors duration-200"
                      />
                      {errors.company && (
                        <p role="alert" className="mt-1.5 text-[12px] text-[#FC3838]">
                          {errors.company}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="partner-email"
                        className="block label-kicker text-[var(--ink)] mb-2"
                      >
                        Work email
                      </label>
                      <input
                        id="partner-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                        }}
                        placeholder="partnerships@company.com"
                        className="w-full px-3.5 py-2.5 rounded-[4px] bg-[var(--canvas)] border border-[var(--hairline)] focus:border-[var(--focus)] text-[15px] text-[var(--ink)] placeholder:text-[var(--ink-soft)]/70 transition-colors duration-200"
                      />
                      {errors.email && (
                        <p role="alert" className="mt-1.5 text-[12px] text-[#FC3838]">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="partner-budget"
                        className="block label-kicker text-[var(--ink)] mb-2"
                      >
                        Estimated budget
                      </label>
                      <select
                        id="partner-budget"
                        value={budget}
                        onChange={(e) => {
                          setBudget(e.target.value);
                          if (errors.budget) setErrors((p) => ({ ...p, budget: undefined }));
                        }}
                        className="w-full px-3.5 py-2.5 rounded-[4px] bg-[var(--canvas)] border border-[var(--hairline)] focus:border-[var(--focus)] text-[15px] text-[var(--ink)] transition-colors duration-200"
                      >
                        <option value="" className="bg-[var(--canvas)] text-[var(--ink-soft)]">
                          Select a range
                        </option>
                        {BUDGET_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-[var(--canvas)] text-[var(--ink)]">
                            {opt}
                          </option>
                        ))}
                      </select>
                      {errors.budget && (
                        <p role="alert" className="mt-1.5 text-[12px] text-[#FC3838]">
                          {errors.budget}
                        </p>
                      )}
                    </div>

                    <div className="pt-2">
                      <Button variant="primary" size="lg" type="submit" className="w-full">
                        Submit enquiry
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </Section>

      {/* Sponsorship tiers accordion */}
      <Section bordered>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="label-kicker text-[var(--ink-soft)] mb-3">Packages</p>
              <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
                Sponsorship tiers
              </h2>
              <p className="mt-4 text-[14px] leading-[1.6] text-[var(--ink-soft)]">
                Custom builds, stage takeovers, and private meeting suites can be tailored to your
                launch timeline. Settle sponsor deposits directly via zero-KYC crypto payment links.
              </p>
              <div className="mt-5">
                <Button
                  variant="secondary"
                  size="sm"
                  to={`/payments?kind=sponsorship&city=${city.slug}&title=${encodeURIComponent(`TOKEN2049 ${city.name} Sponsorship Deposit`)}&amount=25000`}
                >
                  Create sponsor payment link
                </Button>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <Reveal delay={80}>
              <Accordion items={tierAccordionItems} defaultOpenId="title" />
            </Reveal>
          </div>
        </div>
      </Section>
    </div>
  );
}
