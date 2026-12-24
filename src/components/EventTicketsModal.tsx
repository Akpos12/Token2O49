import React, { useEffect, useRef, useState } from 'react';

interface EventTicketsModalProps {
  subtitle?: string;
  usdCheckoutUrl: string;
  cryptoCheckoutUrl: string;
}

function VisaLogo() {
  return (
    <svg width="35" height="24" viewBox="0 0 35 24" fill="none" aria-label="Visa">
      <rect x="0.5" y="0.5" width="34" height="23" rx="3.5" fill="#FFFFFF" stroke="#D8E1F0" />
      <path
        d="M14.3 15.8L15.8 8.2H18.1L16.6 15.8H14.3ZM23.4 8.4C22.9 8.2 22.2 8 21.3 8C19 8 17.4 9.2 17.4 10.9C17.4 12.1 18.5 12.8 19.4 13.3C20.3 13.7 20.6 14 20.6 14.4C20.6 15 19.8 15.2 19.1 15.2C18.1 15.2 17.6 15.1 16.8 14.7L16.5 14.6L16.1 16.8C16.7 17.1 17.7 17.3 18.8 17.3C21.2 17.3 22.8 16.1 22.8 14.3C22.8 13.3 22.2 12.5 20.8 11.9C20 11.5 19.5 11.2 19.5 10.7C19.5 10.3 20 9.9 21 9.9C21.8 9.9 22.4 10.1 22.9 10.3L23.1 10.4L23.4 8.4ZM27.6 8.2H25.8C25.2 8.2 24.8 8.4 24.6 8.9L21.3 15.8H23.7L24.2 14.5H27.1L27.4 15.8H29.5L27.6 8.2ZM24.9 12.7C25.1 12.2 25.8 10.3 25.8 10.3C25.8 10.3 26 9.8 26.1 9.5L26.3 10.2C26.3 10.2 26.7 12.2 26.8 12.7H24.9ZM12.3 8.2L10 13.4L9.8 12.2C9.4 10.8 8 9.3 6.5 8.6L8.6 15.8H11L14.7 8.2H12.3Z"
        fill="#1A1F71"
      />
      <path d="M8.1 8.2H4.3L4.3 8.4C7.2 9.1 9.1 10.9 9.8 12.2L9 8.9C8.9 8.4 8.5 8.2 8.1 8.2Z" fill="#F9A51A" />
    </svg>
  );
}

function AmexLogo() {
  return (
    <svg width="35" height="24" viewBox="0 0 35 24" fill="none" aria-label="American Express">
      <rect width="35" height="24" rx="4" fill="#2E77BC" />
      <text
        x="17.5"
        y="15"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="8.5"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, sans-serif"
        letterSpacing="0.04em"
      >
        AMEX
      </text>
    </svg>
  );
}

function MaestroLogo() {
  return (
    <svg width="35" height="24" viewBox="0 0 35 24" fill="none" aria-label="Maestro">
      <rect x="0.5" y="0.5" width="34" height="23" rx="3.5" fill="#FFFFFF" stroke="#D8E1F0" />
      <circle cx="14" cy="12" r="6.5" fill="#EB001B" />
      <circle cx="21" cy="12" r="6.5" fill="#0099DF" fillOpacity="0.88" />
    </svg>
  );
}

function MetaMaskIcon() {
  return (
    <span className="w-9 h-9 rounded-full bg-[#FBECE1] flex items-center justify-center shrink-0">
      <svg viewBox="0 0 36 36" width="24" height="24" fill="none" aria-hidden="true">
        <path d="M29.4 6.5L19.6 13.7L21.4 9.5L29.4 6.5Z" fill="#E17726" />
        <path d="M6.6 6.5L16.3 13.8L14.6 9.5L6.6 6.5Z" fill="#E27625" />
        <path d="M25.9 23.1L23.3 27.1L28.8 28.6L30.4 23.2L25.9 23.1Z" fill="#E27625" />
        <path d="M5.6 23.2L7.2 28.6L12.7 27.1L10.1 23.1L5.6 23.2Z" fill="#E27625" />
        <path d="M12.4 16.4L10.9 18.7L16.3 18.9L16.1 13.1L12.4 16.4Z" fill="#E27625" />
        <path d="M23.6 16.4L19.8 13L19.7 18.9L25.1 18.7L23.6 16.4Z" fill="#E27625" />
        <path d="M28.7 17.9L23.6 16.4L25.1 18.7L22.9 23.3L25.9 23.2H30.4L28.7 17.9Z" fill="#F5841F" />
        <path d="M12.4 16.4L7.3 17.9L5.6 23.2H10.1L13.1 23.3L10.9 18.7L12.4 16.4Z" fill="#F5841F" />
        <path d="M19.7 18.9L20 13.4L21.4 9.5H14.6L16 13.4L16.3 18.9L16.5 20.8V24.9H19.5V20.8L19.7 18.9Z" fill="#F5841F" />
        <path d="M15.9 21.8L13.1 21L15.1 20.1L15.9 21.8Z" fill="#233447" />
        <path d="M20.1 21.8L20.9 20.1L22.9 21L20.1 21.8Z" fill="#233447" />
        <path d="M19.9 25.2L19.5 24.9H16.5L16.1 25.2L15.7 27.7L16 27.4H20L20.3 27.7L19.9 25.2Z" fill="#161616" />
      </svg>
    </span>
  );
}

function MoonPayIcon() {
  return (
    <span className="w-9 h-9 rounded-full bg-[#7D00FF] flex items-center justify-center shrink-0">
      <svg viewBox="0 0 36 36" width="36" height="36" fill="none" aria-hidden="true">
        <circle cx="15.4" cy="20.4" r="6.4" fill="#FFFFFF" />
        <circle cx="24" cy="11.6" r="2.8" fill="#FFFFFF" />
      </svg>
    </span>
  );
}

function PhantomIcon() {
  return (
    <span className="w-9 h-9 rounded-full bg-[#534BB1] flex items-center justify-center shrink-0">
      <svg viewBox="0 0 36 36" width="22" height="22" fill="none" aria-hidden="true">
        <path
          d="M27.8 18.9C27.2 22.5 23.9 26.7 19.1 26.7C17.8 26.7 17.1 26.1 17 25.3C16.9 26.1 15.6 26.9 13.7 26.9C10.1 26.9 8.2 24.4 8.2 20.9C8.2 14.6 13.2 9.4 19.7 9.4C24.7 9.4 28.4 12.9 28 17.5C28 18 27.9 18.4 27.8 18.9Z"
          fill="#FFFFFF"
        />
        <ellipse cx="14.5" cy="17.3" rx="1.35" ry="2.05" fill="#534BB1" />
        <ellipse cx="19.1" cy="17.3" rx="1.35" ry="2.05" fill="#534BB1" />
      </svg>
    </span>
  );
}

export function EventTicketsModal({
  subtitle = 'Super Early Bird tickets now available for a limited time',
  usdCheckoutUrl,
  cryptoCheckoutUrl,
}: EventTicketsModalProps) {
  const [rendered, setRendered] = useState(false);
  const [visible, setVisible] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const openModal = () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setRendered(true);
      document.body.classList.add('overflow-hidden');
      window.requestAnimationFrame(() => {
        setVisible(true);
      });
    };

    const closeModal = () => {
      setVisible(false);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      closeTimerRef.current = window.setTimeout(() => {
        setRendered(false);
        document.body.classList.remove('overflow-hidden');
        closeTimerRef.current = null;
      }, 250);
    };

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('.get-tickets')) {
        e.preventDefault();
        openModal();
        return;
      }
      if (
        target.closest('.tickets-modal_close-button') ||
        target.classList.contains('tickets-modal_background')
      ) {
        closeModal();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKeyDown);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      document.body.classList.remove('overflow-hidden');
    };
  }, []);

  return (
    <div
      id="tickets-modal"
      data-tickets-modal="component"
      className={`tickets-modal_component${visible ? ' is-visible' : ''}`}
      hidden={!rendered}
      aria-hidden={!visible}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tickets-modal-heading"
    >
      <div className="tickets-modal_background" />
      <div className="tickets-modal">
        <h5 id="tickets-modal-heading" className="heading-style-h5">
          GET YOUR TICKET NOW
        </h5>
        <div className="spacer-xsmall" />
        <p className="text-size-regular text-color-cyan-blue">{subtitle}</p>
        <div className="tickets-modal_divider" />
        <div className="tickets-modal_grid">
          <a
            href={usdCheckoutUrl}
            target="_blank"
            rel="noreferrer"
            className="tickets-modal_payment-card"
          >
            <div className="tickets-modal_payment-logos">
              <VisaLogo />
              <AmexLogo />
              <MaestroLogo />
            </div>
            <h6 className="tickets-modal_payment-title">pay with usd</h6>
            <p className="tickets-modal_payment-body">Pay with your preferred credit card.</p>
          </a>
          <a
            href={cryptoCheckoutUrl}
            target="_blank"
            rel="noreferrer"
            className="tickets-modal_payment-card"
          >
            <div className="tickets-modal_payment-logos">
              <MetaMaskIcon />
              <MoonPayIcon />
              <PhantomIcon />
            </div>
            <h6 className="tickets-modal_payment-title">Pay with Crypto</h6>
            <p className="tickets-modal_payment-body">Processed by MoonPay Commerce.</p>
          </a>
        </div>
        <button
          type="button"
          className="tickets-modal_close-button"
          aria-label="Close tickets modal"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </div>
  );
}
