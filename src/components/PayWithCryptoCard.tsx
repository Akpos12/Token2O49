import React from 'react';

interface PayWithCryptoCardProps {
  selected?: boolean;
  onClick?: () => void;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

function MetaMaskBadge() {
  return (
    <span
      className="w-9 h-9 rounded-full bg-[#FBECE1] flex items-center justify-center shrink-0"
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="w-[24px] h-[24px]" fill="none">
        {/* Ears */}
        <path d="M29.4 6.5L19.6 13.7L21.4 9.5L29.4 6.5Z" fill="#E17726" />
        <path d="M6.6 6.5L16.3 13.8L14.6 9.5L6.6 6.5Z" fill="#E27625" />
        {/* Side cheeks */}
        <path d="M25.9 23.1L23.3 27.1L28.8 28.6L30.4 23.2L25.9 23.1Z" fill="#E27625" />
        <path d="M5.6 23.2L7.2 28.6L12.7 27.1L10.1 23.1L5.6 23.2Z" fill="#E27625" />
        {/* Mid face */}
        <path d="M12.4 16.4L10.9 18.7L16.3 18.9L16.1 13.1L12.4 16.4Z" fill="#E27625" />
        <path d="M23.6 16.4L19.8 13L19.7 18.9L25.1 18.7L23.6 16.4Z" fill="#E27625" />
        {/* Lower cheeks */}
        <path d="M12.7 27.1L16 25.5L13.1 23.3L12.7 27.1Z" fill="#E27625" />
        <path d="M20 25.5L23.3 27.1L22.9 23.3L20 25.5Z" fill="#E27625" />
        {/* Jaw highlight */}
        <path d="M23.3 27.1L20 25.5L20.3 27.7L20.2 28.6L23.3 27.1Z" fill="#D5BFB2" />
        <path d="M12.7 27.1L15.8 28.6L15.7 27.7L16 25.5L12.7 27.1Z" fill="#D5BFB2" />
        {/* Eyes */}
        <path d="M15.9 21.8L13.1 21L15.1 20.1L15.9 21.8Z" fill="#233447" />
        <path d="M20.1 21.8L20.9 20.1L22.9 21L20.1 21.8Z" fill="#233447" />
        {/* Upper snout */}
        <path d="M12.7 27.1L13.1 23.1L10.1 23.2L12.7 27.1Z" fill="#CC6228" />
        <path d="M22.9 23.1L23.3 27.1L25.9 23.2L22.9 23.1Z" fill="#CC6228" />
        <path d="M25.1 18.7L19.7 18.9L20.1 21.8L20.9 20.1L22.9 21L25.1 18.7Z" fill="#CC6228" />
        <path d="M13.1 21L15.1 20.1L15.9 21.8L16.3 18.9L10.9 18.7L13.1 21Z" fill="#CC6228" />
        {/* Nose & bridge */}
        <path d="M10.9 18.7L13.1 23.3L13 21L10.9 18.7Z" fill="#E27525" />
        <path d="M23 21L22.9 23.3L25.1 18.7L23 21Z" fill="#E27525" />
        <path d="M16.3 18.9L15.9 21.8L16.5 24.9L16.7 20.8L16.3 18.9Z" fill="#E27525" />
        <path d="M19.7 18.9L19.3 20.8L19.5 24.9L20.1 21.8L19.7 18.9Z" fill="#E27525" />
        <path d="M20.1 21.8L19.5 24.9L19.9 25.2L22.9 23.3L23 21L20.1 21.8Z" fill="#F5841F" />
        <path d="M13.1 21L13.1 23.3L16.1 25.2L16.5 24.9L15.9 21.8L13.1 21Z" fill="#F5841F" />
        {/* Chin */}
        <path d="M20.2 28.6L20.3 27.7L20 27.4H16L15.7 27.7L15.8 28.6L12.7 27.1L13.8 28L16 29.5H20L22.2 28L23.3 27.1L20.2 28.6Z" fill="#C0AC9D" />
        <path d="M19.9 25.2L19.5 24.9H16.5L16.1 25.2L15.7 27.7L16 27.4H20L20.3 27.7L19.9 25.2Z" fill="#161616" />
        {/* Forehead */}
        <path d="M29.8 14.2L30.6 10.2L29.4 6.5L20 13.4L23.6 16.4L28.7 17.9L29.8 16.6L29.3 16.3L30.1 15.6L29.5 15.1L30.2 14.6L29.8 14.2Z" fill="#763E1A" />
        <path d="M5.4 10.2L6.2 14.2L5.8 14.6L6.5 15.1L5.9 15.6L6.7 16.3L6.2 16.6L7.3 17.9L12.4 16.4L16 13.4L6.6 6.5L5.4 10.2Z" fill="#763E1A" />
        <path d="M28.7 17.9L23.6 16.4L25.1 18.7L22.9 23.3L25.9 23.2H30.4L28.7 17.9Z" fill="#F5841F" />
        <path d="M12.4 16.4L7.3 17.9L5.6 23.2H10.1L13.1 23.3L10.9 18.7L12.4 16.4Z" fill="#F5841F" />
        <path d="M19.7 18.9L20 13.4L21.4 9.5H14.6L16 13.4L16.3 18.9L16.5 20.8V24.9H19.5V20.8L19.7 18.9Z" fill="#F5841F" />
      </svg>
    </span>
  );
}

function PaymentoBadge() {
  return (
    <span
      className="w-9 h-9 rounded-full bg-[#7D00FF] flex items-center justify-center shrink-0"
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="w-[22px] h-[22px]" fill="none">
        {/* Stylized Paymento geometric P mark */}
        <path
          d="M11 26V11.5C11 10.67 11.67 10 12.5 10H19.2C23.15 10 26 12.62 26 16.25C26 19.88 23.15 22.5 19.2 22.5H15.2V26C15.2 26.83 14.53 27.5 13.7 27.5H12.5C11.67 27.5 11 26.83 11 26ZM15.2 14V18.5H19C20.68 18.5 21.8 17.6 21.8 16.25C21.8 14.9 20.68 14 19 14H15.2Z"
          fill="#FFFFFF"
        />
        <circle cx="24.5" cy="9.5" r="2.75" fill="#FFFFFF" />
      </svg>
    </span>
  );
}

function PhantomBadge() {
  return (
    <span
      className="w-9 h-9 rounded-full bg-[#534BB1] flex items-center justify-center shrink-0"
      aria-hidden="true"
    >
      <svg viewBox="0 0 36 36" className="w-[22px] h-[22px]" fill="none">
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

export function PayWithCryptoCard({
  selected = true,
  onClick,
  subtitle = 'Processed by Paymento Commerce.',
  compact = false,
  className = '',
}: PayWithCryptoCardProps) {
  const baseClasses = `w-full text-left bg-white rounded-[14px] border-[1.5px] transition-all duration-200 ${
    compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
  } ${
    selected
      ? 'border-[#2563EB] shadow-[0_1px_3px_rgba(37,99,235,0.10)]'
      : 'border-[#D5DCE6] hover:border-[#2563EB]/60'
  } ${onClick ? 'cursor-pointer' : ''} ${className}`;

  const content = (
    <>
      <div className={`flex items-center gap-2.5 ${compact ? 'mb-3.5' : 'mb-5'}`}>
        <MetaMaskBadge />
        <PaymentoBadge />
        <PhantomBadge />
      </div>
      <div
        className={`font-semibold uppercase text-[#0A0F1F] tracking-[0.02em] leading-[1.08] ${
          compact ? 'text-[21px]' : 'text-[24px] sm:text-[26px]'
        }`}
        style={{ fontFamily: "'Barlow Condensed', 'Inter', sans-serif" }}
      >
        Pay with crypto
      </div>
      <p className={`text-[#7B8494] mt-1.5 leading-[1.4] ${compact ? 'text-[13.5px]' : 'text-[15px]'}`}>
        {subtitle}
      </p>
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={selected} className={baseClasses}>
        {content}
      </button>
    );
  }

  return <div className={baseClasses}>{content}</div>;
}
