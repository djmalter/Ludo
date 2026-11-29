import React from 'react';
import { ArrowLeft, Bot, Play, User } from 'lucide-react';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { AVATAR_OPTIONS, PLAYER_COLORS } from '../data/catalog';
import { t } from '../i18n/translations';
import type { AIDifficulty, LanguageCode, PlayerColor, SetupDraft } from '../types/game';

interface PlayerSetupScreenProps {
  draft: SetupDraft;
  lang: LanguageCode;
  onUpdateDraft: (next: SetupDraft) => void;
  onStartMatch: () => void;
  onBack: () => void;
}

const ALL_COLORS: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

export const PlayerSetupScreen: React.FC<PlayerSetupScreenProps> = ({
  draft,
  lang,
  onUpdateDraft,
  onStartMatch,
  onBack,
}) => {
  const activeIndices =
    draft.playerCount === 2 ? [0, 2] : draft.playerCount === 3 ? [0, 1, 2] : [0, 1, 2, 3];

  const updateSeat = (seatIdx: number, patch: Partial<SetupDraft['seats'][number]>) => {
    const seats = [...draft.seats];
    // If changing color, swap with whichever seat currently owns that color so all 4 stay unique
    if (patch.color && patch.color !== seats[seatIdx].color) {
      const otherIdx = seats.findIndex((s) => s.color === patch.color);
      if (otherIdx !== -1) {
        seats[otherIdx] = { ...seats[otherIdx], color: seats[seatIdx].color };
      }
    }
    seats[seatIdx] = { ...seats[seatIdx], ...patch };
    onUpdateDraft({ ...draft, seats });
  };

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
            {t(lang, 'selectPlayers')}
          </h1>
          <div className="w-16" />
        </div>

        {/* Quick Mode + Difficulty Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#171129] p-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateDraft({
                  ...draft,
                  mode: 'computer',
                  seats: draft.seats.map((s, idx) => ({ ...s, isAI: idx > 0 })),
                })
              }
              className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition whitespace-nowrap ${
                draft.mode === 'computer'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              vs Computer
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateDraft({
                  ...draft,
                  mode: 'local',
                  seats: draft.seats.map((s) => ({ ...s, isAI: false })),
                })
              }
              className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition whitespace-nowrap ${
                draft.mode === 'local'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              Local Pass & Play
            </button>
          </div>

          <div className="flex items-center gap-2">
            {[2, 3, 4].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => onUpdateDraft({ ...draft, playerCount: cnt })}
                className={`min-h-[40px] rounded-lg px-3 text-xs font-semibold transition whitespace-nowrap ${
                  draft.playerCount === cnt
                    ? 'bg-purple-600 text-white'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {cnt}P
              </button>
            ))}

            {draft.mode === 'computer' && (
              <select
                aria-label="AI Difficulty"
                value={draft.aiDifficulty}
                onChange={(e) =>
                  onUpdateDraft({ ...draft, aiDifficulty: e.target.value as AIDifficulty })
                }
                className="min-h-[40px] rounded-lg border border-white/15 bg-[#120d21] px-3 text-xs font-semibold text-amber-200 focus:border-amber-400 focus:outline-none"
              >
                <option value="easy">AI: Easy</option>
                <option value="medium">AI: Medium</option>
                <option value="hard">AI: Hard</option>
              </select>
            )}
          </div>
        </div>

        {/* Player Cards Grid */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {activeIndices.map((seatIdx, displayIdx) => {
            const seat = draft.seats[seatIdx];
            const isAI = draft.mode === 'computer' && displayIdx > 0;
            const palette = PLAYER_COLORS[seat.color];

            return (
              <div
                key={seatIdx}
                className="rounded-2xl border border-white/10 bg-[#171129] p-4"
                style={{ boxShadow: `inset 0 1px 0 ${palette.softBg}` }}
              >
                <div className="flex items-center gap-3">
                  <PlayerAvatar avatarId={seat.avatarId} size="md" ringColor={palette.primary} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      {isAI ? <Bot className="h-3.5 w-3.5 text-amber-400" /> : <User className="h-3.5 w-3.5 text-emerald-400" />}
                      <span>
                        {isAI ? `Computer (${draft.aiDifficulty})` : `Player ${displayIdx + 1}`}
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={14}
                      value={seat.name}
                      onChange={(e) => updateSeat(seatIdx, { name: e.target.value })}
                      placeholder={isAI ? `Bot ${displayIdx}` : `Player ${displayIdx + 1}`}
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#0e0b1a] px-3 py-1.5 text-sm font-semibold text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Color Selector */}
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Token Color</span>
                  <div className="flex items-center gap-2">
                    {ALL_COLORS.map((c) => {
                      const cPal = PLAYER_COLORS[c];
                      const selected = seat.color === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => updateSeat(seatIdx, { color: c })}
                          aria-label={`Select ${cPal.label}`}
                          className={`h-8 w-8 rounded-full transition-transform ${
                            selected ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#171129]' : 'opacity-75 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: cPal.primary }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Avatar Picker */}
                <div className="mt-4">
                  <span className="text-xs text-slate-400">Avatar</span>
                  <div className="mt-2 grid grid-cols-8 gap-1.5">
                    {AVATAR_OPTIONS.map((av) => {
                      const active = seat.avatarId === av.id;
                      return (
                        <button
                          key={av.id}
                          type="button"
                          onClick={() => updateSeat(seatIdx, { avatarId: av.id })}
                          title={av.name}
                          className={`flex items-center justify-center rounded-full p-0.5 transition ${
                            active ? 'ring-2 ring-amber-400 scale-105' : 'opacity-65 hover:opacity-100'
                          }`}
                        >
                          <PlayerAvatar avatarId={av.id} size="xs" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Start Match CTA */}
        <div className="mt-8">
          <button
            type="button"
            onClick={onStartMatch}
            className="flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-500 px-6 text-base font-bold text-slate-950 shadow-[0_8px_24px_rgba(245,158,11,0.3)] hover:brightness-105 active:scale-[0.98]"
          >
            <Play className="h-5 w-5 fill-slate-950" />
            <span>{t(lang, 'startMatch')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
