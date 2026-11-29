import React from 'react';
import { ArrowLeft, Bot, ChevronRight, Shield, Swords, Users, Zap } from 'lucide-react';
import { t } from '../i18n/translations';
import type { AIDifficulty, GameMode, LanguageCode, SetupDraft } from '../types/game';

interface ModeSelectScreenProps {
  draft: SetupDraft;
  lang: LanguageCode;
  onUpdateDraft: (next: SetupDraft) => void;
  onProceedToSetup: () => void;
  onBack: () => void;
}

export const ModeSelectScreen: React.FC<ModeSelectScreenProps> = ({
  draft,
  lang,
  onUpdateDraft,
  onProceedToSetup,
  onBack,
}) => {
  const setMode = (mode: GameMode) => {
    const seats = draft.seats.map((s, idx) => ({
      ...s,
      isAI: mode === 'computer' ? idx > 0 : false,
      name:
        mode === 'computer'
          ? idx === 0
            ? s.name
            : idx === 1
              ? 'Cobalt Bot'
              : idx === 2
                ? 'Solar Bot'
                : 'Emerald Bot'
          : idx === 0
            ? s.name
            : `Player ${idx + 1}`,
    }));
    onUpdateDraft({ ...draft, mode, seats });
  };

  const setCount = (playerCount: number) => {
    onUpdateDraft({ ...draft, playerCount });
  };

  const setDifficulty = (aiDifficulty: AIDifficulty) => {
    onUpdateDraft({ ...draft, aiDifficulty });
  };

  return (
    <div className="min-h-screen w-full bg-[#0e0b1a] px-4 py-6 text-slate-100 sm:px-6">
      <div className="mx-auto max-w-3xl">
        {/* Top Navigation */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <button
            type="button"
            onClick={onBack}
            className="flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-sm font-medium text-slate-300 hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t(lang, 'back')}</span>
          </button>
          <h1 className="font-display text-lg font-bold text-amber-200 sm:text-xl">Game Mode</h1>
          <div className="w-16" />
        </div>

        {/* Mode Type Toggle */}
        <section className="mt-6">
          <h2 className="text-sm font-semibold text-slate-300">Choose Play Style</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMode('computer')}
              className={`flex min-h-[84px] items-center gap-4 rounded-2xl border p-4 text-left transition ${
                draft.mode === 'computer'
                  ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
                  : 'border-white/10 bg-[#171129] hover:border-white/25'
              }`}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500/20 text-red-400">
                <Bot className="h-6 w-6" />
              </div>
              <div>
                <div className="text-base font-bold text-white">{t(lang, 'vsComputer')}</div>
                <div className="mt-0.5 text-xs text-slate-400">Solo offline match against AI bots</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMode('local')}
              className={`flex min-h-[84px] items-center gap-4 rounded-2xl border p-4 text-left transition ${
                draft.mode === 'local'
                  ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
                  : 'border-white/10 bg-[#171129] hover:border-white/25'
              }`}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <div className="text-base font-bold text-white">{t(lang, 'localMultiplayer')}</div>
                <div className="mt-0.5 text-xs text-slate-400">Pass & play with friends on one screen</div>
              </div>
            </button>
          </div>
        </section>

        {/* Player Count */}
        <section className="mt-8">
          <h2 className="text-sm font-semibold text-slate-300">
            {draft.mode === 'computer' ? 'Number of Opponents' : 'Number of Players'}
          </h2>
          <div className="mt-3 grid grid-cols-3 gap-3">
            {[
              { count: 2, label: draft.mode === 'computer' ? '1 vs 1' : '2 Players', sub: 'Opposite corners' },
              { count: 3, label: draft.mode === 'computer' ? '1 vs 2' : '3 Players', sub: 'Three-way duel' },
              { count: 4, label: draft.mode === 'computer' ? '1 vs 3' : '4 Players', sub: 'Full board battle' },
            ].map((opt) => (
              <button
                key={opt.count}
                type="button"
                onClick={() => setCount(opt.count)}
                className={`flex min-h-[76px] flex-col items-center justify-center rounded-2xl border p-3 text-center transition ${
                  draft.playerCount === opt.count
                    ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                    : 'border-white/10 bg-[#171129] text-slate-300 hover:border-white/25'
                }`}
              >
                <span className="text-base font-bold">{opt.label}</span>
                <span className="mt-1 text-xs text-slate-400">{opt.sub}</span>
              </button>
            ))}
          </div>
        </section>

        {/* AI Difficulty (shown when Computer mode selected) */}
        {draft.mode === 'computer' && (
          <section className="mt-8">
            <h2 className="text-sm font-semibold text-slate-300">Computer Intelligence</h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  id: 'easy' as AIDifficulty,
                  title: 'Easy',
                  desc: 'Relaxed movement and casual decisions.',
                  icon: Shield,
                  color: 'text-emerald-400',
                },
                {
                  id: 'medium' as AIDifficulty,
                  title: 'Medium',
                  desc: 'Hunts captures and values safe squares.',
                  icon: Zap,
                  color: 'text-amber-400',
                },
                {
                  id: 'hard' as AIDifficulty,
                  title: 'Hard',
                  desc: 'Threat-aware defense and tactical ambush.',
                  icon: Swords,
                  color: 'text-red-400',
                },
              ].map((diff) => {
                const Icon = diff.icon;
                const active = draft.aiDifficulty === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    onClick={() => setDifficulty(diff.id)}
                    className={`flex min-h-[96px] flex-col items-start rounded-2xl border p-4 text-left transition ${
                      active
                        ? 'border-amber-400 bg-amber-500/15'
                        : 'border-white/10 bg-[#171129] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className={`h-4 w-4 ${diff.color}`} />
                      <span className="text-sm font-bold text-white">{diff.title}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{diff.desc}</p>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Continue Button */}
        <div className="mt-10">
          <button
            type="button"
            onClick={onProceedToSetup}
            className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 px-6 text-base font-bold text-slate-950 shadow-lg hover:brightness-105 active:scale-[0.98]"
          >
            <span>Customize Players</span>
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
