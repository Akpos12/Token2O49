import React, { useState } from 'react';

interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
  fallbackClassName?: string;
}

export function SmartImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  fallbackClassName = '',
  loading,
  ...rest
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[#0A0F1F] text-white/50 text-xs font-medium tracking-wider uppercase select-none ${fallbackClassName} ${className}`}
      >
        <span className="px-3 text-center truncate">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
