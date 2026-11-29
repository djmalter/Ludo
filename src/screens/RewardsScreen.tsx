import React from 'react';
import { ArrowLeft, Award, Check, Coins, Gift, Lock, Sparkles } from 'lucide-react';
import {
  ACHIEVEMENTS,
  BOARD_THEMES,
  DAILY_REWARD_SCHEDULE,
  TOKEN_DESIGNS,
} from '../data/catalog';
import { t } from '../i18n/translations';
import { getTodayDateString } from '../storage/localStore';
import type {
  BoardThemeId,
  GameSettings,
  LanguageCode,
  PlayerProfile,
  TokenDesignId,
} from '../types/game';

interface RewardsScreenProps {
  profile: PlayerProfile;
  settings: GameSettings;
  lang: LanguageCode;
  onClaimDaily: () => void;
  onUnlockTheme: (id: BoardThemeId, cost: number) => void;
  onSelectTheme: (id: BoardThemeId) => void;
  onUnlockToken: (id: TokenDesignId, cost: number) => void;
  onSelectToken: (id: TokenDesignId) => void;
  onBack: () => void;
}

export const RewardsScreen: React.FC<RewardsScreenProps> = ({
  profile,
  settings,
  lang,
  onClaimDaily,
  onUnlockTheme,
  onSelectTheme,
  onUnlockToken,
  onSelectToken,
  onBack,
}) => {
  const today = getTodayDateString();
  const canClaimToday = profile.lastDailyClaimDate !== today;
  const activeDayIndex = profile.dailyStreak % 7;

  return (
    <div className="min-h-screen w-full bg-[#0e0b1a] px-4 py-6 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <button
            type="button"
            onClick={onBack}
            className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t(lang, 'back')}</span>
          </button>
          <h1 className="font-display text-lg font-bold text-amber-200 sm:text-xl">
            {t(lang, 'rewards')}
          </h1>
          <div className="flex items-center gap-1.5 text-sm font-bold text-amber-300 font-mono-num">
            <Coins className="h-4 w-4 text-amber-400" />
            <span>{profile.coins}</span>
          </div>
        </div>

        {/* Daily Rewards (Device Date Based) */}
        <section className="mt-6 rounded-2xl border border-amber-500/30 bg-[#171129] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
                <Gift className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Daily Check-In Rewards</h2>
                <p className="text-xs text-slate-400">
                  100% offline calendar bonus · Current streak: {profile.dailyStreak} days
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={!canClaimToday}
              onClick={onClaimDaily}
              className={`min-h-[44px] rounded-xl px-5 text-sm font-bold transition ${
                canClaimToday
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 active:scale-95'
                  : 'bg-white/5 text-slate-400 cursor-not-allowed'
              }`}
            >
              {canClaimToday ? 'Claim Today’s Bonus' : 'Claimed Today'}
            </button>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-2">
            {DAILY_REWARD_SCHEDULE.map((item, idx) => {
              const isPast = idx < activeDayIndex;
              const isToday = idx === activeDayIndex && canClaimToday;
              return (
                <div
                  key={item.day}
                  className={`flex flex-col items-center rounded-xl border p-2 text-center ${
                    isToday
                      ? 'border-amber-400 bg-amber-500/20'
                      : isPast
                        ? 'border-emerald-500/40 bg-emerald-500/10'
                        : 'border-white/10 bg-[#120d21]'
                  }`}
                >
                  <span className="text-[10px] font-semibold text-slate-400">D{item.day}</span>
                  <span className="mt-1 text-xs font-bold text-amber-300 font-mono-num">
                    {item.coins}
                  </span>
                  <span className="text-[10px] text-purple-300 font-mono-num">+{item.xp}xp</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Unlockable Board Themes & Token Designs */}
        <section className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-300">Board Themes</h2>
            <div className="mt-3 space-y-2.5">
              {Object.values(BOARD_THEMES).map((theme) => {
                const unlocked = profile.unlockedThemes.includes(theme.id);
                const equipped = settings.boardTheme === theme.id;
                const canAfford = profile.coins >= theme.cost;

                return (
                  <div
                    key={theme.id}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#171129] p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-9 w-9 shrink-0 rounded-xl border-2"
                        style={{
                          backgroundColor: theme.tileBg,
                          borderColor: theme.frameBorder,
                        }}
                      />
                      <div>
                        <div className="text-sm font-bold text-white">{theme.name}</div>
                        <div className="text-xs text-slate-400">{theme.subtitle}</div>
                      </div>
                    </div>

                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => onSelectTheme(theme.id)}
                        className={`min-h-[40px] rounded-xl px-3.5 text-xs font-bold transition whitespace-nowrap ${
                          equipped
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        {equipped ? 'Equipped' : 'Equip'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onUnlockTheme(theme.id, theme.cost)}
                        className={`flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition whitespace-nowrap ${
                          canAfford
                            ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                            : 'bg-white/5 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>{theme.cost}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-300">Token Designs</h2>
            <div className="mt-3 space-y-2.5">
              {Object.values(TOKEN_DESIGNS).map((design) => {
                const unlocked = profile.unlockedTokenDesigns.includes(design.id);
                const equipped = settings.tokenDesign === design.id;
                const canAfford = profile.coins >= design.cost;

                return (
                  <div
                    key={design.id}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#171129] p-3.5"
                  >
                    <div>
                      <div className="text-sm font-bold text-white">{design.name}</div>
                      <div className="text-xs text-slate-400">{design.subtitle}</div>
                    </div>

                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => onSelectToken(design.id)}
                        className={`min-h-[40px] rounded-xl px-3.5 text-xs font-bold transition whitespace-nowrap ${
                          equipped
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        {equipped ? 'Equipped' : 'Equip'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onUnlockToken(design.id, design.cost)}
                        className={`flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition whitespace-nowrap ${
                          canAfford
                            ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                            : 'bg-white/5 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>{design.cost}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Achievement Badges */}
        <section className="mt-8">
          <h2 className="text-sm font-semibold text-slate-300">
            Achievement Badges ({profile.unlockedAchievements.length}/{ACHIEVEMENTS.length})
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = profile.unlockedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`flex items-start gap-3 rounded-2xl border p-4 ${
                    unlocked
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-white/10 bg-[#171129]'
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      unlocked ? 'bg-emerald-500/25 text-emerald-300' : 'bg-white/5 text-slate-500'
                    }`}
                  >
                    {unlocked ? <Check className="h-5 w-5" /> : <Award className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-white">{ach.title}</div>
                    <p className="mt-0.5 text-xs text-slate-400">{ach.description}</p>
                    <div className="mt-2 flex items-center gap-3 text-[11px] font-mono-num">
                      <span className="flex items-center gap-1 text-amber-300">
                        <Coins className="h-3 w-3" />+{ach.rewardCoins}
                      </span>
                      <span className="flex items-center gap-1 text-purple-300">
                        <Sparkles className="h-3 w-3" />+{ach.rewardXp} XP
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
