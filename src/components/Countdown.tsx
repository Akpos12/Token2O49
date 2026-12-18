import React, { useEffect, useState } from 'react';

interface CountdownProps {
  targetIso: string;
  label?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(targetIso: string): TimeLeft {
  const target = new Date(targetIso).getTime();
  const diff = Math.max(0, target - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function Countdown({ targetIso, label }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft(targetIso));

  useEffect(() => {
    setTimeLeft(computeTimeLeft(targetIso));
    const timer = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(targetIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

  const segments = [
    { value: String(timeLeft.days).padStart(2, '0'), unit: 'Days' },
    { value: String(timeLeft.hours).padStart(2, '0'), unit: 'Hrs' },
    { value: String(timeLeft.minutes).padStart(2, '0'), unit: 'Min' },
    { value: String(timeLeft.seconds).padStart(2, '0'), unit: 'Sec' },
  ];

  return (
    <div aria-label={label || 'Countdown to event start'} className="flex flex-col gap-2">
      {label && (
        <span className="label-kicker text-white/60">{label}</span>
      )}
      <div className="inline-flex items-baseline gap-4 sm:gap-6">
        {segments.map((seg, i) => (
          <div key={seg.unit} className="flex items-baseline gap-4 sm:gap-6">
            <div className="flex flex-col items-start">
              <span className="text-[22px] sm:text-[28px] font-semibold text-white leading-none tabular-nums tracking-[-0.02em]">
                {seg.value}
              </span>
              <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white/55">
                {seg.unit}
              </span>
            </div>
            {i < segments.length - 1 && (
              <span className="text-white/25 text-[18px] leading-none select-none" aria-hidden="true">
                :
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
