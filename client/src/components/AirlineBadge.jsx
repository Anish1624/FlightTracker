import { useState } from 'react';

export default function AirlineBadge({ iata, name, size = 'md' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const code = (iata || '').trim().toUpperCase();
  const logoUrl = code ? `https://images.kiwi.com/airlines/64/${code}.png` : null;

  const boxClass =
    size === 'lg'
      ? 'h-11 w-11 rounded-xl text-sm'
      : size === 'sm'
      ? 'h-7 w-7 rounded-lg text-[10px]'
      : 'h-9 w-9 rounded-xl text-xs';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-slate-700/60 bg-[#0D1628] font-mono-code font-bold text-[#38BDF8] shadow-inner ${boxClass}`}
      title={name || code || 'Airline'}
    >
      {logoUrl && !imgFailed ? (
        <img
          src={logoUrl}
          alt={name || code}
          onError={() => setImgFailed(true)}
          className="h-full w-full bg-white/95 object-contain p-1"
          loading="lazy"
        />
      ) : (
        <span>{code || '✈'}</span>
      )}
    </div>
  );
}
