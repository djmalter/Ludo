import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { BOARD_THEMES, PLAYER_COLORS } from '../data/catalog';
import {
  getTokenGridPosition,
  HOME_COLUMNS,
  OUTER_TRACK,
  STAR_ONLY_INDICES,
  START_TRACK_INDEX,
} from '../engine/ludoEngine';
import type {
  ActiveGameState,
  BoardThemeId,
  PlayerColor,
  TokenDesignId,
} from '../types/game';
import { TokenPiece } from './TokenPiece';

interface LudoBoardProps {
  game: ActiveGameState;
  themeId: BoardThemeId;
  tokenDesign: TokenDesignId;
  hoppingTokenKey: string | null;
  overridePosition?: { key: string; row: number; col: number } | null;
  onTokenSelect: (tokenId: number) => void;
}

const START_COORD_BY_COLOR: Record<PlayerColor, readonly [number, number]> = {
  red: OUTER_TRACK[START_TRACK_INDEX.red],
  green: OUTER_TRACK[START_TRACK_INDEX.green],
  yellow: OUTER_TRACK[START_TRACK_INDEX.yellow],
  blue: OUTER_TRACK[START_TRACK_INDEX.blue],
};

function getSquareMeta(row: number, col: number): {
  isHomeColColor?: PlayerColor;
  isStartColor?: PlayerColor;
  isStarSafe?: boolean;
} {
  for (const color of ['red', 'green', 'yellow', 'blue'] as PlayerColor[]) {
    if (HOME_COLUMNS[color].some(([r, c]) => r === row && c === col)) {
      return { isHomeColColor: color };
    }
    const [sr, sc] = START_COORD_BY_COLOR[color];
    if (sr === row && sc === col) {
      return { isStartColor: color };
    }
  }

  for (const idx of STAR_ONLY_INDICES) {
    const [r, c] = OUTER_TRACK[idx];
    if (r === row && c === col) {
      return { isStarSafe: true };
    }
  }
  return {};
}

export const LudoBoard: React.FC<LudoBoardProps> = ({
  game,
  themeId,
  tokenDesign,
  hoppingTokenKey,
  overridePosition,
  onTokenSelect,
}) => {
  const theme = BOARD_THEMES[themeId];
  const [hoveredTokenId, setHoveredTokenId] = useState<number | null>(null);
  const activePlayer = game.players[game.currentTurnIndex];

  // Build destination preview position when hovering a movable human token
  let previewCoord: readonly [number, number] | null = null;
  if (
    hoveredTokenId !== null &&
    game.phase === 'SELECT_MOVE' &&
    !activePlayer.isAI &&
    game.diceValue !== null &&
    game.movableTokenIds.includes(hoveredTokenId)
  ) {
    const tok = activePlayer.tokens[hoveredTokenId];
    const targetProg = tok.progress === -1 ? 0 : tok.progress + game.diceValue;
    if (targetProg <= 56) {
      previewCoord = getTokenGridPosition(activePlayer.color, tok.id, targetProg);
    }
  }

  // Group tokens by cell coordinate so stacked tokens spread cleanly
  const allTokens: Array<{
    color: PlayerColor;
    tokenId: number;
    progress: number;
    row: number;
    col: number;
    isMovable: boolean;
    key: string;
  }> = [];

  for (const p of game.players) {
    const isCurrent = p.color === activePlayer.color;
    for (const tok of p.tokens) {
      const key = `${p.color}_${tok.id}`;
      let [row, col] = getTokenGridPosition(p.color, tok.id, tok.progress);
      if (overridePosition && overridePosition.key === key) {
        row = overridePosition.row;
        col = overridePosition.col;
      }
      const isMovable =
        isCurrent &&
        !p.isAI &&
        game.phase === 'SELECT_MOVE' &&
        game.movableTokenIds.includes(tok.id);
      allTokens.push({
        color: p.color,
        tokenId: tok.id,
        progress: tok.progress,
        row,
        col,
        isMovable,
        key,
      });
    }
  }

  const cellBuckets = new Map<string, typeof allTokens>();
  for (const item of allTokens) {
    const bucketKey = `${item.row.toFixed(2)},${item.col.toFixed(2)}`;
    const list = cellBuckets.get(bucketKey) ?? [];
    list.push(item);
    cellBuckets.set(bucketKey, list);
  }

  const renderYard = (
    color: PlayerColor,
    gridArea: string,
    yardSlots: ReadonlyArray<readonly [number, number]>
  ) => {
    const palette = PLAYER_COLORS[color];
    const seat = game.players.find((p) => p.color === color);
    const isCurrentTurn = activePlayer.color === color && game.phase !== 'GAME_OVER';
    return (
      <div
        key={`yard-${color}`}
        style={{
          gridArea,
          backgroundColor: palette.primary,
          boxShadow: isCurrentTurn
            ? `inset 0 0 0 3px #fde047, 0 0 18px ${palette.ring}`
            : 'inset 0 0 0 1px rgba(0,0,0,0.35)',
        }}
        className="relative flex items-center justify-center p-[11%] transition-shadow duration-300"
      >
        <div
          className="relative grid h-full w-full grid-cols-2 grid-rows-2 place-items-center gap-[14%] rounded-2xl p-[14%]"
          style={{
            backgroundColor: theme.yardInnerBg,
            boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.45)',
          }}
        >
          {yardSlots.map((_, idx) => (
            <div
              key={idx}
              className="h-full w-full rounded-full"
              style={{
                backgroundColor: palette.softBg,
                border: `2px solid ${palette.primary}`,
              }}
            />
          ))}
          {seat && (
            <span
              className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
              style={{
                backgroundColor: theme.frameBg,
                color: palette.light,
                border: `1px solid ${palette.primary}`,
              }}
            >
              {seat.name}
            </span>
          )}
        </div>
      </div>
    );
  };

  // Build individual track cells (excluding the four 6x6 yards and the 3x3 center)
  const trackCells: React.ReactNode[] = [];
  for (let row = 0; row < 15; row++) {
    for (let col = 0; col < 15; col++) {
      const inTopLeft = row < 6 && col < 6;
      const inTopRight = row < 6 && col > 8;
      const inBottomLeft = row > 8 && col < 6;
      const inBottomRight = row > 8 && col > 8;
      const inCenter = row >= 6 && row <= 8 && col >= 6 && col <= 8;
      if (inTopLeft || inTopRight || inBottomLeft || inBottomRight || inCenter) {
        continue;
      }

      const meta = getSquareMeta(row, col);
      let bg = (row + col) % 2 === 0 ? theme.tileBg : theme.tileAltBg;
      if (meta.isHomeColColor) {
        bg = PLAYER_COLORS[meta.isHomeColColor].primary;
      } else if (meta.isStartColor) {
        bg = PLAYER_COLORS[meta.isStartColor].primary;
      } else if (meta.isStarSafe) {
        bg = theme.safeTileBg;
      }

      trackCells.push(
        <div
          key={`cell-${row}-${col}`}
          style={{
            gridRowStart: row + 1,
            gridColumnStart: col + 1,
            backgroundColor: bg,
            borderColor: theme.tileBorder,
          }}
          className="relative flex items-center justify-center border-[0.5px]"
        >
          {(meta.isStarSafe || meta.isStartColor) && (
            <Star
              className="h-[58%] w-[58%]"
              style={{
                color: meta.isStartColor ? '#fffbeb' : theme.safeStarColor,
                fill: meta.isStartColor ? 'rgba(255,255,255,0.22)' : 'rgba(251,191,36,0.2)',
              }}
              strokeWidth={2}
            />
          )}
        </div>
      );
    }
  }

  return (
    <div
      className="relative aspect-square w-full max-w-[540px] select-none rounded-2xl p-2 shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
      style={{
        backgroundColor: theme.frameBg,
        border: `2px solid ${theme.frameBorder}`,
      }}
    >
      {/* 15x15 Grid */}
      <div
        className="relative grid h-full w-full overflow-hidden rounded-xl border border-amber-500/30"
        style={{
          gridTemplateColumns: 'repeat(15, minmax(0, 1fr))',
          gridTemplateRows: 'repeat(15, minmax(0, 1fr))',
        }}
      >
        {/* Four 6x6 Home Yards */}
        {renderYard('green', '1 / 1 / 7 / 7', [
          [1.5, 1.5],
          [1.5, 3.5],
          [3.5, 1.5],
          [3.5, 3.5],
        ])}
        {renderYard('yellow', '1 / 10 / 7 / 16', [
          [1.5, 10.5],
          [1.5, 12.5],
          [3.5, 10.5],
          [3.5, 12.5],
        ])}
        {renderYard('red', '10 / 1 / 16 / 7', [
          [10.5, 1.5],
          [10.5, 3.5],
          [12.5, 1.5],
          [12.5, 3.5],
        ])}
        {renderYard('blue', '10 / 10 / 16 / 16', [
          [10.5, 10.5],
          [10.5, 12.5],
          [12.5, 10.5],
          [12.5, 12.5],
        ])}

        {/* Track Squares */}
        {trackCells}

        {/* Central 3x3 Finishing Zone */}
        <div
          style={{
            gridArea: '7 / 7 / 10 / 10',
            backgroundColor: theme.centerBg,
          }}
          className="relative overflow-hidden border border-amber-400/50"
        >
          <svg viewBox="0 0 100 100" className="h-full w-full">
            {/* Top Yellow Triangle */}
            <polygon points="0,0 100,0 50,50" fill={PLAYER_COLORS.yellow.primary} />
            {/* Right Blue Triangle */}
            <polygon points="100,0 100,100 50,50" fill={PLAYER_COLORS.blue.primary} />
            {/* Bottom Red Triangle */}
            <polygon points="0,100 100,100 50,50" fill={PLAYER_COLORS.red.primary} />
            {/* Left Green Triangle */}
            <polygon points="0,0 0,100 50,50" fill={PLAYER_COLORS.green.primary} />
            {/* Crisp diagonal dividers */}
            <line x1="0" y1="0" x2="100" y2="100" stroke="#130e24" strokeWidth="2" />
            <line x1="100" y1="0" x2="0" y2="100" stroke="#130e24" strokeWidth="2" />
            {/* Center Spiderweb Medallion */}
            <circle cx="50" cy="50" r="17" fill="#130e24" stroke="#fbbf24" strokeWidth="2.5" />
            <g stroke="#fbbf24" strokeWidth="1.4" strokeLinecap="round" fill="none">
              <path d="M46 46 L39 40 M45 50 L37 50 M46 54 L39 60" />
              <path d="M54 46 L61 40 M55 50 L63 50 M54 54 L61 60" />
              <circle cx="50" cy="52" r="3.5" fill="#fbbf24" />
              <circle cx="50" cy="46" r="2.2" fill="#fbbf24" />
            </g>
          </svg>
        </div>

        {/* Hover Destination Preview */}
        {previewCoord && (
          <div
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-amber-300 bg-amber-300/20"
            style={{
              left: `${((previewCoord[1] + 0.5) / 15) * 100}%`,
              top: `${((previewCoord[0] + 0.5) / 15) * 100}%`,
              width: `${(0.86 / 15) * 100}%`,
              height: `${(0.86 / 15) * 100}%`,
            }}
          />
        )}

        {/* Active Tokens Overlay */}
        {Array.from(cellBuckets.entries()).map(([, bucket]) => {
          const count = bucket.length;
          return bucket.map((item, idx) => {
            // Compute crisp sub-cell offsets when multiple tokens share a square
            let dx = 0;
            let dy = 0;
            let scale = 1;
            if (count === 2) {
              dx = idx === 0 ? -0.18 : 0.18;
              scale = 0.84;
            } else if (count === 3) {
              const offsets = [
                [-0.18, -0.14],
                [0.18, -0.14],
                [0, 0.18],
              ];
              [dx, dy] = offsets[idx];
              scale = 0.78;
            } else if (count >= 4) {
              const offsets = [
                [-0.18, -0.18],
                [0.18, -0.18],
                [-0.18, 0.18],
                [0.18, 0.18],
              ];
              [dx, dy] = offsets[idx % 4];
              scale = 0.74;
            }

            const leftPct = ((item.col + 0.5 + dx) / 15) * 100;
            const topPct = ((item.row + 0.5 + dy) / 15) * 100;
            const tokenPct = (0.86 / 15) * 100 * scale;

            return (
              <div
                key={item.key}
                className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150 ease-out"
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  width: `${tokenPct}%`,
                  height: `${tokenPct}%`,
                  zIndex: item.isMovable ? 35 : 20 + idx,
                }}
              >
                <TokenPiece
                  color={item.color}
                  design={tokenDesign}
                  isMovable={item.isMovable}
                  isHopping={hoppingTokenKey === item.key}
                  onClick={() => item.isMovable && onTokenSelect(item.tokenId)}
                  onMouseEnter={() => item.isMovable && setHoveredTokenId(item.tokenId)}
                  onMouseLeave={() => setHoveredTokenId(null)}
                />
              </div>
            );
          });
        })}
      </div>
    </div>
  );
};
