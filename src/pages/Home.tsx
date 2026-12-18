import React from 'react';
import { DesktopGateway } from '../components/DesktopGateway';
import { MobileGateway } from '../components/MobileGateway';

export function Home() {
  return (
    <div className="picker-wrap w-full bg-[var(--frame)] text-[var(--ink-invert)]">
      <h1 className="sr-only">TOKEN2049 — Choose your destination</h1>

      {/* 3-city gateway hero */}
      <DesktopGateway />
      <MobileGateway />
    </div>
  );
}
