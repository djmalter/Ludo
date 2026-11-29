export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';
export type GameMode = 'computer' | 'local';
export type AIDifficulty = 'easy' | 'medium' | 'hard';
export type ScreenId =
  | 'splash'
  | 'menu'
  | 'modeSelect'
  | 'playerSetup'
  | 'game'
  | 'winner'
  | 'rules'
  | 'leaderboard'
  | 'stats'
  | 'settings'
  | 'rewards';

export type BoardThemeId = 'obsidian' | 'crimson' | 'emerald' | 'ivory';
export type TokenDesignId = 'crown' | 'spider' | 'gem' | 'signet';
export type LanguageCode = 'en' | 'es' | 'fr' | 'pt';
export type AnimationSpeed = 'normal' | 'fast';

export interface TokenState {
  id: number; // 0..3
  color: PlayerColor;
  /**
   * -1: inside home yard
   * 0..50: main outer loop steps from this player's start square
   * 51..55: colored home column
   * 56: reached central finish home
   */
  progress: number;
}

export interface PlayerSeat {
  color: PlayerColor;
  name: string;
  avatarId: string;
  isAI: boolean;
  difficulty: AIDifficulty;
  tokens: TokenState[];
  captures: number;
  sixesRolled: number;
  finishedOrder: number | null; // 1 for 1st, etc.
}

export type TurnPhase = 'WAIT_ROLL' | 'ROLLING' | 'SELECT_MOVE' | 'ANIMATING' | 'GAME_OVER';

export interface ActiveGameState {
  id: string;
  mode: GameMode;
  playerCount: number;
  aiDifficulty: AIDifficulty;
  players: PlayerSeat[];
  currentTurnIndex: number;
  diceValue: number | null;
  consecutiveSixes: number;
  phase: TurnPhase;
  movableTokenIds: number[];
  elapsedSeconds: number;
  startedAt: number;
  lastEventMessage: string;
  moveCount: number;
}

export interface MatchRanking {
  color: PlayerColor;
  name: string;
  avatarId: string;
  isAI: boolean;
  rank: number;
  tokensHome: number;
  captures: number;
  progressScore: number;
}

export interface MatchHistoryEntry {
  id: string;
  date: string;
  mode: GameMode;
  playerCount: number;
  difficulty?: AIDifficulty;
  winnerName: string;
  winnerColor: PlayerColor;
  humanWon: boolean;
  durationSeconds: number;
  captures: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardCoins: number;
  rewardXp: number;
  target: number;
  metric: 'wins' | 'games' | 'captures' | 'hardWins' | 'sixes' | 'homed' | 'fourPlayerWins' | 'dailyStreak';
}

export interface PlayerProfile {
  username: string;
  avatarId: string;
  xp: number;
  level: number;
  coins: number;
  gamesPlayed: number;
  gamesWon: number;
  gamesLost: number;
  totalCaptures: number;
  totalTokensHomed: number;
  totalSixes: number;
  hardWins: number;
  fourPlayerWins: number;
  currentWinStreak: number;
  bestWinStreak: number;
  unlockedThemes: BoardThemeId[];
  unlockedTokenDesigns: TokenDesignId[];
  unlockedAchievements: string[];
  matchHistory: MatchHistoryEntry[];
  lastDailyClaimDate: string | null; // YYYY-MM-DD
  dailyStreak: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatarId: string;
  isAI: boolean;
  wins: number;
  games: number;
  captures: number;
  xp: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  language: LanguageCode;
  boardTheme: BoardThemeId;
  tokenDesign: TokenDesignId;
  animationSpeed: AnimationSpeed;
  autoMoveSingleOption: boolean;
  threeSixesRule: boolean;
}

export interface AvatarOption {
  id: string;
  name: string;
  type: 'image' | 'svg';
  src?: string;
  accentColor: string;
}

export interface SetupDraft {
  mode: GameMode;
  playerCount: number;
  aiDifficulty: AIDifficulty;
  seats: Array<{
    color: PlayerColor;
    name: string;
    avatarId: string;
    isAI: boolean;
  }>;
}
