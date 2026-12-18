import React from 'react';
import { PartnerLogo } from '../data';
import { SmartImage } from './SmartImage';

interface LogoWallProps {
  logos: PartnerLogo[];
  columnsClass?: string;
  className?: string;
}

export function LogoWall({
  logos,
  columnsClass = 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6',
  className = '',
}: LogoWallProps) {
  return (
    <div
      className={`grid ${columnsClass} border-t border-l border-[var(--hairline)] ${className}`}
    >
      {logos.map((logo) => (
        <div
          key={logo.name}
          className="group flex items-center justify-center h-[88px] sm:h-[96px] px-5 border-r border-b border-[var(--hairline)] bg-[var(--canvas)] hover:bg-[rgba(0,0,0,0.05)] transition-colors duration-280"
        >
          <SmartImage
            src={logo.url}
            alt={logo.name}
            loading="lazy"
            width={132}
            height={36}
            fallbackLabel={logo.name}
            className="max-h-[28px] max-w-[124px] w-auto h-auto object-contain brightness-0 grayscale opacity-60 transition-all duration-280 group-hover:opacity-100"
          />
        </div>
      ))}
    </div>
  );
}
