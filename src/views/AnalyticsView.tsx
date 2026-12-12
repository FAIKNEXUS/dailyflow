import { useMemo, useState } from 'react';
import { DailyFlowState } from '../types/dailyflow';
import { computeAnalytics } from '../utils/taskEngine';

interface AnalyticsViewProps {
  state: DailyFlowState;
  todayStr: string;
}

export function AnalyticsView({ state, todayStr }: AnalyticsViewProps) {
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);

  const analytics = useMemo(() => computeAnalytics(state, todayStr), [state, todayStr]);

  const {
    todaySummary,
    weeklyTrend,
    monthlyTrend,
    weeklyTotals,
    monthlyTotals,
    categoryBreakdown,
    habitConsistency,
    overallHabitRate30,
  } = analytics;

  // Build SVG polyline points for 30-day completion rate trend
  const chartWidth = 640;
  const chartHeight = 180;
  const padX = 14;
  const padY = 18;
  const plotW = chartWidth - padX * 2;
  const plotH = chartHeight - padY * 2;

  const linePoints = monthlyTrend.map((day, i) => {
    const x = padX + (i / Math.max(monthlyTrend.length - 1, 1)) * plotW;
    const y = padY + plotH - (day.rate / 100) * plotH;
    return { x, y, day };
  });

  const polylineStr = linePoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    linePoints.length > 0
      ? `M ${linePoints[0].x.toFixed(1)},${(padY + plotH).toFixed(1)} ` +
        linePoints.map((p) => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') +
        ` L ${linePoints[linePoints.length - 1].x.toFixed(1)},${(padY + plotH).toFixed(1)} Z`
      : '';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">Productivity Analytics</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          All metrics are calculated directly from your recorded tasks, completions, and habit logs.
        </p>
      </div>

      {/* Top 4 KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="df-glass rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-slate-400">Today&apos;s Completion</p>
          <p className="mt-2 text-2xl sm:text-3xl font-display font-bold font-mono-num text-white">
            {todaySummary.rate}%
          </p>
          <p className="mt-1 text-xs text-slate-400 font-mono-num">
            {todaySummary.completed}/{todaySummary.total} tasks
          </p>
        </div>

        <div className="df-glass rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-slate-400">Weekly Productivity (7d)</p>
          <p className="mt-2 text-2xl sm:text-3xl font-display font-bold font-mono-num text-indigo-300">
            {weeklyTotals.rate}%
          </p>
          <p className="mt-1 text-xs text-slate-400 font-mono-num">
            {weeklyTotals.completed} done · {weeklyTotals.missed} missed
          </p>
        </div>

        <div className="df-glass rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-slate-400">Monthly Productivity (30d)</p>
          <p className="mt-2 text-2xl sm:text-3xl font-display font-bold font-mono-num text-purple-300">
            {monthlyTotals.rate}%
          </p>
          <p className="mt-1 text-xs text-slate-400 font-mono-num">
            {monthlyTotals.completed} done · {monthlyTotals.missed} missed
          </p>
        </div>

        <div className="df-glass rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-slate-400">Habit Consistency (30d)</p>
          <p className="mt-2 text-2xl sm:text-3xl font-display font-bold font-mono-num text-pink-300">
            {overallHabitRate30}%
          </p>
          <p className="mt-1 text-xs text-slate-400 font-mono-num">
            Across {state.habits.length} active habits
          </p>
        </div>
      </section>

      {/* Weekly Completed vs Missed Bar Chart + 30-Day Trend Line */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Weekly Completed vs Missed */}
        <section className="xl:col-span-6 df-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-display font-semibold text-white">
                Weekly Completed vs. Missed
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Last 7 days task outcomes</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-400" />
                Completed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-400/80" />
                Missed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-500/70" />
                Pending
              </span>
            </div>
          </div>

          {weeklyTotals.total === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No task occurrences recorded in the last 7 days.
            </div>
          ) : (
            <div className="pt-2">
              <div className="grid grid-cols-7 gap-2 items-end h-48">
                {weeklyTrend.map((day, idx) => {
                  const maxDayTotal = Math.max(...weeklyTrend.map((d) => d.total), 1);
                  const completedH = (day.completed / maxDayTotal) * 140;
                  const missedH = (day.missed / maxDayTotal) * 140;
                  const pendingH = (day.pending / maxDayTotal) * 140;
                  const isHovered = hoveredBarIdx === idx;

                  return (
                    <div
                      key={day.date}
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      onMouseLeave={() => setHoveredBarIdx(null)}
                      className="flex flex-col items-center justify-end h-full gap-2 relative"
                    >
                      {isHovered && (
                        <div className="absolute -top-2 z-10 px-2.5 py-1.5 rounded-lg bg-[#0d152a] border border-white/[0.15] text-[11px] text-white whitespace-nowrap shadow-xl pointer-events-none">
                          <span className="font-mono-num">
                            {day.completed} done · {day.missed} missed
                          </span>
                        </div>
                      )}
                      <span className="font-mono-num text-[11px] text-slate-400">{day.rate}%</span>
                      <div className="w-full max-w-[34px] flex flex-col-reverse rounded-md overflow-hidden bg-white/[0.04]">
                        {day.completed > 0 && (
                          <div
                            className="w-full bg-indigo-400 transition-all"
                            style={{ height: `${Math.max(completedH, 4)}px` }}
                          />
                        )}
                        {day.missed > 0 && (
                          <div
                            className="w-full bg-rose-400/80 transition-all"
                            style={{ height: `${Math.max(missedH, 4)}px` }}
                          />
                        )}
                        {day.pending > 0 && (
                          <div
                            className="w-full bg-slate-500/70 transition-all"
                            style={{ height: `${Math.max(pendingH, 4)}px` }}
                          />
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap">
                        {day.shortLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Monthly 30-Day Productivity Curve */}
        <section className="xl:col-span-6 df-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-display font-semibold text-white">
                30-Day Productivity Trend
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Daily completion percentage over the last 30 days
              </p>
            </div>
            <span className="font-mono-num text-sm font-semibold text-indigo-300">
              {monthlyTotals.rate}% avg
            </span>
          </div>

          {monthlyTotals.total === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No tasks scheduled in the last 30 days yet.
            </div>
          ) : (
            <div className="w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full h-48"
                role="img"
                aria-label="30-day completion percentage line chart"
              >
                <defs>
                  <linearGradient id="dfAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="rgba(139, 92, 246, 0.35)" />
                    <stop offset="100%" stopColor="rgba(59, 130, 246, 0.0)" />
                  </linearGradient>
                  <linearGradient id="dfLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="50%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid Lines */}
                {[0, 50, 100].map((val) => {
                  const y = padY + plotH - (val / 100) * plotH;
                  return (
                    <g key={val}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={chartWidth - padX}
                        y2={y}
                        stroke="rgba(255,255,255,0.08)"
                        strokeDasharray="3 4"
                      />
                      <text
                        x={padX + 2}
                        y={y - 4}
                        fill="rgba(148,163,184,0.7)"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {val}%
                      </text>
                    </g>
                  );
                })}

                <path d={areaPath} fill="url(#dfAreaGrad)" />
                <polyline
                  fill="none"
                  stroke="url(#dfLineGrad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylineStr}
                />
              </svg>
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono-num px-2">
                <span>{monthlyTrend[0]?.shortLabel}</span>
                <span>{monthlyTrend[Math.floor(monthlyTrend.length / 2)]?.shortLabel}</span>
                <span>{monthlyTrend[monthlyTrend.length - 1]?.shortLabel}</span>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Category Breakdown & Habit Consistency */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 df-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-display font-semibold text-white">
              Category Performance (30d)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Completion rate across your task categories
            </p>
          </div>

          {categoryBreakdown.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              Complete or schedule tasks to view category insights.
            </p>
          ) : (
            <div className="space-y-3.5">
              {categoryBreakdown.map((cat) => (
                <div key={cat.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{cat.category}</span>
                    <span className="font-mono-num text-slate-400">
                      {cat.completed}/{cat.total} done ·{' '}
                      <span className="text-white font-semibold">{cat.rate}%</span>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/[0.07] overflow-hidden">
                    <div
                      className="h-full df-accent-gradient rounded-full"
                      style={{ width: `${cat.rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-6 df-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="text-base font-display font-semibold text-white">
              Habit Consistency &amp; Streaks
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              30-day check-in consistency for each daily habit
            </p>
          </div>

          {habitConsistency.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              Add habits in the Daily Habits tab to track consistency.
            </p>
          ) : (
            <div className="space-y-3.5">
              {habitConsistency.map(({ habit, stats }) => (
                <div key={habit.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-medium text-slate-200 truncate">{habit.title}</span>
                    <span className="font-mono-num text-slate-400 shrink-0">
                      {stats.currentStreak}d streak ·{' '}
                      <span className="text-pink-300 font-semibold">{stats.rateLast30}%</span>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-white/[0.07] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                      style={{ width: `${stats.rateLast30}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
