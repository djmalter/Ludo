import React from 'react';
import { ArrowLeft, Calendar, Check, Trophy } from 'lucide-react';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { AVATAR_OPTIONS } from '../data/catalog';
import { t } from '../i18n/translations';
import { xpForNextLevel } from '../storage/localStore';
import type { LanguageCode, PlayerProfile } from '../types/game';

interface StatsScreenProps {
  profile: PlayerProfile;
  lang: LanguageCode;
  onUpdateProfile: (next: PlayerProfile) => void;
  onBack: () => void;
}

export const StatsScreen: React.FC<StatsScreenProps> = ({
  profile,
  lang,
  onUpdateProfile,
  onBack,
}) => {
  const winPct =
    profile.gamesPlayed > 0
      ? Math.round((profile.gamesWon / profile.gamesPlayed) * 100)
      : 0;
  const nextXp = xpForNextLevel(profile.level);

  return (
    <div className="min-h-screen w-full bg-[#0e0b1a] px-4 py-6 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-4xl">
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
            {t(lang, 'playerStats')}
          </h1>
          <div className="w-16" />
        </div>

        {/* Profile Editor */}
        <section className="mt-6 rounded-2xl border border-amber-500/25 bg-[#171129] p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <PlayerAvatar avatarId={profile.avatarId} size="lg" ringColor="#f59e0b" />
            <div className="flex-1">
              <label className="block text-xs text-slate-400" htmlFor="profile-username">
                Player Username
              </label>
              <input
                id="profile-username"
                type="text"
                maxLength={16}
                value={profile.username}
                onChange={(e) =>
                  onUpdateProfile({ ...profile, username: e.target.value })
                }
                className="mt-1 w-full max-w-xs rounded-xl border border-white/15 bg-[#0e0b1a] px-3.5 py-2 text-sm font-bold text-white focus:border-amber-400 focus:outline-none"
              />
              <div className="mt-2 text-xs text-slate-400 font-mono-num">
                Level {profile.level} · {profile.xp} / {nextXp} XP · {profile.coins} Coins
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="text-xs text-slate-400">Choose Profile Avatar</div>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {AVATAR_OPTIONS.map((av) => {
                const selected = profile.avatarId === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => onUpdateProfile({ ...profile, avatarId: av.id })}
                    className={`relative rounded-full p-0.5 transition ${
                      selected ? 'ring-2 ring-amber-400 scale-105' : 'opacity-70 hover:opacity-100'
                    }`}
                    title={av.name}
                  >
                    <PlayerAvatar avatarId={av.id} size="sm" />
                    {selected && (
                      <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-slate-950">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Key Statistics Grid */}
        <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Games Played', val: profile.gamesPlayed },
            { label: 'Games Won', val: profile.gamesWon },
            { label: 'Games Lost', val: profile.gamesLost },
            { label: 'Win Rate', val: `${winPct}%` },
            { label: 'Captures', val: profile.totalCaptures },
            { label: 'Tokens Homed', val: profile.totalTokensHomed },
            { label: 'Sixes Rolled', val: profile.totalSixes },
            { label: 'Best Streak', val: profile.bestWinStreak },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-[#171129] p-4"
            >
              <div className="text-xs text-slate-400">{stat.label}</div>
              <div className="mt-1 text-2xl font-bold text-amber-200 font-mono-num">
                {stat.val}
              </div>
            </div>
          ))}
        </section>

        {/* Match History */}
        <section className="mt-8">
          <h2 className="text-sm font-semibold text-slate-300">Recent Match History</h2>
          {profile.matchHistory.length === 0 ? (
            <div className="mt-3 rounded-2xl border border-white/10 bg-[#171129] p-6 text-center text-sm text-slate-400">
              No matches completed yet. Play a match to record your offline career history!
            </div>
          ) : (
            <div className="mt-3 space-y-2.5">
              {profile.matchHistory.map((m) => {
                const dateLabel = new Date(m.date).toLocaleDateString();
                return (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#171129] px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <Trophy
                        className={`h-5 w-5 ${
                          m.humanWon ? 'text-amber-400' : 'text-slate-500'
                        }`}
                      />
                      <div>
                        <div className="text-sm font-bold text-white">
                          Winner: {m.winnerName}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span>{m.mode === 'computer' ? `vs AI (${m.difficulty})` : 'Local Pass & Play'}</span>
                          <span aria-hidden="true">·</span>
                          <span>{m.playerCount} Players</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right text-xs text-slate-400 font-mono-num">
                      <div className="flex items-center justify-end gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{dateLabel}</span>
                      </div>
                      <div className="mt-0.5">{m.captures} captures</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
