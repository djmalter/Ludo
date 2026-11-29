import type {
  ActiveGameState,
  BoardThemeId,
  GameSettings,
  LeaderboardEntry,
  MatchHistoryEntry,
  PlayerProfile,
  SetupDraft,
  TokenDesignId,
} from '../types/game';
import { ACHIEVEMENTS } from '../data/catalog';

const KEYS = {
  SETTINGS: 'ludo_spider_settings_v1',
  PROFILE: 'ludo_spider_profile_v1',
  SAVED_MATCH: 'ludo_spider_saved_match_v1',
  SETUP_DRAFT: 'ludo_spider_setup_draft_v1',
  LEADERBOARD: 'ludo_spider_leaderboard_v1',
};

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  musicEnabled: false,
  vibrationEnabled: true,
  language: 'en',
  boardTheme: 'obsidian',
  tokenDesign: 'spider',
  animationSpeed: 'normal',
  autoMoveSingleOption: false,
  threeSixesRule: true,
};

export const DEFAULT_PROFILE: PlayerProfile = {
  username: 'SpiderAce',
  avatarId: 'crimson_strategist',
  xp: 0,
  level: 1,
  coins: 150,
  gamesPlayed: 0,
  gamesWon: 0,
  gamesLost: 0,
  totalCaptures: 0,
  totalTokensHomed: 0,
  totalSixes: 0,
  hardWins: 0,
  fourPlayerWins: 0,
  currentWinStreak: 0,
  bestWinStreak: 0,
  unlockedThemes: ['obsidian', 'ivory'],
  unlockedTokenDesigns: ['crown', 'spider'],
  unlockedAchievements: [],
  matchHistory: [],
  lastDailyClaimDate: null,
  dailyStreak: 0,
};

export const DEFAULT_SETUP_DRAFT: SetupDraft = {
  mode: 'computer',
  playerCount: 4,
  aiDifficulty: 'medium',
  seats: [
    { color: 'red', name: 'SpiderAce', avatarId: 'crimson_strategist', isAI: false },
    { color: 'green', name: 'Cobalt Bot', avatarId: 'cobalt_warden', isAI: true },
    { color: 'yellow', name: 'Solar Bot', avatarId: 'solar_sovereign', isAI: true },
    { color: 'blue', name: 'Emerald Bot', avatarId: 'emerald_ranger', isAI: true },
  ],
};

const SEED_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'ai_hard', name: 'Arachnid Grandmaster', avatarId: 'solar_sovereign', isAI: true, wins: 12, games: 18, captures: 42, xp: 1450 },
  { id: 'ai_med', name: 'Cobalt Tactician', avatarId: 'cobalt_warden', isAI: true, wins: 7, games: 15, captures: 28, xp: 920 },
  { id: 'ai_easy', name: 'Emerald Scout', avatarId: 'emerald_ranger', isAI: true, wins: 3, games: 12, captures: 14, xp: 410 },
];

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function safeReadArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadSettings(): GameSettings {
  return safeRead<GameSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export function saveSettings(settings: GameSettings) {
  safeWrite(KEYS.SETTINGS, settings);
}

export function loadProfile(): PlayerProfile {
  return safeRead<PlayerProfile>(KEYS.PROFILE, DEFAULT_PROFILE);
}

export function saveProfile(profile: PlayerProfile) {
  safeWrite(KEYS.PROFILE, profile);
}

export function resetProfileStats(): PlayerProfile {
  const current = loadProfile();
  const reset: PlayerProfile = {
    ...DEFAULT_PROFILE,
    username: current.username,
    avatarId: current.avatarId,
    unlockedThemes: current.unlockedThemes,
    unlockedTokenDesigns: current.unlockedTokenDesigns,
    coins: current.coins,
  };
  saveProfile(reset);
  safeWrite(KEYS.LEADERBOARD, SEED_LEADERBOARD);
  return reset;
}

export function loadSavedMatch(): ActiveGameState | null {
  try {
    const raw = localStorage.getItem(KEYS.SAVED_MATCH);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveGameState;
    if (!parsed || !Array.isArray(parsed.players) || parsed.phase === 'GAME_OVER') return null;
    // Normalize transient animation phases when restoring
    if (parsed.phase === 'ROLLING' || parsed.phase === 'ANIMATING') {
      parsed.phase = 'WAIT_ROLL';
      parsed.diceValue = null;
      parsed.movableTokenIds = [];
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveMatch(game: ActiveGameState | null) {
  try {
    if (!game || game.phase === 'GAME_OVER') {
      localStorage.removeItem(KEYS.SAVED_MATCH);
      return;
    }
    localStorage.setItem(KEYS.SAVED_MATCH, JSON.stringify(game));
  } catch {
    // Ignore
  }
}

export function loadSetupDraft(): SetupDraft {
  try {
    const raw = localStorage.getItem(KEYS.SETUP_DRAFT);
    if (!raw) return DEFAULT_SETUP_DRAFT;
    const parsed = JSON.parse(raw) as SetupDraft;
    if (!parsed || !Array.isArray(parsed.seats) || parsed.seats.length !== 4) {
      return DEFAULT_SETUP_DRAFT;
    }
    return parsed;
  } catch {
    return DEFAULT_SETUP_DRAFT;
  }
}

export function saveSetupDraft(draft: SetupDraft) {
  safeWrite(KEYS.SETUP_DRAFT, draft);
}

export function loadLeaderboard(): LeaderboardEntry[] {
  return safeReadArray<LeaderboardEntry>(KEYS.LEADERBOARD, SEED_LEADERBOARD);
}

export function saveLeaderboard(entries: LeaderboardEntry[]) {
  safeWrite(KEYS.LEADERBOARD, entries);
}

export function getTodayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function calculateLevelFromXp(xp: number): number {
  return Math.max(1, Math.floor(Math.sqrt(xp / 120)) + 1);
}

export function xpForNextLevel(level: number): number {
  return level * level * 120;
}

export function evaluateAchievements(profile: PlayerProfile): {
  profile: PlayerProfile;
  newlyUnlocked: string[];
} {
  const newlyUnlocked: string[] = [];
  let bonusCoins = 0;
  let bonusXp = 0;

  for (const ach of ACHIEVEMENTS) {
    if (profile.unlockedAchievements.includes(ach.id)) continue;
    let value = 0;
    switch (ach.metric) {
      case 'wins':
        value = profile.gamesWon;
        break;
      case 'games':
        value = profile.gamesPlayed;
        break;
      case 'captures':
        value = profile.totalCaptures;
        break;
      case 'hardWins':
        value = profile.hardWins;
        break;
      case 'sixes':
        value = profile.totalSixes;
        break;
      case 'homed':
        value = profile.totalTokensHomed;
        break;
      case 'fourPlayerWins':
        value = profile.fourPlayerWins;
        break;
      case 'dailyStreak':
        value = profile.dailyStreak;
        break;
    }
    if (value >= ach.target) {
      newlyUnlocked.push(ach.id);
      bonusCoins += ach.rewardCoins;
      bonusXp += ach.rewardXp;
    }
  }

  if (newlyUnlocked.length === 0) {
    return { profile, newlyUnlocked };
  }

  const newXp = profile.xp + bonusXp;
  const updated: PlayerProfile = {
    ...profile,
    xp: newXp,
    level: calculateLevelFromXp(newXp),
    coins: profile.coins + bonusCoins,
    unlockedAchievements: [...profile.unlockedAchievements, ...newlyUnlocked],
  };

  return { profile: updated, newlyUnlocked };
}

export function recordMatchCompletion(
  currentProfile: PlayerProfile,
  params: {
    mode: 'computer' | 'local';
    playerCount: number;
    difficulty?: 'easy' | 'medium' | 'hard';
    winnerName: string;
    winnerColor: 'red' | 'green' | 'yellow' | 'blue';
    humanWon: boolean;
    primaryHumanCaptures: number;
    primaryHumanSixes: number;
    primaryHumanHomed: number;
    durationSeconds: number;
    participants: Array<{ name: string; avatarId: string; isAI: boolean; won: boolean; captures: number }>;
  }
): {
  updatedProfile: PlayerProfile;
  xpEarned: number;
  coinsEarned: number;
  newlyUnlocked: string[];
  leveledUp: boolean;
} {
  const xpEarned =
    (params.humanWon ? 120 : 45) +
    params.primaryHumanCaptures * 20 +
    params.primaryHumanHomed * 15 +
    (params.humanWon && params.difficulty === 'hard' ? 80 : 0);

  const coinsEarned =
    (params.humanWon ? 65 : 20) +
    params.primaryHumanCaptures * 10 +
    (params.humanWon && params.difficulty === 'hard' ? 40 : 0);

  const historyEntry: MatchHistoryEntry = {
    id: `m_${Date.now()}`,
    date: new Date().toISOString(),
    mode: params.mode,
    playerCount: params.playerCount,
    difficulty: params.difficulty,
    winnerName: params.winnerName,
    winnerColor: params.winnerColor,
    humanWon: params.humanWon,
    durationSeconds: params.durationSeconds,
    captures: params.primaryHumanCaptures,
  };

  const nextStreak = params.humanWon ? currentProfile.currentWinStreak + 1 : 0;
  const nextXp = currentProfile.xp + xpEarned;
  const nextLevel = calculateLevelFromXp(nextXp);

  const baseUpdated: PlayerProfile = {
    ...currentProfile,
    xp: nextXp,
    level: nextLevel,
    coins: currentProfile.coins + coinsEarned,
    gamesPlayed: currentProfile.gamesPlayed + 1,
    gamesWon: currentProfile.gamesWon + (params.humanWon ? 1 : 0),
    gamesLost: currentProfile.gamesLost + (params.humanWon ? 0 : 1),
    totalCaptures: currentProfile.totalCaptures + params.primaryHumanCaptures,
    totalTokensHomed: currentProfile.totalTokensHomed + params.primaryHumanHomed,
    totalSixes: currentProfile.totalSixes + params.primaryHumanSixes,
    hardWins:
      currentProfile.hardWins + (params.humanWon && params.mode === 'computer' && params.difficulty === 'hard' ? 1 : 0),
    fourPlayerWins: currentProfile.fourPlayerWins + (params.humanWon && params.playerCount === 4 ? 1 : 0),
    currentWinStreak: nextStreak,
    bestWinStreak: Math.max(currentProfile.bestWinStreak, nextStreak),
    matchHistory: [historyEntry, ...currentProfile.matchHistory].slice(0, 30),
  };

  const { profile: evaluatedProfile, newlyUnlocked } = evaluateAchievements(baseUpdated);
  saveProfile(evaluatedProfile);

  // Update local leaderboard
  const board = loadLeaderboard();
  for (const p of params.participants) {
    const key = p.name.trim().toLowerCase();
    const existing = board.find((b) => b.name.trim().toLowerCase() === key && b.isAI === p.isAI);
    if (existing) {
      existing.games += 1;
      if (p.won) existing.wins += 1;
      existing.captures += p.captures;
      existing.xp += p.won ? 120 : 40;
      existing.avatarId = p.avatarId;
    } else {
      board.push({
        id: `lb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: p.name,
        avatarId: p.avatarId,
        isAI: p.isAI,
        wins: p.won ? 1 : 0,
        games: 1,
        captures: p.captures,
        xp: p.won ? 120 : 40,
      });
    }
  }
  board.sort((a, b) => b.wins - a.wins || b.xp - a.xp);
  saveLeaderboard(board.slice(0, 20));

  return {
    updatedProfile: evaluatedProfile,
    xpEarned,
    coinsEarned,
    newlyUnlocked,
    leveledUp: evaluatedProfile.level > currentProfile.level,
  };
}

export function unlockBoardTheme(profile: PlayerProfile, themeId: BoardThemeId, cost: number): PlayerProfile | null {
  if (profile.unlockedThemes.includes(themeId) || profile.coins < cost) return null;
  const updated: PlayerProfile = {
    ...profile,
    coins: profile.coins - cost,
    unlockedThemes: [...profile.unlockedThemes, themeId],
  };
  saveProfile(updated);
  return updated;
}

export function unlockTokenDesign(profile: PlayerProfile, designId: TokenDesignId, cost: number): PlayerProfile | null {
  if (profile.unlockedTokenDesigns.includes(designId) || profile.coins < cost) return null;
  const updated: PlayerProfile = {
    ...profile,
    coins: profile.coins - cost,
    unlockedTokenDesigns: [...profile.unlockedTokenDesigns, designId],
  };
  saveProfile(updated);
  return updated;
}
