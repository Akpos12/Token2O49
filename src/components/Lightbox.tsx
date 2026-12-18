import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { GalleryItem } from '../data';
import { SmartImage } from './SmartImage';

interface LightboxProps {
  item: GalleryItem | null;
  onClose: () => void;
}

export function Lightbox({ item, onClose }: LightboxProps) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-8 bg-[#0A0F1F]/94 cursor-pointer"
      role="dialog"
      aria-modal="true"
      aria-label={item.caption}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close lightbox"
        className="absolute top-5 right-5 w-10 h-10 rounded-[4px] border border-[rgba(255,255,255,0.24)] bg-[#0A0F1F] flex items-center justify-center text-white hover:border-white/60 transition-colors duration-240 cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>

      <div
        className="max-w-[1040px] w-full flex flex-col items-center gap-4 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full aspect-[16/10] bg-[#0A0F1F] border border-[rgba(255,255,255,0.18)] rounded-[6px] overflow-hidden">
          <SmartImage
            src={item.src}
            alt={item.alt}
            fallbackLabel={item.caption}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left">
          <p className="text-[16px] font-medium text-white">{item.caption}</p>
          <p className="label-kicker text-[rgba(255,255,255,0.62)]">{item.subcaption}</p>
        </div>
      </div>
    </div>
  );
}
