import React from 'react';
import { PLAYER_COLORS } from '../data/catalog';
import type { PlayerColor, TokenDesignId } from '../types/game';

interface TokenPieceProps {
  color: PlayerColor;
  design: TokenDesignId;
  isMovable: boolean;
  isHopping?: boolean;
  stackCount?: number;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  sizeClass?: string;
}

export const TokenPiece: React.FC<TokenPieceProps> = ({
  color,
  design,
  isMovable,
  isHopping = false,
  stackCount = 1,
  onClick,
  onMouseEnter,
  onMouseLeave,
  sizeClass = 'w-full h-full',
}) => {
  const palette = PLAYER_COLORS[color];

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      disabled={!isMovable}
      aria-label={`${palette.label} token${isMovable ? ' — tap to move' : ''}`}
      className={`group relative flex items-center justify-center rounded-full transition-transform duration-150 focus-visible:outline-none ${sizeClass} ${
        isMovable
          ? 'cursor-pointer z-30 hover:scale-115 active:scale-95'
          : 'cursor-default z-10'
      } ${isHopping ? 'animate-token-hop z-40' : ''}`}
    >
      {/* Movable pulsing target halo */}
      {isMovable && (
        <span
          className="pointer-events-none absolute -inset-1.5 rounded-full animate-ping opacity-60"
          style={{ border: `2px solid #fde047`, backgroundColor: 'rgba(250, 204, 21, 0.18)' }}
        />
      )}
      {isMovable && (
        <span
          className="pointer-events-none absolute -inset-1 rounded-full"
          style={{ boxShadow: '0 0 0 2px #fde047, 0 0 12px rgba(250, 204, 21, 0.85)' }}
        />
      )}

      {/* Token 3D SVG Art */}
      <svg viewBox="0 0 48 48" className="h-full w-full drop-shadow-[0_3px_4px_rgba(0,0,0,0.65)]">
        <defs>
          <radialGradient id={`tok-${color}-${design}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={palette.light} />
            <stop offset="48%" stopColor={palette.primary} />
            <stop offset="100%" stopColor={palette.dark} />
          </radialGradient>
        </defs>

        {design === 'crown' && (
          <>
            <circle cx="24" cy="24" r="20" fill={`url(#tok-${color}-${design})`} stroke="#fef3c7" strokeWidth="2.5" />
            <circle cx="24" cy="24" r="14" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
            <path d="M16 28 L18 19 L24 23 L30 19 L32 28 Z" fill="#fef3c7" opacity="0.92" />
          </>
        )}

        {design === 'spider' && (
          <>
            <circle cx="24" cy="24" r="20" fill={`url(#tok-${color}-${design})`} stroke="#fbbf24" strokeWidth="2.4" />
            <g stroke="#fffbeb" strokeWidth="1.8" strokeLinecap="round" fill="none">
              <path d="M21 21 L14 15 M20 24 L12 24 M21 27 L14 33" />
              <path d="M27 21 L34 15 M28 24 L36 24 M27 27 L34 33" />
            </g>
            <ellipse cx="24" cy="26.5" rx="4.2" ry="5.5" fill="#130d24" stroke="#fde68a" strokeWidth="1.3" />
            <circle cx="24" cy="19.5" r="3.2" fill="#130d24" stroke="#fde68a" strokeWidth="1.3" />
          </>
        )}

        {design === 'gem' && (
          <>
            <polygon
              points="24,4 38,10 44,24 38,38 24,44 10,38 4,24 10,10"
              fill={`url(#tok-${color}-${design})`}
              stroke="#fef3c7"
              strokeWidth="2.2"
            />
            <polygon
              points="24,11 33,15 37,24 33,33 24,37 15,33 11,24 15,15"
              fill="rgba(255,255,255,0.22)"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="1.2"
            />
          </>
        )}

        {design === 'signet' && (
          <>
            <circle cx="24" cy="24" r="20" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
            <circle cx="24" cy="24" r="15.5" fill={`url(#tok-${color}-${design})`} stroke="#fef3c7" strokeWidth="1.8" />
            <circle cx="24" cy="24" r="6" fill="#fef3c7" opacity="0.9" />
          </>
        )}
      </svg>

      {stackCount > 1 && (
        <span className="pointer-events-none absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-slate-950 text-[10px] font-bold text-amber-300 ring-1 ring-amber-400">
          {stackCount}
        </span>
      )}
    </button>
  );
};
