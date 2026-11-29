import React, { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`flex items-center justify-center gap-2 rounded-xl bg-amber-500 font-semibold text-slate-950 shadow-sm hover:bg-amber-400 active:scale-[0.98] transition whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[44px] px-3.5 text-xs' : 'min-h-[48px] w-full px-4 text-sm'
        }`}
      >
        <Download className="h-4 w-4" />
        Install Offline App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`flex items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 font-medium text-amber-200 hover:bg-amber-500/20 transition whitespace-nowrap shrink-0 ${
            compact ? 'min-h-[44px] px-3.5 text-xs' : 'min-h-[48px] w-full px-4 text-sm'
          }`}
        >
          <Smartphone className="h-4 w-4" />
          Add to Home Screen
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border border-amber-500/30 bg-[#171129] p-6 shadow-2xl">
              <h3 className="font-display text-lg font-bold text-amber-200">Install on iPhone / iPad</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                1. Tap the <strong>Share</strong> button in Safari.<br />
                2. Scroll down and select <strong>Add to Home Screen</strong> to play Ludo Spider completely offline.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[44px] w-full rounded-xl bg-amber-500 font-semibold text-slate-950 hover:bg-amber-400"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
