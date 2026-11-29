import React from 'react';
import { ArrowLeft, Bot, Trophy, User } from 'lucide-react';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { t } from '../i18n/translations';
import type { LanguageCode, LeaderboardEntry } from '../types/game';

interface LeaderboardScreenProps {
  entries: LeaderboardEntry[];
  lang: LanguageCode;
  onBack: () => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  entries,
  lang,
  onBack,
}) => {
  return (
    <div className="min-h-screen w-full bg-[#0e0b1a] px-4 py-6 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-3xl">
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
            {t(lang, 'leaderboard')}
          </h1>
          <div className="w-16" />
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Offline Hall of Fame saved locally on this device across solo and pass-and-play matches.
        </p>

        <div className="mt-4 space-y-2.5">
          {entries.map((entry, idx) => {
            const winRate = entry.games > 0 ? Math.round((entry.wins / entry.games) * 100) : 0;
            return (
              <div
                key={entry.id}
                className={`flex items-center justify-between rounded-2xl border p-3.5 ${
                  idx === 0
                    ? 'border-amber-400/50 bg-amber-500/10'
                    : 'border-white/10 bg-[#171129]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center font-mono-num text-sm font-bold text-amber-300">
                    {idx === 0 ? <Trophy className="h-5 w-5 text-amber-400" /> : `#${idx + 1}`}
                  </div>
                  <PlayerAvatar avatarId={entry.avatarId} size="sm" />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-white">{entry.name}</span>
                      {entry.isAI ? (
                        <Bot className="h-3.5 w-3.5 text-amber-400" />
                      ) : (
                        <User className="h-3.5 w-3.5 text-emerald-400" />
                      )}
                    </div>
                    <div className="text-xs text-slate-400 font-mono-num">
                      {entry.wins}W · {entry.games}G · {winRate}% win
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono-num">
                  <div className="text-sm font-bold text-amber-300">{entry.xp} XP</div>
                  <div className="text-[11px] text-slate-400">{entry.captures} captures</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
