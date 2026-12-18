import React from 'react';

interface MarqueeProps {
  children: React.ReactNode;
  slow?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function Marquee({ children, slow = false, className = '', ariaLabel }: MarqueeProps) {
  return (
    <div
      className={`marquee-wrapper overflow-hidden w-full select-none ${className}`}
      aria-label={ariaLabel}
    >
      <div className={slow ? 'marquee-track-slow' : 'marquee-track'}>
        <div className="flex items-center shrink-0">{children}</div>
        <div className="flex items-center shrink-0" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
