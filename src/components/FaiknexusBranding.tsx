import { useState } from 'react';

interface FaiknexusBrandingProps {
  variant?: 'footer' | 'about';
}

const FAIKNEXUS_LOGO_PATH = `${import.meta.env.BASE_URL}assets/aistudio/FAIKNEXUS_Neon_Orbit_Emblem__1__9cf31207.png`;
const DAILYFLOW_ICON_PATH = `${import.meta.env.BASE_URL}icon.svg`;

export function FaiknexusBranding({ variant = 'footer' }: FaiknexusBrandingProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  if (variant === 'about') {
    return (
      <section className="df-glass rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5 min-w-0">
            <img
              src={DAILYFLOW_ICON_PATH}
              alt="DAILYFLOW app icon"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-xl shrink-0 border border-white/[0.1]"
            />
            <div className="min-w-0">
              <h2 className="text-base font-display font-semibold text-white">About DAILYFLOW</h2>
              <p className="text-xs text-slate-400 mt-1 max-w-md leading-relaxed">
                Personal daily life manager for routines, habits, calendar history, and offline
                productivity.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 border-t border-white/[0.08] md:pt-0 md:border-t-0 md:border-l md:pl-6 shrink-0">
            {!logoFailed ? (
              <img
                src={FAIKNEXUS_LOGO_PATH}
                alt="FAIKNEXUS official logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-14 w-auto object-contain shrink-0 select-none"
              />
            ) : (
              <span className="font-display font-bold text-sm tracking-wider text-indigo-300 shrink-0">
                FAIKNEXUS
              </span>
            )}
            <div className="text-center sm:text-left">
              <p className="text-xs sm:text-[13px] font-medium text-slate-200 tracking-[0.01em]">
                Created by Kaif | A FAIKNEXUS Initiative
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <footer className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-5 pb-3">
      <div className="border-t border-white/[0.07] pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3.5">
          <div className="h-12 px-2 py-1 rounded-xl bg-[#050811]/90 border border-white/[0.08] flex items-center justify-center shrink-0">
            {!logoFailed ? (
              <img
                src={FAIKNEXUS_LOGO_PATH}
                alt="FAIKNEXUS official logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-10 w-auto object-contain select-none"
              />
            ) : (
              <span className="font-display font-bold text-xs tracking-wider text-indigo-300">
                FAIKNEXUS
              </span>
            )}
          </div>
          <p className="text-xs sm:text-[13px] font-medium text-slate-300 tracking-[0.01em] text-center sm:text-left">
            Created by Kaif | A FAIKNEXUS Initiative
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>DAILYFLOW</span>
          <span aria-hidden="true">·</span>
          <span>Personal Daily Life Manager</span>
        </div>
      </div>
    </footer>
  );
}
