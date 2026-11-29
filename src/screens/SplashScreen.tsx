import React, { useEffect, useState } from 'react';
import { SpiderEmblem } from '../components/SpiderEmblem';
import { BRAND_ASSETS } from '../data/catalog';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const t1 = window.setTimeout(() => setProgress(58), 260);
    const t2 = window.setTimeout(() => setProgress(100), 750);
    const t3 = window.setTimeout(onComplete, 1350);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <div
      onClick={onComplete}
      className="relative flex min-h-screen w-full cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#0e0b1a] px-6 text-center"
    >
      {/* Ambient Table Backdrop */}
      <img
        src={BRAND_ASSETS.tableBackdrop}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0e0b1a]/80 via-[#150e28]/75 to-[#0e0b1a]" />

      {/* Geometric SVG Spiderweb Halo */}
      <svg
        viewBox="0 0 320 320"
        aria-hidden="true"
        className="pointer-events-none absolute h-[340px] w-[340px] opacity-25"
      >
        <g stroke="#fbbf24" strokeWidth="1" fill="none">
          <circle cx="160" cy="160" r="55" />
          <circle cx="160" cy="160" r="95" />
          <circle cx="160" cy="160" r="138" />
          <line x1="160" y1="10" x2="160" y2="310" />
          <line x1="10" y1="160" x2="310" y2="160" />
          <line x1="54" y1="54" x2="266" y2="266" />
          <line x1="266" y1="54" x2="54" y2="266" />
        </g>
      </svg>

      <div className="relative z-10 flex flex-col items-center">
        <div className="animate-spider-float">
          <SpiderEmblem size={120} />
        </div>

        <h1 className="font-display mt-6 text-4xl font-bold tracking-wider text-amber-200 sm:text-5xl">
          LUDO SPIDER
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Offline Strategy Board Game
        </p>

        {/* Loading Bar */}
        <div className="mt-8 w-56 overflow-hidden rounded-full bg-slate-800/80 p-0.5 ring-1 ring-amber-500/30">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-red-500 via-amber-400 to-purple-500 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="mt-3 text-xs text-slate-400">Tap anywhere to enter</span>
      </div>
    </div>
  );
};
