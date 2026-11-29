import type {
  ActiveGameState,
  MatchRanking,
  PlayerColor,
  PlayerSeat,
  SetupDraft,
} from '../types/game';

/**
 * 52-square clockwise outer track on a 15x15 Ludo board (row 0..14, col 0..14)
 * Index 0: Red start (13, 6)
 * Index 13: Green start (6, 1)
 * Index 26: Yellow start (1, 8)
 * Index 39: Blue start (8, 13)
 */
export const OUTER_TRACK: ReadonlyArray<readonly [number, number]> = [
  // Red arm upward (0..4)
  [13, 6],
  [12, 6],
  [11, 6],
  [10, 6],
  [9, 6],
  // Left arm bottom row leftward (5..10)
  [8, 5],
  [8, 4],
  [8, 3],
  [8, 2],
  [8, 1],
  [8, 0],
  // Left edge upward (11..12)
  [7, 0],
  [6, 0],
  // Left arm top row rightward (13..17)
  [6, 1],
  [6, 2],
  [6, 3],
  [6, 4],
  [6, 5],
  // Top arm left col upward (18..23)
  [5, 6],
  [4, 6],
  [3, 6],
  [2, 6],
  [1, 6],
  [0, 6],
  // Top edge rightward (24..25)
  [0, 7],
  [0, 8],
  // Top arm right col downward (26..30)
  [1, 8],
  [2, 8],
  [3, 8],
  [4, 8],
  [5, 8],
  // Right arm top row rightward (31..36)
  [6, 9],
  [6, 10],
  [6, 11],
  [6, 12],
  [6, 13],
  [6, 14],
  // Right edge downward (37..38)
  [7, 14],
  [8, 14],
  // Right arm bottom row leftward (39..43)
  [8, 13],
  [8, 12],
  [8, 11],
  [8, 10],
  [8, 9],
  // Bottom arm right col downward (44..49)
  [9, 8],
  [10, 8],
  [11, 8],
  [12, 8],
  [13, 8],
  [14, 8],
  // Bottom edge leftward (50..51)
  [14, 7],
  [14, 6],
];

export const START_TRACK_INDEX: Record<PlayerColor, number> = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39,
};

export const SAFE_TRACK_INDICES = new Set<number>([0, 8, 13, 21, 26, 34, 39, 47]);
export const STAR_ONLY_INDICES = new Set<number>([8, 21, 34, 47]);

export const HOME_COLUMNS: Record<PlayerColor, ReadonlyArray<readonly [number, number]>> = {
  red: [
    [13, 7],
    [12, 7],
    [11, 7],
    [10, 7],
    [9, 7],
  ],
  green: [
    [7, 1],
    [7, 2],
    [7, 3],
    [7, 4],
    [7, 5],
  ],
  yellow: [
    [1, 7],
    [2, 7],
    [3, 7],
    [4, 7],
    [5, 7],
  ],
  blue: [
    [7, 13],
    [7, 12],
    [7, 11],
    [7, 10],
    [7, 9],
  ],
};

// Base yard token coordinates (row, col) on the 15x15 board (centered within the 2x2 inner slots)
export const YARD_SLOTS: Record<PlayerColor, ReadonlyArray<readonly [number, number]>> = {
  red: [
    [10.5, 1.5],
    [10.5, 3.5],
    [12.5, 1.5],
    [12.5, 3.5],
  ],
  green: [
    [1.5, 1.5],
    [1.5, 3.5],
    [3.5, 1.5],
    [3.5, 3.5],
  ],
  yellow: [
    [1.5, 10.5],
    [1.5, 12.5],
    [3.5, 10.5],
    [3.5, 12.5],
  ],
  blue: [
    [10.5, 10.5],
    [10.5, 12.5],
    [12.5, 10.5],
    [12.5, 12.5],
  ],
};

// Center finishing triangle anchor positions (inside the 3x3 center rows 6..8, cols 6..8)
export const CENTER_HOME_SLOTS: Record<PlayerColor, readonly [number, number]> = {
  red: [7.95, 7],
  green: [7, 6.05],
  yellow: [6.05, 7],
  blue: [7, 7.95],
};

export function secureRandomDice(): number {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    const maxValid = Math.floor(0xffffffff / 6) * 6;
    let rand = 0;
    do {
      window.crypto.getRandomValues(arr);
      rand = arr[0];
    } while (rand >= maxValid);
    return (rand % 6) + 1;
  }
  return Math.floor(Math.random() * 6) + 1;
}

export function getGlobalTrackIndex(color: PlayerColor, progress: number): number | null {
  if (progress < 0 || progress > 50) return null;
  return (START_TRACK_INDEX[color] + progress) % 52;
}

export function getTokenGridPosition(
  color: PlayerColor,
  tokenId: number,
  progress: number
): readonly [number, number] {
  if (progress === -1) {
    return YARD_SLOTS[color][tokenId];
  }
  if (progress >= 0 && progress <= 50) {
    const idx = (START_TRACK_INDEX[color] + progress) % 52;
    return OUTER_TRACK[idx];
  }
  if (progress >= 51 && progress <= 55) {
    return HOME_COLUMNS[color][progress - 51];
  }
  return CENTER_HOME_SLOTS[color];
}

export function getMovableTokenIds(player: PlayerSeat, diceValue: number): number[] {
  if (player.finishedOrder !== null) return [];
  const movable: number[] = [];
  for (const token of player.tokens) {
    if (token.progress === -1) {
      if (diceValue === 6) movable.push(token.id);
    } else if (token.progress + diceValue <= 56) {
      movable.push(token.id);
    }
  }
  return movable;
}

export function createInitialGameState(draft: SetupDraft): ActiveGameState {
  // Choose seat indices cleanly based on playerCount:
  // 2 players: seats 0 & 2 (opposite corners for authentic Ludo!)
  // 3 players: seats 0, 1, 2
  // 4 players: seats 0, 1, 2, 3
  const selectedIndices =
    draft.playerCount === 2 ? [0, 2] : draft.playerCount === 3 ? [0, 1, 2] : [0, 1, 2, 3];

  const players: PlayerSeat[] = selectedIndices.map((idx, seatOrder) => {
    const seat = draft.seats[idx];
    const isAI = draft.mode === 'computer' ? seatOrder > 0 : false;
    return {
      color: seat.color,
      name: seat.name.trim() || (isAI ? `Spider Bot ${seatOrder}` : `Player ${seatOrder + 1}`),
      avatarId: seat.avatarId,
      isAI,
      difficulty: draft.aiDifficulty,
      tokens: [0, 1, 2, 3].map((id) => ({
        id,
        color: seat.color,
        progress: -1,
      })),
      captures: 0,
      sixesRolled: 0,
      finishedOrder: null,
    };
  });

  return {
    id: `game_${Date.now()}`,
    mode: draft.mode,
    playerCount: players.length,
    aiDifficulty: draft.aiDifficulty,
    players,
    currentTurnIndex: 0,
    diceValue: null,
    consecutiveSixes: 0,
    phase: 'WAIT_ROLL',
    movableTokenIds: [],
    elapsedSeconds: 0,
    startedAt: Date.now(),
    lastEventMessage: `${players[0].name}'s turn — Roll the dice!`,
    moveCount: 0,
  };
}

export function getNextActivePlayerIndex(players: PlayerSeat[], currentIndex: number): number {
  const total = players.length;
  for (let offset = 1; offset <= total; offset++) {
    const idx = (currentIndex + offset) % total;
    if (players[idx].finishedOrder === null) {
      return idx;
    }
  }
  return currentIndex;
}

export interface MoveExecutionResult {
  nextState: ActiveGameState;
  captured: Array<{ color: PlayerColor; tokenId: number; playerName: string }>;
  reachedHome: boolean;
  releasedFromYard: boolean;
  winnerColor: PlayerColor | null;
  stepsMoved: number;
}

export function executeTokenMove(game: ActiveGameState, tokenId: number): MoveExecutionResult {
  const dice = game.diceValue;
  if (dice === null) {
    throw new Error('Cannot execute move without dice value');
  }

  const players: PlayerSeat[] = game.players.map((p) => ({
    ...p,
    tokens: p.tokens.map((t) => ({ ...t })),
  }));

  const current = players[game.currentTurnIndex];
  const token = current.tokens.find((t) => t.id === tokenId);
  if (!token) {
    throw new Error('Token not found');
  }

  const prevProgress = token.progress;
  const releasedFromYard = prevProgress === -1 && dice === 6;
  const nextProgress = releasedFromYard ? 0 : prevProgress + dice;
  token.progress = nextProgress;

  const stepsMoved = releasedFromYard ? 1 : dice;
  const reachedHome = nextProgress === 56;

  // Check capture on outer track if not safe square
  const captured: Array<{ color: PlayerColor; tokenId: number; playerName: string }> = [];
  const destTrackIdx = getGlobalTrackIndex(current.color, nextProgress);

  if (destTrackIdx !== null && !SAFE_TRACK_INDICES.has(destTrackIdx)) {
    for (let i = 0; i < players.length; i++) {
      if (i === game.currentTurnIndex) continue;
      const opp = players[i];
      for (const oppToken of opp.tokens) {
        const oppTrackIdx = getGlobalTrackIndex(opp.color, oppToken.progress);
        if (oppTrackIdx === destTrackIdx) {
          oppToken.progress = -1;
          current.captures += 1;
          captured.push({
            color: opp.color,
            tokenId: oppToken.id,
            playerName: opp.name,
          });
        }
      }
    }
  }

  // Check if current player finished all 4 tokens
  const allHome = current.tokens.every((t) => t.progress === 56);
  let winnerColor: PlayerColor | null = null;
  if (allHome && current.finishedOrder === null) {
    const finishedCount = players.filter((p) => p.finishedOrder !== null).length;
    current.finishedOrder = finishedCount + 1;
    if (current.finishedOrder === 1) {
      winnerColor = current.color;
    }
  }

  // Determine next turn
  // Bonus turn if rolled 6, captured an opponent, or reached home — unless game is over
  const gameOver = winnerColor !== null;
  const getsBonusTurn = !gameOver && (dice === 6 || captured.length > 0 || reachedHome);

  const nextTurnIndex = gameOver
    ? game.currentTurnIndex
    : getsBonusTurn
      ? game.currentTurnIndex
      : getNextActivePlayerIndex(players, game.currentTurnIndex);

  let eventMsg = `${current.name} moved a token`;
  if (releasedFromYard) {
    eventMsg = `${current.name} deployed a token onto the track!`;
  } else if (captured.length > 0) {
    eventMsg = `${current.name} captured ${captured[0].playerName} — Bonus Roll!`;
  } else if (reachedHome) {
    eventMsg = `${current.name} reached Home — Bonus Roll!`;
  } else if (dice === 6) {
    eventMsg = `${current.name} rolled a 6 — Extra Turn!`;
  } else {
    eventMsg = `${players[nextTurnIndex].name}'s turn`;
  }

  if (winnerColor !== null) {
    eventMsg = `${current.name} wins the match!`;
  }

  const nextState: ActiveGameState = {
    ...game,
    players,
    currentTurnIndex: nextTurnIndex,
    diceValue: null,
    consecutiveSixes: getsBonusTurn && dice === 6 ? game.consecutiveSixes : 0,
    phase: gameOver ? 'GAME_OVER' : 'WAIT_ROLL',
    movableTokenIds: [],
    lastEventMessage: eventMsg,
    moveCount: game.moveCount + 1,
  };

  return {
    nextState,
    captured,
    reachedHome,
    releasedFromYard,
    winnerColor,
    stepsMoved,
  };
}

/**
 * Intelligent AI move selector supporting Easy, Medium, and Hard difficulty
 */
export function chooseAIMove(game: ActiveGameState): number {
  const player = game.players[game.currentTurnIndex];
  const dice = game.diceValue ?? 1;
  const movable = game.movableTokenIds;
  if (movable.length <= 1) return movable[0] ?? 0;

  if (player.difficulty === 'easy') {
    // Easy: mostly random, slight bias to leave yard on 6
    const yardToken = movable.find((id) => player.tokens[id].progress === -1);
    if (yardToken !== undefined && Math.random() < 0.65) {
      return yardToken;
    }
    return movable[Math.floor(Math.random() * movable.length)];
  }

  // Medium & Hard heuristic evaluation
  const isHard = player.difficulty === 'hard';
  let bestId = movable[0];
  let bestScore = -Infinity;

  for (const id of movable) {
    const token = player.tokens[id];
    const fromProg = token.progress;
    const toProg = fromProg === -1 ? 0 : fromProg + dice;
    let score = 0;

    // 1. Exact Home finish
    if (toProg === 56) {
      score += isHard ? 150 : 100;
    }

    // 2. Entering protected Home Column (51..55)
    if (fromProg <= 50 && toProg >= 51 && toProg < 56) {
      score += isHard ? 85 : 50;
    }

    // 3. Releasing from yard
    if (fromProg === -1 && toProg === 0) {
      const activeCount = player.tokens.filter((t) => t.progress >= 0 && t.progress < 56).length;
      score += isHard ? (activeCount < 2 ? 95 : 55) : 60;
    }

    const fromTrack = getGlobalTrackIndex(player.color, fromProg);
    const toTrack = getGlobalTrackIndex(player.color, toProg);

    // 4. Capturing opponent token
    if (toTrack !== null && !SAFE_TRACK_INDICES.has(toTrack)) {
      let captureGain = 0;
      for (let i = 0; i < game.players.length; i++) {
        if (i === game.currentTurnIndex) continue;
        const opp = game.players[i];
        for (const ot of opp.tokens) {
          if (getGlobalTrackIndex(opp.color, ot.progress) === toTrack) {
            captureGain += isHard ? 115 + ot.progress * 1.4 : 85;
          }
        }
      }
      score += captureGain;
    }

    // 5. Safe square bonus / penalty for leaving safe square
    if (toTrack !== null && SAFE_TRACK_INDICES.has(toTrack)) {
      score += isHard ? 52 : 30;
    }
    if (fromTrack !== null && SAFE_TRACK_INDICES.has(fromTrack)) {
      score -= isHard ? 26 : 12;
    }

    // 6. Hard AI threat analysis: check how many opponents can hit `fromTrack` vs `toTrack` in 1..6 steps
    if (isHard) {
      const countThreats = (trackIdx: number | null): number => {
        if (trackIdx === null || SAFE_TRACK_INDICES.has(trackIdx)) return 0;
        let threats = 0;
        for (let i = 0; i < game.players.length; i++) {
          if (i === game.currentTurnIndex) continue;
          const opp = game.players[i];
          for (const ot of opp.tokens) {
            if (ot.progress < 0 || ot.progress > 50) continue;
            const oppTrack = getGlobalTrackIndex(opp.color, ot.progress);
            if (oppTrack === null) continue;
            const dist = (trackIdx - oppTrack + 52) % 52;
            if (dist >= 1 && dist <= 6) {
              threats += 1;
            }
          }
        }
        return threats;
      };

      const currentThreats = countThreats(fromTrack);
      const destThreats = countThreats(toTrack);
      if (currentThreats > 0 && destThreats === 0) {
        score += 62 * currentThreats; // Escaping danger!
      }
      if (destThreats > 0) {
        score -= (35 + toProg * 0.65) * destThreats; // Risking valuable progress
      }
    }

    // 7. Forward progress tie-breaker
    score += toProg * 0.45;

    // Slight jitter so Hard AI isn't robotic when scores tie
    score += Math.random() * 0.5;

    if (score > bestScore) {
      bestScore = score;
      bestId = id;
    }
  }

  return bestId;
}

export function computeRankings(game: ActiveGameState): MatchRanking[] {
  return [...game.players]
    .map((p) => {
      const tokensHome = p.tokens.filter((t) => t.progress === 56).length;
      const progressScore = p.tokens.reduce((sum, t) => sum + (t.progress === -1 ? 0 : t.progress + 1), 0);
      return {
        color: p.color,
        name: p.name,
        avatarId: p.avatarId,
        isAI: p.isAI,
        finishedOrder: p.finishedOrder,
        tokensHome,
        captures: p.captures,
        progressScore,
      };
    })
    .sort((a, b) => {
      if (a.finishedOrder !== null && b.finishedOrder !== null) {
        return a.finishedOrder - b.finishedOrder;
      }
      if (a.finishedOrder !== null) return -1;
      if (b.finishedOrder !== null) return 1;
      if (b.tokensHome !== a.tokensHome) return b.tokensHome - a.tokensHome;
      return b.progressScore - a.progressScore;
    })
    .map((item, idx) => ({
      color: item.color,
      name: item.name,
      avatarId: item.avatarId,
      isAI: item.isAI,
      rank: idx + 1,
      tokensHome: item.tokensHome,
      captures: item.captures,
      progressScore: item.progressScore,
    }));
}
