import React from 'react';
import { Award, Coins, Crown, Home, RotateCcw, Sparkles } from 'lucide-react';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { VictoryConfetti } from '../components/VictoryConfetti';
import { ACHIEVEMENTS, PLAYER_COLORS } from '../data/catalog';
import { computeRankings } from '../engine/ludoEngine';
import { t } from '../i18n/translations';
import type { ActiveGameState, LanguageCode } from '../types/game';

interface WinnerScreenProps {
  game: ActiveGameState;
  lang: LanguageCode;
  rewardsSummary: {
    xpEarned: number;
    coinsEarned: number;
    newlyUnlocked: string[];
    leveledUp: boolean;
  } | null;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export const WinnerScreen: React.FC<WinnerScreenProps> = ({
  game,
  lang,
  rewardsSummary,
  onPlayAgain,
  onMainMenu,
}) => {
  const rankings = computeRankings(game);
  const winner = rankings[0];
  const winnerPalette = PLAYER_COLORS[winner.color];

  const mins = Math.floor(game.elapsedSeconds / 60);
  const secs = game.elapsedSeconds % 60;
  const durationLabel = `${mins}m ${String(secs).padStart(2, '0')}s`;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0e0b1a] px-4 py-8 text-slate-100">
      <VictoryConfetti />

      <div className="relative z-10 mx-auto max-w-xl rounded-3xl border border-amber-500/35 bg-[#171129]/95 p-6 shadow-2xl sm:p-8">
        {/* Winner Crest */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/20 text-amber-400">
            <Crown className="h-7 w-7" />
          </div>
          <h1 className="font-display mt-3 text-3xl font-bold text-amber-200">
            {t(lang, 'victory')}
          </h1>

          <div className="mt-5">
            <PlayerAvatar avatarId={winner.avatarId} size="xl" ringColor={winnerPalette.primary} />
          </div>
          <h2 className="mt-3 text-xl font-bold text-white">{winner.name}</h2>
          <p className="mt-1 text-xs text-slate-400">
            {winnerPalette.label} · {durationLabel} · {game.moveCount} turns
          </p>
        </div>

        {/* Rewards Earned */}
        {rewardsSummary && (
          <div className="mt-6 rounded-2xl border border-amber-500/25 bg-[#120d21] p-4">
            <div className="flex items-center justify-around text-center">
              <div>
                <div className="text-xs text-slate-400">XP Earned</div>
                <div className="mt-1 flex items-center justify-center gap-1 text-lg font-bold text-purple-300 font-mono-num">
                  <Sparkles className="h-4 w-4 text-purple-400" />+{rewardsSummary.xpEarned}
                </div>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <div>
                <div className="text-xs text-slate-400">Coins Earned</div>
                <div className="mt-1 flex items-center justify-center gap-1 text-lg font-bold text-amber-300 font-mono-num">
                  <Coins className="h-4 w-4 text-amber-400" />+{rewardsSummary.coinsEarned}
                </div>
              </div>
            </div>

            {rewardsSummary.leveledUp && (
              <div className="mt-3 rounded-xl bg-amber-500/15 py-1.5 text-center text-xs font-bold text-amber-300">
                Level Up Achieved!
              </div>
            )}

            {rewardsSummary.newlyUnlocked.length > 0 && (
              <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3">
                {rewardsSummary.newlyUnlocked.map((achId) => {
                  const ach = ACHIEVEMENTS.find((a) => a.id === achId);
                  if (!ach) return null;
                  return (
                    <div key={achId} className="flex items-center gap-2 text-xs text-emerald-300">
                      <Award className="h-4 w-4 shrink-0" />
                      <span>Unlocked Badge: {ach.title}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Standings Table */}
        <div className="mt-6 space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Final Standings
          </h3>
          {rankings.map((r) => {
            const pal = PLAYER_COLORS[r.color];
            return (
              <div
                key={r.color}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#120d21] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3">
                  <span className="w-5 text-sm font-bold text-amber-300 font-mono-num">
                    #{r.rank}
                  </span>
                  <PlayerAvatar avatarId={r.avatarId} size="sm" ringColor={pal.primary} />
                  <div>
                    <div className="text-sm font-bold text-white">{r.name}</div>
                    <div className="text-[11px] text-slate-400">{pal.label}</div>
                  </div>
                </div>
                <div className="text-right text-xs text-slate-300 font-mono-num">
                  <div>{r.tokensHome}/4 Home</div>
                  <div className="text-slate-400">{r.captures} Captures</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 font-bold text-slate-950 hover:brightness-105 active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t(lang, 'playAgain')}</span>
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 font-semibold text-white hover:bg-white/10 active:scale-[0.98]"
          >
            <Home className="h-4 w-4" />
            <span>{t(lang, 'exitMenu')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
