import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { DAILY_REWARD_SCHEDULE } from './data/catalog';
import { createInitialGameState } from './engine/ludoEngine';
import { GameBoardScreen } from './screens/GameBoardScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { MainMenuScreen } from './screens/MainMenuScreen';
import { ModeSelectScreen } from './screens/ModeSelectScreen';
import { PlayerSetupScreen } from './screens/PlayerSetupScreen';
import { RewardsScreen } from './screens/RewardsScreen';
import { RulesScreen } from './screens/RulesScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SplashScreen } from './screens/SplashScreen';
import { StatsScreen } from './screens/StatsScreen';
import { WinnerScreen } from './screens/WinnerScreen';
import {
  calculateLevelFromXp,
  evaluateAchievements,
  getTodayDateString,
  loadLeaderboard,
  loadProfile,
  loadSavedMatch,
  loadSettings,
  loadSetupDraft,
  recordMatchCompletion,
  resetProfileStats,
  saveActiveMatch,
  saveProfile,
  saveSettings,
  saveSetupDraft,
  unlockBoardTheme,
  unlockTokenDesign,
} from './storage/localStore';
import type {
  ActiveGameState,
  BoardThemeId,
  GameSettings,
  LeaderboardEntry,
  PlayerProfile,
  ScreenId,
  SetupDraft,
  TokenDesignId,
} from './types/game';

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('splash');
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());
  const [setupDraft, setSetupDraft] = useState<SetupDraft>(() => loadSetupDraft());
  const [savedMatch, setSavedMatch] = useState<ActiveGameState | null>(() => loadSavedMatch());
  const [activeGame, setActiveGame] = useState<ActiveGameState | null>(null);
  const [finishedGame, setFinishedGame] = useState<ActiveGameState | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard());
  const [rewardsSummary, setRewardsSummary] = useState<{
    xpEarned: number;
    coinsEarned: number;
    newlyUnlocked: string[];
    leveledUp: boolean;
  } | null>(null);

  // Sync audio engine whenever settings change
  useEffect(() => {
    soundEngine.syncSettings(
      settings.soundEnabled,
      settings.musicEnabled,
      settings.vibrationEnabled
    );
  }, [settings.soundEnabled, settings.musicEnabled, settings.vibrationEnabled]);

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    soundEngine.playClick();
    soundEngine.unlockAndStartMusicIfEnabled();
    setSettings(next);
    saveSettings(next);
  }, []);

  const handleUpdateProfile = useCallback((next: PlayerProfile) => {
    setProfile(next);
    saveProfile(next);
  }, []);

  const handleUpdateDraft = useCallback((next: SetupDraft) => {
    soundEngine.playClick();
    setSetupDraft(next);
    saveSetupDraft(next);
  }, []);

  const handleNavigate = useCallback((target: ScreenId) => {
    soundEngine.playClick();
    soundEngine.unlockAndStartMusicIfEnabled();
    if (target === 'leaderboard') {
      setLeaderboard(loadLeaderboard());
    }
    if (target === 'menu') {
      setSavedMatch(loadSavedMatch());
    }
    setScreen(target);
  }, []);

  const startMatchFromDraft = useCallback((draftToUse: SetupDraft) => {
    soundEngine.playClick();
    soundEngine.unlockAndStartMusicIfEnabled();
    const fresh = createInitialGameState(draftToUse);
    saveActiveMatch(fresh);
    setSavedMatch(fresh);
    setActiveGame(fresh);
    setFinishedGame(null);
    setRewardsSummary(null);
    setScreen('game');
  }, []);

  const handleQuickPlay = useCallback(() => {
    startMatchFromDraft(setupDraft);
  }, [setupDraft, startMatchFromDraft]);

  const handleSelectModeFromMenu = useCallback(
    (mode: 'computer' | 'local') => {
      soundEngine.playClick();
      const updatedSeats = setupDraft.seats.map((s, idx) => ({
        ...s,
        isAI: mode === 'computer' ? idx > 0 : false,
        name:
          idx === 0
            ? profile.username
            : mode === 'computer'
              ? idx === 1
                ? 'Cobalt Bot'
                : idx === 2
                  ? 'Solar Bot'
                  : 'Emerald Bot'
              : `Player ${idx + 1}`,
      }));
      const nextDraft: SetupDraft = { ...setupDraft, mode, seats: updatedSeats };
      setSetupDraft(nextDraft);
      saveSetupDraft(nextDraft);
      setScreen('modeSelect');
    },
    [profile.username, setupDraft]
  );

  const handleResumeSaved = useCallback(() => {
    const saved = loadSavedMatch();
    if (!saved) return;
    soundEngine.playClick();
    soundEngine.unlockAndStartMusicIfEnabled();
    setActiveGame(saved);
    setScreen('game');
  }, []);

  const handleMatchFinish = useCallback(
    (finalGame: ActiveGameState) => {
      saveActiveMatch(null);
      setSavedMatch(null);
      setFinishedGame(finalGame);

      const winner = finalGame.players.find((p) => p.finishedOrder === 1) ?? finalGame.players[0];
      const primaryHuman = finalGame.players.find((p) => !p.isAI) ?? finalGame.players[0];
      const humanWon = !winner.isAI;

      const summary = recordMatchCompletion(profile, {
        mode: finalGame.mode,
        playerCount: finalGame.playerCount,
        difficulty: finalGame.mode === 'computer' ? finalGame.aiDifficulty : undefined,
        winnerName: winner.name,
        winnerColor: winner.color,
        humanWon,
        primaryHumanCaptures: primaryHuman.captures,
        primaryHumanSixes: primaryHuman.sixesRolled,
        primaryHumanHomed: primaryHuman.tokens.filter((t) => t.progress === 56).length,
        durationSeconds: finalGame.elapsedSeconds,
        participants: finalGame.players.map((p) => ({
          name: p.name,
          avatarId: p.avatarId,
          isAI: p.isAI,
          won: p.color === winner.color,
          captures: p.captures,
        })),
      });

      setProfile(summary.updatedProfile);
      setLeaderboard(loadLeaderboard());
      setRewardsSummary({
        xpEarned: summary.xpEarned,
        coinsEarned: summary.coinsEarned,
        newlyUnlocked: summary.newlyUnlocked,
        leveledUp: summary.leveledUp,
      });
      setScreen('winner');
    },
    [profile]
  );

  const handleClaimDaily = useCallback(() => {
    const today = getTodayDateString();
    if (profile.lastDailyClaimDate === today) return;

    soundEngine.playHomeReached();
    const reward = DAILY_REWARD_SCHEDULE[profile.dailyStreak % 7];
    const nextXp = profile.xp + reward.xp;
    const baseNext: PlayerProfile = {
      ...profile,
      xp: nextXp,
      level: calculateLevelFromXp(nextXp),
      coins: profile.coins + reward.coins,
      lastDailyClaimDate: today,
      dailyStreak: profile.dailyStreak + 1,
    };
    const { profile: evaluated } = evaluateAchievements(baseNext);
    saveProfile(evaluated);
    setProfile(evaluated);
  }, [profile]);

  const handleUnlockTheme = useCallback(
    (id: BoardThemeId, cost: number) => {
      const updated = unlockBoardTheme(profile, id, cost);
      if (updated) {
        soundEngine.playTokenRelease();
        setProfile(updated);
        handleUpdateSettings({ ...settings, boardTheme: id });
      }
    },
    [handleUpdateSettings, profile, settings]
  );

  const handleUnlockToken = useCallback(
    (id: TokenDesignId, cost: number) => {
      const updated = unlockTokenDesign(profile, id, cost);
      if (updated) {
        soundEngine.playTokenRelease();
        setProfile(updated);
        handleUpdateSettings({ ...settings, tokenDesign: id });
      }
    },
    [handleUpdateSettings, profile, settings]
  );

  const handleResetStats = useCallback(() => {
    soundEngine.playClick();
    const reset = resetProfileStats();
    setProfile(reset);
    setLeaderboard(loadLeaderboard());
    saveActiveMatch(null);
    setSavedMatch(null);
  }, []);

  if (screen === 'splash') {
    return <SplashScreen onComplete={() => setScreen('menu')} />;
  }

  if (screen === 'menu') {
    return (
      <MainMenuScreen
        profile={profile}
        settings={settings}
        savedMatch={savedMatch}
        onNavigate={handleNavigate}
        onQuickPlay={handleQuickPlay}
        onSelectMode={handleSelectModeFromMenu}
        onResumeSaved={handleResumeSaved}
      />
    );
  }

  if (screen === 'modeSelect') {
    return (
      <ModeSelectScreen
        draft={setupDraft}
        lang={settings.language}
        onUpdateDraft={handleUpdateDraft}
        onProceedToSetup={() => handleNavigate('playerSetup')}
        onBack={() => handleNavigate('menu')}
      />
    );
  }

  if (screen === 'playerSetup') {
    return (
      <PlayerSetupScreen
        draft={setupDraft}
        lang={settings.language}
        onUpdateDraft={handleUpdateDraft}
        onStartMatch={() => startMatchFromDraft(setupDraft)}
        onBack={() => handleNavigate('menu')}
      />
    );
  }

  if (screen === 'game' && activeGame) {
    return (
      <GameBoardScreen
        key={activeGame.id}
        initialGame={activeGame}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onRestart={() => startMatchFromDraft(setupDraft)}
        onMatchFinish={handleMatchFinish}
        onExitToMenu={() => handleNavigate('menu')}
      />
    );
  }

  if (screen === 'winner' && finishedGame) {
    return (
      <WinnerScreen
        game={finishedGame}
        lang={settings.language}
        rewardsSummary={rewardsSummary}
        onPlayAgain={() => startMatchFromDraft(setupDraft)}
        onMainMenu={() => handleNavigate('menu')}
      />
    );
  }

  if (screen === 'rules') {
    return <RulesScreen lang={settings.language} onBack={() => handleNavigate('menu')} />;
  }

  if (screen === 'leaderboard') {
    return (
      <LeaderboardScreen
        entries={leaderboard}
        lang={settings.language}
        onBack={() => handleNavigate('menu')}
      />
    );
  }

  if (screen === 'stats') {
    return (
      <StatsScreen
        profile={profile}
        lang={settings.language}
        onUpdateProfile={handleUpdateProfile}
        onBack={() => handleNavigate('menu')}
      />
    );
  }

  if (screen === 'rewards') {
    return (
      <RewardsScreen
        profile={profile}
        settings={settings}
        lang={settings.language}
        onClaimDaily={handleClaimDaily}
        onUnlockTheme={handleUnlockTheme}
        onSelectTheme={(id) => handleUpdateSettings({ ...settings, boardTheme: id })}
        onUnlockToken={handleUnlockToken}
        onSelectToken={(id) => handleUpdateSettings({ ...settings, tokenDesign: id })}
        onBack={() => handleNavigate('menu')}
      />
    );
  }

  if (screen === 'settings') {
    return (
      <SettingsScreen
        settings={settings}
        profile={profile}
        onUpdateSettings={handleUpdateSettings}
        onResetStats={handleResetStats}
        onOpenRules={() => handleNavigate('rules')}
        onOpenRewards={() => handleNavigate('rewards')}
        onBack={() => handleNavigate('menu')}
      />
    );
  }

  return null;
}
