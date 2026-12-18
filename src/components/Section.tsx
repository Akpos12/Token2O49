import React from 'react';

interface SectionProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  dotted?: boolean;
  bordered?: boolean;
  id?: string;
}

export function Section({
  children,
  className = '',
  innerClassName = '',
  dotted = false,
  bordered = false,
  id,
}: SectionProps) {
  return (
    <section
      id={id}
      className={`relative overflow-x-clip bg-[var(--canvas)] text-[var(--ink)] py-[48px] lg:py-[80px] ${
        bordered ? 'border-t border-[var(--hairline)]' : ''
      } ${className}`}
    >
      {dotted && (
        <svg
          aria-hidden="true"
          viewBox="0 0 280 420"
          className="deco-dots-bleed absolute top-0 -right-12 w-[240px] lg:w-[280px] h-full"
          preserveAspectRatio="xMaxYMin slice"
        >
          <defs>
            <pattern id="warm-dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="4" cy="4" r="2.2" fill="#1459FF" />
            </pattern>
          </defs>
          <rect width="280" height="420" fill="url(#warm-dot-grid)" />
        </svg>
      )}
      <div className={`site-container relative z-10 ${innerClassName}`}>{children}</div>
    </section>
  );
}
