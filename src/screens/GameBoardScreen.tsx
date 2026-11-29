import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bot,
  Clock,
  Home,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { Dice3D } from '../components/Dice3D';
import { LudoBoard } from '../components/LudoBoard';
import { PlayerAvatar } from '../components/PlayerAvatar';
import { BRAND_ASSETS, PLAYER_COLORS } from '../data/catalog';
import {
  chooseAIMove,
  executeTokenMove,
  getMovableTokenIds,
  getNextActivePlayerIndex,
  getTokenGridPosition,
  secureRandomDice,
} from '../engine/ludoEngine';
import { t } from '../i18n/translations';
import { saveActiveMatch } from '../storage/localStore';
import type { ActiveGameState, GameSettings } from '../types/game';

interface GameBoardScreenProps {
  initialGame: ActiveGameState;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onRestart: () => void;
  onMatchFinish: (finalGame: ActiveGameState) => void;
  onExitToMenu: () => void;
}

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const GameBoardScreen: React.FC<GameBoardScreenProps> = ({
  initialGame,
  settings,
  onUpdateSettings,
  onRestart,
  onMatchFinish,
  onExitToMenu,
}) => {
  const [game, setGame] = useState<ActiveGameState>(initialGame);
  const [paused, setPaused] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [hoppingTokenKey, setHoppingTokenKey] = useState<string | null>(null);
  const [overridePos, setOverridePos] = useState<{ key: string; row: number; col: number } | null>(
    null
  );

  const gameRef = useRef(game);
  gameRef.current = game;
  const unmountedRef = useRef(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
    };
  }, []);

  // Persist game state locally on every turn/move update
  useEffect(() => {
    saveActiveMatch(game);
  }, [game]);

  // Match timer
  useEffect(() => {
    if (paused || game.phase === 'GAME_OVER') return;
    const id = window.setInterval(() => {
      setGame((prev) =>
        prev.phase === 'GAME_OVER' ? prev : { ...prev, elapsedSeconds: prev.elapsedSeconds + 1 }
      );
    }, 1000);
    return () => clearInterval(id);
  }, [paused, game.phase]);

  const handleTokenSelect = useCallback(
    async (tokenId: number) => {
      const currentGame = gameRef.current;
      if (currentGame.phase !== 'SELECT_MOVE' || currentGame.diceValue === null) return;
      if (!currentGame.movableTokenIds.includes(tokenId)) return;

      const activePlayer = currentGame.players[currentGame.currentTurnIndex];
      const token = activePlayer.tokens[tokenId];
      const dice = currentGame.diceValue;

      // Switch to ANIMATING phase
      setGame((prev) => ({ ...prev, phase: 'ANIMATING', movableTokenIds: [] }));

      const tokenKey = `${activePlayer.color}_${tokenId}`;
      const stepDelay = settings.animationSpeed === 'fast' ? 75 : 130;

      if (token.progress === -1) {
        soundEngine.playTokenRelease();
        setHoppingTokenKey(tokenKey);
        await new Promise((r) => setTimeout(r, stepDelay + 60));
      } else {
        for (let step = 1; step <= dice; step++) {
          if (unmountedRef.current) return;
          const [r, c] = getTokenGridPosition(activePlayer.color, tokenId, token.progress + step);
          setOverridePos({ key: tokenKey, row: r, col: c });
          setHoppingTokenKey(tokenKey);
          soundEngine.playTokenStep(step - 1);
          await new Promise((res) => setTimeout(res, stepDelay));
        }
      }

      if (unmountedRef.current) return;
      setOverridePos(null);
      setHoppingTokenKey(null);

      const outcome = executeTokenMove(currentGame, tokenId);
      if (outcome.captured.length > 0) {
        soundEngine.playCapture();
      } else if (outcome.reachedHome) {
        soundEngine.playHomeReached();
      }

      setGame(outcome.nextState);

      if (outcome.winnerColor !== null) {
        soundEngine.playVictory();
        window.setTimeout(() => {
          if (!unmountedRef.current) {
            onMatchFinish(outcome.nextState);
          }
        }, 650);
      }
    },
    [onMatchFinish, settings.animationSpeed]
  );

  const handleRollDice = useCallback(() => {
    const current = gameRef.current;
    if (pausedRef.current || current.phase !== 'WAIT_ROLL') return;

    soundEngine.unlockAndStartMusicIfEnabled();
    soundEngine.playDiceRoll();

    setGame((prev) => ({ ...prev, phase: 'ROLLING' }));

    const rollDuration = settings.animationSpeed === 'fast' ? 300 : 480;
    window.setTimeout(() => {
      if (unmountedRef.current) return;
      const snapshot = gameRef.current;
      const rolled = secureRandomDice();
      const player = snapshot.players[snapshot.currentTurnIndex];

      // Update sixes counter
      const updatedPlayers = snapshot.players.map((p, idx) =>
        idx === snapshot.currentTurnIndex
          ? { ...p, sixesRolled: p.sixesRolled + (rolled === 6 ? 1 : 0) }
          : p
      );

      const nextSixes = rolled === 6 ? snapshot.consecutiveSixes + 1 : 0;

      // Three consecutive sixes forfeits turn if rule enabled
      if (settings.threeSixesRule && nextSixes >= 3) {
        const nextIdx = getNextActivePlayerIndex(updatedPlayers, snapshot.currentTurnIndex);
        setGame({
          ...snapshot,
          players: updatedPlayers,
          diceValue: rolled,
          consecutiveSixes: 0,
          phase: 'SELECT_MOVE',
          movableTokenIds: [],
          lastEventMessage: t(settings.language, 'threeSixes'),
        });
        window.setTimeout(() => {
          if (unmountedRef.current) return;
          setGame((prev) => ({
            ...prev,
            currentTurnIndex: nextIdx,
            diceValue: null,
            phase: 'WAIT_ROLL',
            lastEventMessage: `${prev.players[nextIdx].name}'s turn`,
          }));
        }, 850);
        return;
      }

      const movable = getMovableTokenIds(player, rolled);
      if (movable.length === 0) {
        const nextIdx = getNextActivePlayerIndex(updatedPlayers, snapshot.currentTurnIndex);
        setGame({
          ...snapshot,
          players: updatedPlayers,
          diceValue: rolled,
          consecutiveSixes: 0,
          phase: 'SELECT_MOVE',
          movableTokenIds: [],
          lastEventMessage: `${player.name} rolled ${rolled} — ${t(settings.language, 'noMoves')}`,
        });
        window.setTimeout(() => {
          if (unmountedRef.current) return;
          setGame((prev) => ({
            ...prev,
            currentTurnIndex: nextIdx,
            diceValue: null,
            phase: 'WAIT_ROLL',
            lastEventMessage: `${prev.players[nextIdx].name}'s turn`,
          }));
        }, 700);
        return;
      }

      setGame({
        ...snapshot,
        players: updatedPlayers,
        diceValue: rolled,
        consecutiveSixes: nextSixes,
        phase: 'SELECT_MOVE',
        movableTokenIds: movable,
        lastEventMessage: player.isAI
          ? `${player.name} rolled ${rolled}`
          : `${player.name} rolled ${rolled} — ${t(settings.language, 'chooseToken')}`,
      });

      // Optional auto-move when human has exactly 1 movable token (or all movable tokens are in yard)
      if (!player.isAI && settings.autoMoveSingleOption && movable.length === 1) {
        window.setTimeout(() => {
          if (!unmountedRef.current) {
            handleTokenSelect(movable[0]);
          }
        }, 260);
      }
    }, rollDuration);
  }, [handleTokenSelect, settings.animationSpeed, settings.autoMoveSingleOption, settings.language, settings.threeSixesRule]);

  // AI Turn Driver
  useEffect(() => {
    if (paused || game.phase === 'GAME_OVER') return;
    const activePlayer = game.players[game.currentTurnIndex];
    if (!activePlayer?.isAI) return;

    if (game.phase === 'WAIT_ROLL') {
      const timer = window.setTimeout(
        () => {
          handleRollDice();
        },
        settings.animationSpeed === 'fast' ? 350 : 620
      );
      return () => clearTimeout(timer);
    }

    if (game.phase === 'SELECT_MOVE' && game.movableTokenIds.length > 0) {
      const timer = window.setTimeout(
        () => {
          const chosen = chooseAIMove(gameRef.current);
          handleTokenSelect(chosen);
        },
        settings.animationSpeed === 'fast' ? 320 : 580
      );
      return () => clearTimeout(timer);
    }
  }, [
    game.phase,
    game.currentTurnIndex,
    game.movableTokenIds.length,
    paused,
    handleRollDice,
    handleTokenSelect,
    settings.animationSpeed,
    game.players,
  ]);

  const activePlayer = game.players[game.currentTurnIndex];
  const activePalette = PLAYER_COLORS[activePlayer.color];
  const canHumanRoll = !paused && !activePlayer.isAI && game.phase === 'WAIT_ROLL';

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#0e0b1a] text-slate-100">
      <img
        src={BRAND_ASSETS.tableBackdrop}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-20"
      />
      <div className="pointer-events-none fixed inset-0 bg-[#0e0b1a]/80" />

      {/* Compact Top HUD Bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setConfirmExit(true)}
            aria-label="Exit to main menu"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-[#171129]/90 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <Home className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume game' : 'Pause game'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-[#171129]/90 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-slate-300 font-mono-num">
          <Clock className="h-3.5 w-3.5 text-amber-400" />
          <span>{formatTimer(game.elapsedSeconds)}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
            }
            aria-label={settings.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition ${
              settings.soundEnabled
                ? 'border-amber-400/40 bg-amber-500/15 text-amber-300'
                : 'border-white/10 bg-[#171129]/90 text-slate-500'
            }`}
          >
            {settings.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ ...settings, musicEnabled: !settings.musicEnabled })
            }
            aria-label={settings.musicEnabled ? 'Mute background music' : 'Enable background music'}
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition ${
              settings.musicEnabled
                ? 'border-purple-400/40 bg-purple-500/20 text-purple-200'
                : 'border-white/10 bg-[#171129]/90 text-slate-500'
            }`}
          >
            <Music className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Arena Layout */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-4 px-3 pb-4 lg:flex-row lg:items-center lg:gap-8 lg:px-6">
        {/* Left/Top Player Roster */}
        <div className="grid w-full max-w-[540px] grid-cols-2 gap-2 lg:w-64 lg:grid-cols-1 lg:gap-3">
          {game.players.map((p, idx) => {
            const isCurrent = idx === game.currentTurnIndex && game.phase !== 'GAME_OVER';
            const pal = PLAYER_COLORS[p.color];
            const homeCount = p.tokens.filter((tok) => tok.progress === 56).length;

            return (
              <div
                key={p.color}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 transition-all ${
                  isCurrent ? 'bg-[#21173b]' : 'bg-[#150f26]/85 opacity-80'
                }`}
                style={{
                  borderColor: isCurrent ? pal.ring : 'rgba(255,255,255,0.08)',
                  boxShadow: isCurrent ? `0 0 18px ${pal.softBg}` : 'none',
                }}
              >
                <PlayerAvatar avatarId={p.avatarId} size="sm" ringColor={pal.primary} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-bold text-white sm:text-sm">
                      {p.name}
                    </span>
                    {p.isAI && <Bot className="h-3.5 w-3.5 shrink-0 text-amber-400" />}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400 font-mono-num">
                    <span>Home {homeCount}/4</span>
                    <span aria-hidden="true">·</span>
                    <span>Captures {p.captures}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Center 15x15 Ludo Board */}
        <div className="flex w-full max-w-[540px] flex-col items-center">
          <LudoBoard
            game={game}
            themeId={settings.boardTheme}
            tokenDesign={settings.tokenDesign}
            hoppingTokenKey={hoppingTokenKey}
            overridePosition={overridePos}
            onTokenSelect={handleTokenSelect}
          />
        </div>

        {/* Bottom / Right Thumb-Zone Dice & Event Dock */}
        <div className="flex w-full max-w-[540px] flex-row items-center justify-between gap-4 rounded-2xl border border-amber-500/25 bg-[#171129]/95 p-3.5 shadow-xl lg:w-72 lg:flex-col lg:items-stretch lg:p-5">
          <div className="min-w-0 flex-1 lg:text-center">
            <div className="flex items-center gap-2 lg:justify-center">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: activePalette.primary }}
              />
              <span className="truncate text-sm font-bold text-white">
                {activePlayer.name}
              </span>
            </div>
            <p className="mt-1 text-xs leading-snug text-amber-200/90 lg:min-h-[32px]">
              {game.lastEventMessage}
            </p>
            {game.diceValue !== null && (
              <div className="mt-1.5 text-xs text-slate-400 font-mono-num">
                Rolled: <span className="font-bold text-amber-300">{game.diceValue}</span>
              </div>
            )}
          </div>

          <div className="flex shrink-0 flex-col items-center gap-2">
            <Dice3D
              value={game.diceValue}
              rolling={game.phase === 'ROLLING'}
              canRoll={canHumanRoll}
              accentColor={activePlayer.color}
              onRoll={handleRollDice}
              size={60}
            />
            <button
              type="button"
              onClick={handleRollDice}
              disabled={!canHumanRoll}
              className={`min-h-[44px] rounded-xl px-4 text-xs font-bold transition whitespace-nowrap lg:w-full ${
                canHumanRoll
                  ? 'bg-amber-500 text-slate-950 shadow-md hover:bg-amber-400 active:scale-95'
                  : 'bg-white/5 text-slate-500 cursor-not-allowed'
              }`}
            >
              {game.phase === 'ROLLING'
                ? t(settings.language, 'rolling')
                : activePlayer.isAI
                  ? t(settings.language, 'aiThinking')
                  : game.phase === 'SELECT_MOVE'
                    ? t(settings.language, 'chooseToken')
                    : t(settings.language, 'rollDice')}
            </button>
          </div>
        </div>
      </main>

      {/* Pause Modal */}
      {paused && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-amber-500/30 bg-[#171129] p-6 text-center shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-amber-200">
              {t(settings.language, 'paused')}
            </h2>
            <p className="mt-1 text-xs text-slate-400">Your match progress is saved automatically offline.</p>
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-500 font-bold text-slate-950 hover:bg-amber-400"
              >
                <Play className="h-4 w-4 fill-slate-950" />
                {t(settings.language, 'resume')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaused(false);
                  onRestart();
                }}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 font-semibold text-white hover:bg-white/10"
              >
                <RotateCcw className="h-4 w-4" />
                {t(settings.language, 'restart')}
              </button>
              <button
                type="button"
                onClick={onExitToMenu}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 font-semibold text-red-200 hover:bg-red-500/20"
              >
                <Home className="h-4 w-4" />
                {t(settings.language, 'exitMenu')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      {confirmExit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-amber-500/30 bg-[#171129] p-6 text-center shadow-2xl">
            <h2 className="font-display text-xl font-bold text-white">Leave Match?</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Your game is saved locally, so you can resume anytime from the Main Menu.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="min-h-[44px] rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-slate-200 hover:bg-white/10"
              >
                Stay
              </button>
              <button
                type="button"
                onClick={onExitToMenu}
                className="min-h-[44px] rounded-xl bg-amber-500 text-sm font-bold text-slate-950 hover:bg-amber-400"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
