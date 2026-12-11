'use client';

import React, { useState } from 'react';

interface TurfImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const TurfImage: React.FC<TurfImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle = 'Turf Arena',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#042e23] text-[#FEF3C7] overflow-hidden ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0px, rgba(255,255,255,0.18) 1px, transparent 1px, transparent 28px)',
          }}
        />
        <span className="material-symbols-outlined text-[32px] text-[#D4AF37] relative z-10">
          stadium
        </span>
        <span className="mt-1 px-2 text-center text-[11px] font-bold tracking-wide text-[#D1FAE5] relative z-10 truncate max-w-full">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
