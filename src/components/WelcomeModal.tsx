import { ArrowRight } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface WelcomeModalProps {
  isOpen: boolean;
  onComplete: (userName: string) => void;
  onSkip: () => void;
}

export function WelcomeModal({ isOpen, onComplete, onSkip }: WelcomeModalProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your name before getting started, or choose Skip for now.');
      return;
    }
    setError('');
    onComplete(trimmed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-dialog-title"
      aria-describedby="welcome-dialog-subtitle"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040710]/85 backdrop-blur-xl"
    >
      <div className="df-glass w-full max-w-md rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-3">
          <img
            src={`${import.meta.env.BASE_URL}icon.svg`}
            alt="DAILYFLOW"
            className="w-14 h-14 rounded-2xl df-accent-glow mx-auto"
          />
          <div className="space-y-1.5">
            <h1
              id="welcome-dialog-title"
              className="text-2xl sm:text-[26px] font-display font-bold text-white tracking-tight"
            >
              Welcome to DAILYFLOW
            </h1>
            <p id="welcome-dialog-subtitle" className="text-sm text-slate-300">
              Let&apos;s personalize your daily experience.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <div className="space-y-1.5 pb-1">
            <label htmlFor="welcome-name-input" className="sr-only">
              Enter your name
            </label>
            <input
              id="welcome-name-input"
              type="text"
              autoFocus
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter your name"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'welcome-name-error' : undefined}
              className={`w-full px-4 py-3 rounded-xl bg-white/[0.05] border text-sm sm:text-base text-white placeholder:text-slate-400 focus:outline-none transition-colors ${
                error
                  ? 'border-rose-400/70 focus:border-rose-400'
                  : 'border-white/[0.12] focus:border-indigo-400'
              }`}
            />
            {error && (
              <p id="welcome-name-error" role="alert" className="text-xs text-rose-300 px-1">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl df-accent-gradient df-accent-glow text-sm font-semibold text-white hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="w-full flex items-center justify-center px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            Skip for now
          </button>
        </form>
      </div>
    </div>
  );
}
