import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

interface EventTicketsModalProps {
  subtitle?: string;
  checkoutPath: string;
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
  checkoutPath,
}: EventTicketsModalProps) {
  const [rendered, setRendered] = useState(false);
  const [visible, setVisible] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const closeImmediately = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setVisible(false);
    setRendered(false);
    document.body.classList.remove('overflow-hidden');
  }, []);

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
          <Link
            to={checkoutPath}
            className="tickets-modal_payment-card"
            onClick={closeImmediately}
          >
            <div className="tickets-modal_payment-logos">
              <MoonPayIcon />
              <PhantomIcon />
              <MetaMaskIcon />
            </div>
            <h6 className="tickets-modal_payment-title">Pay with Crypto</h6>
            <p className="tickets-modal_payment-body">Processed by Paymento Commerce.</p>
          </Link>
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
