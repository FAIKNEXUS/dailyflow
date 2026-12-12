import { Check, Edit3, Flame, Plus, Trash2, Trophy } from 'lucide-react';
import { Habit } from '../types/dailyflow';
import { formatTime12h, getLastNDays, parseLocalDate } from '../utils/dateUtils';
import { getHabitStats, getRecordKey } from '../utils/taskEngine';

interface HabitsViewProps {
  habits: Habit[];
  habitLogs: Record<string, string>;
  todayStr: string;
  onToggleHabit: (habit: Habit, dateStr: string) => void;
  onOpenNewHabit: () => void;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (habit: Habit) => void;
}

export function HabitsView({
  habits,
  habitLogs,
  todayStr,
  onToggleHabit,
  onOpenNewHabit,
  onEditHabit,
  onDeleteHabit,
}: HabitsViewProps) {
  const last7Days = getLastNDays(todayStr, 7);

  const completedTodayCount = habits.filter((h) =>
    Boolean(habitLogs[getRecordKey(h.id, todayStr)])
  ).length;

  const topStreak = habits.reduce((max, h) => {
    const s = getHabitStats(h, habitLogs, todayStr).currentStreak;
    return Math.max(max, s);
  }, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Daily Habits</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Build lasting consistency with daily check-ins and consecutive-day streaks.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewHabit}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl df-accent-gradient df-accent-glow text-sm font-medium text-white hover:opacity-95 cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Habit</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="df-glass rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-slate-400">Active Habits</p>
          <p className="mt-2 text-2xl font-display font-bold font-mono-num text-white">
            {habits.length}
          </p>
        </div>
        <div className="df-glass rounded-2xl p-4 sm:p-5">
          <p className="text-xs text-slate-400">Checked Off Today</p>
          <p className="mt-2 text-2xl font-display font-bold font-mono-num text-emerald-300">
            {completedTodayCount}/{habits.length}
          </p>
        </div>
        <div className="df-glass rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Top Active Streak</span>
            <Flame className="w-4 h-4 text-pink-400" />
          </div>
          <p className="mt-2 text-2xl font-display font-bold font-mono-num text-pink-300">
            {topStreak} {topStreak === 1 ? 'day' : 'days'}
          </p>
        </div>
      </div>

      {/* Habits List */}
      {habits.length === 0 ? (
        <div className="df-glass rounded-2xl py-14 px-6 text-center">
          <p className="text-base font-medium text-white">No daily habits added yet</p>
          <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
            Create habits like Morning Workout, Reading, Drinking Water, or Meditation to track your
            streaks every day.
          </p>
          <button
            type="button"
            onClick={onOpenNewHabit}
            className="mt-5 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl df-accent-gradient text-sm font-medium text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Habit</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {habits.map((habit) => {
            const stats = getHabitStats(habit, habitLogs, todayStr);
            const doneToday = Boolean(habitLogs[getRecordKey(habit.id, todayStr)]);

            return (
              <article
                key={habit.id}
                className="df-glass rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                {/* Left Info + Today Check-in */}
                <div className="flex items-start gap-4 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleHabit(habit, todayStr)}
                    aria-label={
                      doneToday
                        ? `Unmark "${habit.title}" for today`
                        : `Complete "${habit.title}" for today`
                    }
                    className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                      doneToday
                        ? 'df-accent-gradient text-white shadow-md'
                        : 'border border-white/25 bg-white/[0.03] hover:border-indigo-400'
                    }`}
                  >
                    {doneToday && <Check className="w-4 h-4 stroke-[2.5]" />}
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2
                        className={`text-base font-display font-semibold ${
                          doneToday ? 'text-slate-300' : 'text-white'
                        }`}
                      >
                        {habit.title}
                      </h2>
                      <span className="text-xs text-slate-400">· {habit.category}</span>
                      {habit.targetTime && (
                        <span className="text-xs font-mono-num text-slate-400">
                          · {formatTime12h(habit.targetTime)}
                        </span>
                      )}
                    </div>

                    {habit.description && (
                      <p className="text-xs text-slate-400 mt-1">{habit.description}</p>
                    )}

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2.5 text-xs">
                      <span className="inline-flex items-center gap-1 text-pink-300 font-medium">
                        <Flame className="w-3.5 h-3.5" />
                        <span className="font-mono-num">{stats.currentStreak}</span> day streak
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-300">
                        <Trophy className="w-3.5 h-3.5 text-amber-300" />
                        Best: <span className="font-mono-num">{stats.bestStreak}d</span>
                      </span>
                      <span className="text-slate-400">
                        30d consistency:{' '}
                        <span className="font-mono-num text-slate-200">{stats.rateLast30}%</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: 7-Day Interactive History Grid + Actions */}
                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-white/[0.06]">
                  <div className="flex items-center gap-1 sm:gap-1.5">
                    {last7Days.map((dayStr) => {
                      const checked = Boolean(habitLogs[getRecordKey(habit.id, dayStr)]);
                      const dt = parseLocalDate(dayStr);
                      const shortDay = dt.toLocaleDateString('en-US', { weekday: 'narrow' });
                      const isToday = dayStr === todayStr;

                      return (
                        <button
                          key={dayStr}
                          type="button"
                          onClick={() => onToggleHabit(habit, dayStr)}
                          title={`${habit.title} on ${dayStr}`}
                          className={`w-7 sm:w-8 h-10 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[11px] transition-colors cursor-pointer border ${
                            checked
                              ? 'bg-indigo-500/35 border-indigo-400/45 text-white'
                              : isToday
                                ? 'bg-white/[0.05] border-white/25 text-slate-200 hover:border-indigo-400'
                                : 'bg-white/[0.02] border-white/[0.07] text-slate-500 hover:text-slate-200'
                          }`}
                        >
                          <span>{shortDay}</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-85" />
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditHabit(habit)}
                      aria-label={`Edit "${habit.title}"`}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteHabit(habit)}
                      aria-label={`Delete "${habit.title}"`}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
