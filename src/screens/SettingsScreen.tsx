import React, { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { ArrowLeft, BookOpen, Download, Globe, Music, Smartphone, Trash2, Volume2, Zap } from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { BOARD_THEMES, TOKEN_DESIGNS } from '../data/catalog';
import { t } from '../i18n/translations';
import type {
  AnimationSpeed,
  BoardThemeId,
  GameSettings,
  LanguageCode,
  PlayerProfile,
  TokenDesignId,
} from '../types/game';

interface SettingsScreenProps {
  settings: GameSettings;
  profile: PlayerProfile;
  onUpdateSettings: (next: GameSettings) => void;
  onResetStats: () => void;
  onOpenRules: () => void;
  onOpenRewards: () => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  profile,
  onUpdateSettings,
  onResetStats,
  onOpenRules,
  onOpenRewards,
  onBack,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const lang = settings.language;

  const ToggleRow = ({
    icon: Icon,
    label,
    checked,
    onChange,
  }: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    checked: boolean;
    onChange: (val: boolean) => void;
  }) => (
    <div className="flex min-h-[56px] items-center justify-between gap-4 border-b border-white/10 py-3 last:border-b-0">
      <div className="flex items-center gap-3">
        <Icon className="h-5 w-5 text-amber-400" />
        <span className="text-sm font-medium text-white">{label}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-amber-500' : 'bg-slate-700'
        }`}
      >
        <span
          className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );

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
            {t(lang, 'settings')}
          </h1>
          <div className="w-16" />
        </div>

        {/* Audio & Haptics */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-[#171129] px-4 py-2">
          <ToggleRow
            icon={Volume2}
            label={t(lang, 'soundEffects')}
            checked={settings.soundEnabled}
            onChange={(val) => onUpdateSettings({ ...settings, soundEnabled: val })}
          />
          <ToggleRow
            icon={Music}
            label={t(lang, 'bgMusic')}
            checked={settings.musicEnabled}
            onChange={(val) => onUpdateSettings({ ...settings, musicEnabled: val })}
          />
          <ToggleRow
            icon={Smartphone}
            label={t(lang, 'vibration')}
            checked={settings.vibrationEnabled}
            onChange={(val) => onUpdateSettings({ ...settings, vibrationEnabled: val })}
          />
        </section>

        {/* Gameplay & Animation */}
        <section className="mt-5 rounded-2xl border border-white/10 bg-[#171129] px-4 py-2">
          <div className="flex min-h-[56px] items-center justify-between gap-4 border-b border-white/10 py-3">
            <div className="flex items-center gap-3">
              <Zap className="h-5 w-5 text-amber-400" />
              <span className="text-sm font-medium text-white">{t(lang, 'animationSpeed')}</span>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-[#0e0b1a] p-1">
              {(['normal', 'fast'] as AnimationSpeed[]).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, animationSpeed: spd })}
                  className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold capitalize transition ${
                    settings.animationSpeed === spd
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>
          </div>

          <ToggleRow
            icon={Zap}
            label="Auto-Move When Only 1 Option"
            checked={settings.autoMoveSingleOption}
            onChange={(val) => onUpdateSettings({ ...settings, autoMoveSingleOption: val })}
          />
          <ToggleRow
            icon={BookOpen}
            label="Forfeit Turn on Three 6s"
            checked={settings.threeSixesRule}
            onChange={(val) => onUpdateSettings({ ...settings, threeSixesRule: val })}
          />
        </section>

        {/* Language & Themes */}
        <section className="mt-5 space-y-4 rounded-2xl border border-white/10 bg-[#171129] p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-amber-400" />
              <span className="text-sm font-medium text-white">{t(lang, 'language')}</span>
            </div>
            <select
              aria-label="Language"
              value={settings.language}
              onChange={(e) =>
                onUpdateSettings({ ...settings, language: e.target.value as LanguageCode })
              }
              className="min-h-[42px] rounded-xl border border-white/15 bg-[#0e0b1a] px-3 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="pt">Português</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-white">{t(lang, 'boardTheme')}</span>
            <select
              aria-label="Board Theme"
              value={settings.boardTheme}
              onChange={(e) =>
                onUpdateSettings({ ...settings, boardTheme: e.target.value as BoardThemeId })
              }
              className="min-h-[42px] rounded-xl border border-white/15 bg-[#0e0b1a] px-3 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
            >
              {profile.unlockedThemes.map((id) => (
                <option key={id} value={id}>
                  {BOARD_THEMES[id].name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-medium text-white">{t(lang, 'tokenDesign')}</span>
            <select
              aria-label="Token Design"
              value={settings.tokenDesign}
              onChange={(e) =>
                onUpdateSettings({ ...settings, tokenDesign: e.target.value as TokenDesignId })
              }
              className="min-h-[42px] rounded-xl border border-white/15 bg-[#0e0b1a] px-3 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
            >
              {profile.unlockedTokenDesigns.map((id) => (
                <option key={id} value={id}>
                  {TOKEN_DESIGNS[id].name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenRewards}
            className="min-h-[44px] w-full rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
          >
            Unlock More Themes & Tokens with Free Coins
          </button>
        </section>

        {/* Rules, Install & Reset */}
        <section className="mt-5 space-y-3">
          <PWAInstallButton />

          {!Capacitor.isNativePlatform() && (
            <a
              href="/downloads/LudoSpider.apk"
              download="LudoSpider.apk"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-600/20 text-sm font-semibold text-emerald-200 hover:bg-emerald-600/30 transition"
            >
              <Download className="h-4 w-4" />
              <span>Download Android APK (9.6 MB)</span>
            </a>
          )}

          <button
            type="button"
            onClick={onOpenRules}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#171129] text-sm font-semibold text-white hover:bg-white/10"
          >
            <BookOpen className="h-4 w-4 text-purple-300" />
            <span>{t(lang, 'gameRules')}</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 text-sm font-semibold text-red-300 hover:bg-red-500/20"
          >
            <Trash2 className="h-4 w-4" />
            <span>{t(lang, 'resetStats')}</span>
          </button>
        </section>
      </div>

      {/* Confirm Reset Modal */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-red-500/30 bg-[#171129] p-6 text-center shadow-2xl">
            <h2 className="font-display text-xl font-bold text-white">Reset All Statistics?</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              This will clear your match history, wins, XP, and leaderboard records on this device. Unlocked themes remain yours.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-slate-200 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetStats();
                  setConfirmReset(false);
                }}
                className="min-h-[44px] rounded-xl bg-red-600 text-sm font-bold text-white hover:bg-red-500"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
