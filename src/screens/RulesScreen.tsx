import React from 'react';
import { ArrowLeft, Crown, Dice6, Shield, Swords, Target } from 'lucide-react';
import { t } from '../i18n/translations';
import type { LanguageCode } from '../types/game';

interface RulesScreenProps {
  lang: LanguageCode;
  onBack: () => void;
}

const RULES = [
  {
    icon: Dice6,
    color: 'text-amber-400',
    title: '1. Releasing Tokens',
    body: 'Roll a 6 on the 3D dice to release one of your 4 tokens from the Home Yard onto your colored Start Square.',
  },
  {
    icon: Target,
    color: 'text-purple-300',
    title: '2. Bonus Rolls & Three-Sixes',
    body: 'Rolling a 6, capturing an opponent, or guiding a token into the center Home grants an extra roll. Rolling three 6s in a row forfeits the third turn (configurable in Settings).',
  },
  {
    icon: Swords,
    color: 'text-red-400',
    title: '3. Capturing Opponents',
    body: 'Land on an unprotected square occupied by an opponent token to send it back to their Home Yard and earn a bonus roll.',
  },
  {
    icon: Shield,
    color: 'text-emerald-400',
    title: '4. Safe Star Squares',
    body: 'All 4 colored Start Squares and the 4 Star Squares are protected sanctuaries. Tokens resting on a safe square cannot be captured.',
  },
  {
    icon: Crown,
    color: 'text-yellow-300',
    title: '5. Exact Finish to Win',
    body: 'After circling the outer track, tokens enter your colored Home Column. An exact dice roll is required to reach the center triangle. First player to bring all 4 tokens home wins!',
  },
];

export const RulesScreen: React.FC<RulesScreenProps> = ({ lang, onBack }) => {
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
            {t(lang, 'gameRules')}
          </h1>
          <div className="w-16" />
        </div>

        <div className="mt-6 space-y-3">
          {RULES.map((rule) => {
            const Icon = rule.icon;
            return (
              <div
                key={rule.title}
                className="flex items-start gap-4 rounded-2xl border border-white/10 bg-[#171129] p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5">
                  <Icon className={`h-5 w-5 ${rule.color}`} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white">{rule.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    {rule.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
