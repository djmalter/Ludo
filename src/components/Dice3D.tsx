import React from 'react';
import { PLAYER_COLORS } from '../data/catalog';
import type { PlayerColor } from '../types/game';

interface Dice3DProps {
  value: number | null;
  rolling: boolean;
  canRoll: boolean;
  accentColor: PlayerColor;
  onRoll: () => void;
  size?: number;
}

const FACE_ROTATIONS: Record<number, string> = {
  1: 'rotateX(0deg) rotateY(0deg)',
  2: 'rotateX(-90deg) rotateY(0deg)',
  3: 'rotateX(0deg) rotateY(-90deg)',
  4: 'rotateX(0deg) rotateY(90deg)',
  5: 'rotateX(90deg) rotateY(0deg)',
  6: 'rotateX(180deg) rotateY(0deg)',
};

const PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function DiceFacePips({ face, accentHex }: { face: number; accentHex: string }) {
  const active = new Set(PIP_LAYOUTS[face]);
  return (
    <div className="grid h-full w-full grid-cols-3 grid-rows-3 place-items-center p-2.5">
      {Array.from({ length: 9 }).map((_, i) => (
        <span
          key={i}
          className={`rounded-full transition-transform ${
            active.has(i) ? (face === 1 ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5') : 'h-0 w-0 opacity-0'
          }`}
          style={{
            background: face === 1 || face === 6 ? accentHex : '#1e1633',
            boxShadow: active.has(i) ? 'inset 0 1px 2px rgba(0,0,0,0.45)' : 'none',
          }}
        />
      ))}
    </div>
  );
}

export const Dice3D: React.FC<Dice3DProps> = ({
  value,
  rolling,
  canRoll,
  accentColor,
  onRoll,
  size = 64,
}) => {
  const palette = PLAYER_COLORS[accentColor];
  const half = size / 2;
  const displayVal = value ?? 6;
  const transform = rolling ? undefined : FACE_ROTATIONS[displayVal];

  return (
    <button
      type="button"
      onClick={onRoll}
      disabled={!canRoll}
      aria-label={canRoll ? 'Roll 3D Dice' : `Dice showing ${displayVal}`}
      className={`dice-scene relative flex items-center justify-center rounded-2xl p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 transition-transform ${
        canRoll
          ? 'cursor-pointer active:scale-95 hover:scale-105'
          : 'cursor-default opacity-90'
      }`}
      style={{
        width: size + 16,
        height: size + 16,
        boxShadow: canRoll
          ? `0 0 0 2px ${palette.ring}, 0 8px 24px ${palette.softBg}`
          : '0 0 0 1px rgba(255,255,255,0.12)',
        background: canRoll ? 'rgba(255,255,255,0.06)' : 'rgba(15, 11, 28, 0.5)',
      }}
    >
      <div
        className={`dice-cube ${rolling ? 'rolling' : ''}`}
        style={{
          width: size,
          height: size,
          transform,
        }}
      >
        {[
          { face: 1, t: `rotateY(0deg) translateZ(${half}px)` },
          { face: 6, t: `rotateY(180deg) translateZ(${half}px)` },
          { face: 3, t: `rotateY(90deg) translateZ(${half}px)` },
          { face: 4, t: `rotateY(-90deg) translateZ(${half}px)` },
          { face: 2, t: `rotateX(90deg) translateZ(${half}px)` },
          { face: 5, t: `rotateX(-90deg) translateZ(${half}px)` },
        ].map(({ face, t }) => (
          <div
            key={face}
            className="dice-face border border-amber-500/40 bg-gradient-to-br from-[#fffdf7] via-[#f7efe0] to-[#e6d6b8] shadow-[inset_0_2px_6px_rgba(255,255,255,0.9),inset_0_-3px_6px_rgba(0,0,0,0.18)]"
            style={{ transform: t }}
          >
            <DiceFacePips face={face} accentHex={palette.primary} />
          </div>
        ))}
      </div>
    </button>
  );
};
