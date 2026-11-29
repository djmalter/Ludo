import React, { useState } from 'react';
import { BRAND_ASSETS } from '../data/catalog';

interface SpiderEmblemProps {
  size?: number;
  className?: string;
}

export const SpiderEmblem: React.FC<SpiderEmblemProps> = ({ size = 84, className = '' }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full border-2 border-amber-400/60 bg-[#150f26] shadow-[0_8px_28px_rgba(0,0,0,0.6)] ${className}`}
      style={{ width: size, height: size }}
    >
      {!failed ? (
        <img
          src={BRAND_ASSETS.emblem}
          alt="Ludo Spider Emblem"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-[50%_38%] scale-[1.35]"
        />
      ) : (
        <svg viewBox="0 0 100 100" className="h-full w-full p-2">
          <polygon points="50,8 88,30 88,70 50,92 12,70 12,30" fill="#21163b" stroke="#f59e0b" strokeWidth="3" />
          <g stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M44 44 L28 30 L20 38 M43 50 L24 48 L18 58 M44 56 L28 66 L26 76" />
            <path d="M56 44 L72 30 L80 38 M57 50 L76 48 L82 58 M56 56 L72 66 L74 76" />
          </g>
          <ellipse cx="50" cy="58" rx="9" ry="12" fill="#0e0b1a" stroke="#fbbf24" strokeWidth="2.5" />
          <circle cx="50" cy="42" r="6" fill="#0e0b1a" stroke="#fbbf24" strokeWidth="2.5" />
        </svg>
      )}
    </div>
  );
};
