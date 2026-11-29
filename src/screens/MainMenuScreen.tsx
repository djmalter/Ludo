import React from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Bot,
  Gift,
  Play,
  RotateCcw,
  Settings,
  Trophy,
  UserCheck,
  Users,
  Coins,
} from 'lucide-react';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { SpiderEmblem } from '../components/SpiderEmblem';
import { BRAND_ASSETS } from '../data/catalog';
import { t } from '../i18n/translations';
import { getTodayDateString, xpForNextLevel } from '../storage/localStore';
import type {
  ActiveGameState,
  GameSettings,
  PlayerProfile,
  ScreenId,
} from '../types/game';

interface MainMenuScreenProps {
  profile: PlayerProfile;
  settings: GameSettings;
  savedMatch: ActiveGameState | null;
  onNavigate: (screen: ScreenId) => void;
  onQuickPlay: () => void;
  onSelectMode: (mode: 'computer' | 'local') => void;
  onResumeSaved: () => void;
}

export const MainMenuScreen: React.FC<MainMenuScreenProps> = ({
  profile,
  settings,
  savedMatch,
  onNavigate,
  onQuickPlay,
  onSelectMode,
  onResumeSaved,
}) => {
  const lang = settings.language;
  const today = getTodayDateString();
  const canClaimDaily = profile.lastDailyClaimDate !== today;
  const nextLvlXp = xpForNextLevel(profile.level);
  const prevLvlXp = xpForNextLevel(profile.level - 1);
  const lvlProgress = Math.min(
    100,
    Math.max(4, Math.round(((profile.xp - prevLvlXp) / Math.max(1, nextLvlXp - prevLvlXp)) * 100))
  );

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0e0b1a] text-slate-100">
      {/* Subtle Arena Background */}
      <img
        src={BRAND_ASSETS.tableBackdrop}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-15"
      />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#0e0b1a]/85 via-[#130e24]/90 to-[#0e0b1a]" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-5 sm:px-6 lg:py-8">
        {/* Top Profile & Offline Status Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-500/15 pb-4">
          <button
            type="button"
            onClick={() => onNavigate('stats')}
            className="flex min-h-[44px] items-center gap-3 text-left transition hover:opacity-90"
          >
            <PlayerAvatar avatarId={profile.avatarId} size="md" ringColor="#f59e0b" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-white">{profile.username}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                <span className="font-mono-num text-amber-300">Level {profile.level}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{profile.xp} XP</span>
              </div>
              <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all"
                  style={{ width: `${lvlProgress}%` }}
                />
              </div>
            </div>
          </button>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-300 font-mono-num">
              <Coins className="h-4 w-4 text-amber-400" />
              <span>{profile.coins}</span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('rewards')}
              className={`relative flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                canClaimDaily
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Gift className="h-4 w-4 text-amber-400" />
              <span>{canClaimDaily ? 'Claim Reward' : 'Rewards'}</span>
            </button>
          </div>
        </header>

        {/* Main Content Grid: Hero Crest + Menu Actions */}
        <main className="my-auto grid grid-cols-1 items-center gap-8 py-6 lg:grid-cols-12">
          {/* Left Hero Column */}
          <section className="flex flex-col items-center text-center lg:col-span-5 lg:items-start lg:text-left">
            <SpiderEmblem size={96} />
            <h1 className="font-display mt-4 text-3xl font-bold tracking-wide text-amber-200 sm:text-4xl">
              {t(lang, 'appTitle')}
            </h1>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-300">
              {t(lang, 'offlineReady')} — {t(lang, 'freeForever')}. Challenge tactical computer opponents or pass-and-play with up to four friends.
            </p>

            {/* Primary Play Now CTA */}
            <div className="mt-6 flex w-full max-w-sm flex-col gap-3">
              {savedMatch && (
                <button
                  type="button"
                  onClick={onResumeSaved}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl border border-emerald-400/50 bg-emerald-600/90 px-5 text-base font-bold text-white shadow-lg transition hover:bg-emerald-500 active:scale-[0.98] whitespace-nowrap"
                >
                  <RotateCcw className="h-5 w-5" />
                  <span>{t(lang, 'resumeGame')}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onQuickPlay}
                className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-500 px-6 text-base font-bold text-slate-950 shadow-[0_8px_24px_rgba(245,158,11,0.35)] transition hover:brightness-105 active:scale-[0.98] whitespace-nowrap"
              >
                <Play className="h-5 w-5 fill-slate-950" />
                <span>{t(lang, 'playNow')}</span>
              </button>

              <PWAInstallButton />
            </div>
          </section>

          {/* Right Navigation Grid (All 8 Required Main Menu Items) */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
            <button
              type="button"
              onClick={() => onSelectMode('computer')}
              className="flex min-h-[72px] items-center gap-4 rounded-2xl border border-red-500/30 bg-[#1a132e]/90 p-4 text-left transition hover:border-red-400/60 hover:bg-[#23193d] active:scale-[0.99]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/20 text-red-400">
                <Bot className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-white">{t(lang, 'vsComputer')}</div>
                <div className="truncate text-xs text-slate-400">1v1, 1v2 or 1v3 · Easy to Hard AI</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('local')}
              className="flex min-h-[72px] items-center gap-4 rounded-2xl border border-blue-500/30 bg-[#1a132e]/90 p-4 text-left transition hover:border-blue-400/60 hover:bg-[#23193d] active:scale-[0.99]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400">
                <Users className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-white">{t(lang, 'localMultiplayer')}</div>
                <div className="truncate text-xs text-slate-400">2 to 4 players on this device</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('playerSetup')}
              className="flex min-h-[68px] items-center gap-4 rounded-2xl border border-emerald-500/25 bg-[#171129]/85 p-4 text-left transition hover:border-emerald-400/50 hover:bg-[#201738] active:scale-[0.99]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                <UserCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-white">{t(lang, 'selectPlayers')}</div>
                <div className="truncate text-xs text-slate-400">Names, avatars & token colors</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('rules')}
              className="flex min-h-[68px] items-center gap-4 rounded-2xl border border-purple-500/25 bg-[#171129]/85 p-4 text-left transition hover:border-purple-400/50 hover:bg-[#201738] active:scale-[0.99]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/20 text-purple-300">
                <BookOpen className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-white">{t(lang, 'gameRules')}</div>
                <div className="truncate text-xs text-slate-400">Safe stars, captures & exact finish</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('leaderboard')}
              className="flex min-h-[68px] items-center gap-4 rounded-2xl border border-amber-500/25 bg-[#171129]/85 p-4 text-left transition hover:border-amber-400/50 hover:bg-[#201738] active:scale-[0.99]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                <Trophy className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-white">{t(lang, 'leaderboard')}</div>
                <div className="truncate text-xs text-slate-400">Local hall of champions</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('stats')}
              className="flex min-h-[68px] items-center gap-4 rounded-2xl border border-white/10 bg-[#171129]/85 p-4 text-left transition hover:border-amber-400/40 hover:bg-[#201738] active:scale-[0.99]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-200">
                <BarChart3 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-white">{t(lang, 'playerStats')}</div>
                <div className="truncate text-xs text-slate-400">
                  {profile.gamesWon} wins · {profile.gamesPlayed} played
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('rewards')}
              className="flex min-h-[68px] items-center gap-4 rounded-2xl border border-white/10 bg-[#171129]/85 p-4 text-left transition hover:border-amber-400/40 hover:bg-[#201738] active:scale-[0.99]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                <Award className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-white">{t(lang, 'rewards')}</div>
                <div className="truncate text-xs text-slate-400">
                  {profile.unlockedAchievements.length}/10 badges · Daily bonus
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="flex min-h-[68px] items-center gap-4 rounded-2xl border border-white/10 bg-[#171129]/85 p-4 text-left transition hover:border-amber-400/40 hover:bg-[#201738] active:scale-[0.99]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-slate-200">
                <Settings className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-white">{t(lang, 'settings')}</div>
                <div className="truncate text-xs text-slate-400">Themes, audio, tokens & language</div>
              </div>
            </button>
          </section>
        </main>
      </div>
    </div>
  );
};
