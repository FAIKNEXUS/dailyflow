import { Download, Share, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export function PWAInstallButton({ compact = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.12] text-slate-100 font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
          compact ? 'px-3 py-1.5 text-xs' : 'w-full px-3.5 py-2 text-xs'
        }`}
      >
        <Download className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.1] text-slate-200 font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
            compact ? 'px-3 py-1.5 text-xs' : 'w-full px-3.5 py-2 text-xs'
          }`}
        >
          <Share className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="df-glass w-full max-w-sm rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 id="ios-install-title" className="text-base font-display font-semibold text-white">
                  Install DAILYFLOW on iOS
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close installation guide"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-slate-300 list-decimal list-inside leading-relaxed">
                <li>
                  Tap the <span className="text-white font-medium">Share</span> button in Safari&apos;s
                  toolbar.
                </li>
                <li>
                  Scroll down and tap <span className="text-white font-medium">Add to Home Screen</span>.
                </li>
                <li>
                  Tap <span className="text-white font-medium">Add</span> to launch DAILYFLOW in
                  standalone mode.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2 rounded-xl df-accent-gradient text-sm font-medium text-white cursor-pointer"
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
}
