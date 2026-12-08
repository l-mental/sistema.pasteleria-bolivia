import { useState } from 'react';

interface CakeThumbnailProps {
  imageUrl?: string;
  name: string;
  accentColor?: string;
  className?: string;
}

export function CakeThumbnail({
  imageUrl,
  name,
  accentColor = '#292524',
  className = 'w-full h-36',
}: CakeThumbnailProps) {
  const [hasError, setHasError] = useState(false);

  if (imageUrl && !hasError) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={imageUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  // Fallback typographic + custom inline SVG visual for slots without photo
  const initials = name
    .replace(/^Torta\s+(de\s+)?/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div
      className={`relative overflow-hidden bg-slate-100 flex flex-col items-center justify-center p-3 select-none ${className}`}
    >
      <svg
        viewBox="0 0 64 48"
        className="w-12 h-9 mb-1.5 opacity-80"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 24C12 19.5817 20.9543 16 32 16C43.0457 16 52 19.5817 52 24V34C52 38.4183 43.0457 42 32 42C20.9543 42 12 38.4183 12 34V24Z"
          fill={accentColor}
          fillOpacity="0.14"
          stroke={accentColor}
          strokeWidth="1.5"
        />
        <ellipse
          cx="32"
          cy="24"
          rx="20"
          ry="8"
          fill={accentColor}
          fillOpacity="0.08"
          stroke={accentColor}
          strokeWidth="1.5"
        />
        <path
          d="M27 15C27 12.7909 29.2386 11 32 11C34.7614 11 37 12.7909 37 15C37 17.2091 34.7614 19 32 19C29.2386 19 27 17.2091 27 15Z"
          fill={accentColor}
          fillOpacity="0.28"
          stroke={accentColor}
          strokeWidth="1.5"
        />
      </svg>
      <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-500">
        {initials || 'TR'}
      </span>
    </div>
  );
}
