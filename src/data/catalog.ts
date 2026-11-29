import type {
  AchievementDef,
  AvatarOption,
  BoardThemeId,
  PlayerColor,
  TokenDesignId,
} from '../types/game';

export const BRAND_ASSETS = {
  emblem: '/src/assets/images/ludo_spider_emblem_1795989589333.jpg',
  tableBackdrop: '/src/assets/images/arena_table_backdrop_1795989589664.jpg',
};

export const AVATAR_OPTIONS: AvatarOption[] = [
  {
    id: 'crimson_strategist',
    name: 'Widow Tactician',
    type: 'image',
    src: '/src/assets/images/avatar_crimson_strategist_1795989589890.jpg',
    accentColor: '#ef4444',
  },
  {
    id: 'cobalt_warden',
    name: 'Cobalt Warden',
    type: 'image',
    src: '/src/assets/images/avatar_cobalt_warden_1795989591805.jpg',
    accentColor: '#3b82f6',
  },
  {
    id: 'emerald_ranger',
    name: 'Emerald Ranger',
    type: 'image',
    src: '/src/assets/images/avatar_emerald_ranger_1795989590898.jpg',
    accentColor: '#22c55e',
  },
  {
    id: 'solar_sovereign',
    name: 'Solar Sovereign',
    type: 'image',
    src: '/src/assets/images/avatar_solar_sovereign_1795989591135.jpg',
    accentColor: '#eab308',
  },
  {
    id: 'shadow_weaver',
    name: 'Shadow Weaver',
    type: 'svg',
    accentColor: '#a855f7',
  },
  {
    id: 'gold_scarab',
    name: 'Gilded Fang',
    type: 'svg',
    accentColor: '#f59e0b',
  },
  {
    id: 'ruby_viper',
    name: 'Ruby Spinner',
    type: 'svg',
    accentColor: '#f43f5e',
  },
  {
    id: 'obsidian_knight',
    name: 'Obsidian Crest',
    type: 'svg',
    accentColor: '#38bdf8',
  },
];

export const PLAYER_COLORS: Record<
  PlayerColor,
  {
    label: string;
    primary: string;
    dark: string;
    light: string;
    softBg: string;
    ring: string;
    text: string;
  }
> = {
  red: {
    label: 'Ruby Red',
    primary: '#dc2626',
    dark: '#991b1b',
    light: '#fca5a5',
    softBg: 'rgba(220, 38, 38, 0.16)',
    ring: '#ef4444',
    text: '#fecaca',
  },
  green: {
    label: 'Emerald Green',
    primary: '#16a34a',
    dark: '#166534',
    light: '#86efac',
    softBg: 'rgba(22, 163, 74, 0.16)',
    ring: '#22c55e',
    text: '#bbf7d0',
  },
  yellow: {
    label: 'Solar Gold',
    primary: '#eab308',
    dark: '#a16207',
    light: '#fde047',
    softBg: 'rgba(234, 179, 8, 0.18)',
    ring: '#facc15',
    text: '#fef08a',
  },
  blue: {
    label: 'Sapphire Blue',
    primary: '#2563eb',
    dark: '#1e40af',
    light: '#93c5fd',
    softBg: 'rgba(37, 99, 235, 0.16)',
    ring: '#3b82f6',
    text: '#bfdbfe',
  },
};

export interface BoardThemeConfig {
  id: BoardThemeId;
  name: string;
  subtitle: string;
  cost: number;
  frameBg: string;
  frameBorder: string;
  tileBg: string;
  tileAltBg: string;
  tileBorder: string;
  safeTileBg: string;
  safeStarColor: string;
  yardInnerBg: string;
  centerBg: string;
}

export const BOARD_THEMES: Record<BoardThemeId, BoardThemeConfig> = {
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Silk',
    subtitle: 'Midnight slate with gilded web filigree',
    cost: 0,
    frameBg: '#130e24',
    frameBorder: '#d97706',
    tileBg: '#1e1736',
    tileAltBg: '#271e45',
    tileBorder: 'rgba(217, 119, 6, 0.25)',
    safeTileBg: '#312554',
    safeStarColor: '#fbbf24',
    yardInnerBg: '#120d21',
    centerBg: '#19122e',
  },
  ivory: {
    id: 'ivory',
    name: 'Royal Ivory',
    subtitle: 'Tournament parchment with crisp trim',
    cost: 0,
    frameBg: '#2b1d14',
    frameBorder: '#b45309',
    tileBg: '#faf7f2',
    tileAltBg: '#f3ede2',
    tileBorder: 'rgba(43, 29, 20, 0.2)',
    safeTileBg: '#ede4d3',
    safeStarColor: '#b45309',
    yardInnerBg: '#fffdf9',
    centerBg: '#f5efe4',
  },
  crimson: {
    id: 'crimson',
    name: 'Crimson Manor',
    subtitle: 'Mahogany stone with antique brass',
    cost: 120,
    frameBg: '#260d14',
    frameBorder: '#f59e0b',
    tileBg: '#33121b',
    tileAltBg: '#3f1722',
    tileBorder: 'rgba(245, 158, 11, 0.25)',
    safeTileBg: '#4c1b29',
    safeStarColor: '#fcd34d',
    yardInnerBg: '#1d090f',
    centerBg: '#2a0f17',
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald Canopy',
    subtitle: 'Deep forest velvet and jade stone',
    cost: 180,
    frameBg: '#0b2219',
    frameBorder: '#eab308',
    tileBg: '#113024',
    tileAltBg: '#163d2d',
    tileBorder: 'rgba(234, 179, 8, 0.24)',
    safeTileBg: '#1c4d3a',
    safeStarColor: '#fde047',
    yardInnerBg: '#091b14',
    centerBg: '#0e291e',
  },
};

export interface TokenDesignConfig {
  id: TokenDesignId;
  name: string;
  subtitle: string;
  cost: number;
}

export const TOKEN_DESIGNS: Record<TokenDesignId, TokenDesignConfig> = {
  spider: {
    id: 'spider',
    name: 'Spider Fang',
    subtitle: 'Signature arachnid crest pawns',
    cost: 0,
  },
  crown: {
    id: 'crown',
    name: 'Classic Crown',
    subtitle: 'Sculpted 3D tournament discs',
    cost: 0,
  },
  gem: {
    id: 'gem',
    name: 'Royal Gem',
    subtitle: 'Faceted octagonal jewels',
    cost: 100,
  },
  signet: {
    id: 'signet',
    name: 'Gold Signet',
    subtitle: 'Gilded imperial medallions',
    cost: 160,
  },
};

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_win',
    title: 'First Web Woven',
    description: 'Win your first match in any mode.',
    rewardCoins: 60,
    rewardXp: 100,
    target: 1,
    metric: 'wins',
  },
  {
    id: 'five_games',
    title: 'Table Regular',
    description: 'Complete 5 offline matches.',
    rewardCoins: 75,
    rewardXp: 120,
    target: 5,
    metric: 'games',
  },
  {
    id: 'predator_5',
    title: 'Swift Ambush',
    description: 'Capture 5 opponent tokens.',
    rewardCoins: 80,
    rewardXp: 130,
    target: 5,
    metric: 'captures',
  },
  {
    id: 'predator_20',
    title: 'Spider’s Dominion',
    description: 'Capture 20 opponent tokens across matches.',
    rewardCoins: 150,
    rewardXp: 250,
    target: 20,
    metric: 'captures',
  },
  {
    id: 'home_12',
    title: 'Safe Passage',
    description: 'Guide 12 tokens all the way to the center home.',
    rewardCoins: 90,
    rewardXp: 150,
    target: 12,
    metric: 'homed',
  },
  {
    id: 'lucky_sixes',
    title: 'High Roller',
    description: 'Roll 25 sixes on the 3D dice.',
    rewardCoins: 85,
    rewardXp: 140,
    target: 25,
    metric: 'sixes',
  },
  {
    id: 'hard_victor',
    title: 'Master Strategist',
    description: 'Defeat Hard AI opponents in a match.',
    rewardCoins: 160,
    rewardXp: 300,
    target: 1,
    metric: 'hardWins',
  },
  {
    id: 'four_player_champ',
    title: 'Full House Champion',
    description: 'Win a 4-player match.',
    rewardCoins: 120,
    rewardXp: 220,
    target: 1,
    metric: 'fourPlayerWins',
  },
  {
    id: 'ten_wins',
    title: 'Grand Arachnid',
    description: 'Achieve 10 total match victories.',
    rewardCoins: 220,
    rewardXp: 400,
    target: 10,
    metric: 'wins',
  },
  {
    id: 'daily_3',
    title: 'Loyal Challenger',
    description: 'Claim 3 consecutive daily rewards.',
    rewardCoins: 100,
    rewardXp: 150,
    target: 3,
    metric: 'dailyStreak',
  },
];

export const DAILY_REWARD_SCHEDULE = [
  { day: 1, coins: 40, xp: 50 },
  { day: 2, coins: 60, xp: 75 },
  { day: 3, coins: 85, xp: 100 },
  { day: 4, coins: 110, xp: 125 },
  { day: 5, coins: 140, xp: 160 },
  { day: 6, coins: 175, xp: 200 },
  { day: 7, coins: 250, xp: 350 },
];
