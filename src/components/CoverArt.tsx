import { useState } from 'react';
import { Disc3 } from 'lucide-react';

interface CoverArtProps {
  src: string;
  alt: string;
  className?: string;
  iconClassName?: string;
}

export function CoverArt({
  src,
  alt,
  className = 'w-full h-full',
  iconClassName = 'w-6 h-6',
}: CoverArtProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-[#1C1C24] via-[#121216] to-emerald-950/50 text-emerald-400/70 ${className}`}
      >
        <Disc3 className={iconClassName} aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setHasError(true)}
      className={`object-cover block ${className}`}
    />
  );
}
