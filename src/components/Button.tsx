import React from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant = 'primary' | 'secondary' | 'secondary-dark' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
}

interface ButtonAsButton
  extends BaseProps,
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'> {
  to?: undefined;
  href?: undefined;
}

interface ButtonAsLink extends BaseProps {
  to: string;
  href?: undefined;
  onClick?: () => void;
}

interface ButtonAsAnchor extends BaseProps {
  href: string;
  to?: undefined;
  target?: string;
  rel?: string;
}

type ButtonProps = ButtonAsButton | ButtonAsLink | ButtonAsAnchor;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'btn-cta-pulse bg-[var(--accent)] hover:bg-[var(--accent-deep)] text-white border border-transparent rounded-full transition-colors duration-240',
  secondary:
    'border border-[var(--ink)] bg-transparent text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white rounded-full transition-colors duration-240',
  'secondary-dark':
    'border border-[var(--hairline-dark)] bg-[rgba(255,255,255,0.10)] text-white hover:bg-[var(--accent)] hover:border-transparent rounded-full transition-colors duration-240',
  ghost:
    'text-[var(--ink-soft)] hover:text-[var(--accent)] border border-transparent rounded-[4px] transition-colors duration-240',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.1em] min-h-[40px]',
  md: 'px-6 py-3 text-[12px] font-medium uppercase tracking-[0.1em] min-h-[48px]',
  lg: 'px-7 py-3.5 text-[13px] font-medium uppercase tracking-[0.08em] min-h-[56px]',
};

export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', className = '', children } = props;
  const classes = `inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer select-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

  if ('to' in props && props.to) {
    return (
      <Link to={props.to} onClick={props.onClick} className={classes}>
        {children}
      </Link>
    );
  }

  if ('href' in props && props.href) {
    return (
      <a href={props.href} target={props.target} rel={props.rel} className={classes}>
        {children}
      </a>
    );
  }

  const { variant: _v, size: _s, className: _c, children: _ch, to: _t, href: _h, ...buttonRest } =
    props as ButtonAsButton;

  return (
    <button type={buttonRest.type ?? 'button'} className={classes} {...buttonRest}>
      {children}
    </button>
  );
}
