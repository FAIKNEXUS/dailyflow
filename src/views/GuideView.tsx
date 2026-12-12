import {
  ArrowLeft,
  ArrowUp,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Compass,
  Database,
  Flame,
  LayoutDashboard,
  Lightbulb,
  Settings,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { GUIDE_SECTIONS, GuideIconKey } from '../data/guideContent';
import { NavSection } from '../types/dailyflow';

interface GuideViewProps {
  onBackToDashboard: () => void;
  onNavigate: (section: NavSection) => void;
}

const SECTION_ICONS: Record<GuideIconKey, typeof Sparkles> = {
  sparkles: Sparkles,
  compass: Compass,
  dashboard: LayoutDashboard,
  tasks: CheckSquare,
  habits: Flame,
  calendar: CalendarDays,
  analytics: BarChart3,
  bell: Bell,
  settings: Settings,
  database: Database,
  offline: WifiOff,
  lightbulb: Lightbulb,
};

export function GuideView({ onBackToDashboard, onNavigate }: GuideViewProps) {
  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(`guide-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl df-accent-gradient df-accent-glow flex items-center justify-center text-white shrink-0 mt-0.5">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold text-white">How to Use DAILYFLOW</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              A clear, beginner-friendly walkthrough of every tool, setting, and offline feature.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.1] text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      {/* Table of Contents */}
      <nav aria-label="Guide sections" className="df-glass rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-display font-semibold text-white">Quick Contents</h2>
          <span className="text-xs text-slate-400">Jump to any section below</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {GUIDE_SECTIONS.map((sec) => {
            const Icon = SECTION_ICONS[sec.icon];
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="df-glass-soft df-glass-interactive rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <Icon className="w-4 h-4 text-indigo-300 shrink-0" />
                <span className="text-xs font-medium text-slate-200 truncate">
                  {sec.number}. {sec.title}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Guide Sections */}
      <div className="space-y-5">
        {GUIDE_SECTIONS.map((sec) => {
          const Icon = SECTION_ICONS[sec.icon];
          return (
            <section
              key={sec.id}
              id={`guide-${sec.id}`}
              className="df-glass rounded-2xl p-5 sm:p-6 space-y-4 scroll-mt-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center text-indigo-300 shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg font-display font-semibold text-white">
                      {sec.number}. {sec.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{sec.summary}</p>
                  </div>
                </div>

                {sec.actionSection && sec.actionLabel && (
                  <button
                    type="button"
                    onClick={() => onNavigate(sec.actionSection!)}
                    className="px-3.5 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.13] border border-white/[0.1] text-xs font-medium text-indigo-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap self-start shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    {sec.actionLabel}
                  </button>
                )}
              </div>

              {/* Short explanatory paragraphs */}
              <div className="space-y-2.5 text-sm text-slate-300 leading-relaxed">
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              {/* Numbered Steps */}
              {sec.steps && sec.steps.length > 0 && (
                <ol className="space-y-2.5 pt-1">
                  {sec.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-300 leading-relaxed">
                      <span className="font-mono-num text-xs font-semibold text-indigo-300 bg-white/[0.05] border border-white/[0.08] w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}

              {/* Feature / Concept Highlights */}
              {sec.highlights && sec.highlights.length > 0 && (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {sec.highlights.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl bg-white/[0.025] border border-white/[0.07] p-3.5 space-y-1"
                    >
                      <dt className="text-xs font-semibold text-white">{item.label}</dt>
                      <dd className="text-xs text-slate-300 leading-relaxed">{item.detail}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {/* Limitation or Important Behavior Note */}
              {sec.note && (
                <div className="rounded-xl bg-amber-500/10 border border-amber-400/20 px-4 py-3 text-xs text-amber-100/90 leading-relaxed">
                  {sec.note}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Bottom Return Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl df-accent-gradient df-accent-glow text-sm font-medium text-white hover:opacity-95 transition-opacity cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Back to Dashboard</span>
        </button>

        <button
          type="button"
          onClick={scrollToTop}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.09] text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowUp className="w-3.5 h-3.5" />
          <span>Back to top</span>
        </button>
      </div>
    </div>
  );
}
