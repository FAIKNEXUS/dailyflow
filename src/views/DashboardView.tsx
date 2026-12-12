import {
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  ListChecks,
  Plus,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { TaskRow } from '../components/TaskRow';
import {
  Habit,
  NavSection,
  Task,
  TaskOccurrence,
} from '../types/dailyflow';
import {
  formatLongDate,
  formatShortDate,
  formatTime12h,
  getTimeGreeting,
} from '../utils/dateUtils';
import { getHabitStats, getRecordKey } from '../utils/taskEngine';

interface DashboardViewProps {
  userName: string;
  todayStr: string;
  todayOccurrences: TaskOccurrence[];
  upcomingGroups: { date: string; occurrences: TaskOccurrence[] }[];
  habits: Habit[];
  habitLogs: Record<string, string>;
  onToggleTask: (task: Task, dateStr: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onOpenNewTask: () => void;
  onQuickAddTask: (title: string) => void;
  onToggleHabit: (habit: Habit, dateStr: string) => void;
  onNavigate: (section: NavSection) => void;
}

export function DashboardView({
  userName,
  todayStr,
  todayOccurrences,
  upcomingGroups,
  habits,
  habitLogs,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onOpenNewTask,
  onQuickAddTask,
  onToggleHabit,
  onNavigate,
}: DashboardViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [quickTitle, setQuickTitle] = useState('');

  const greeting = getTimeGreeting(new Date());
  const formattedDate = formatLongDate(todayStr);

  const stats = useMemo(() => {
    const total = todayOccurrences.length;
    const completed = todayOccurrences.filter((o) => o.status === 'completed').length;
    const pending = total - completed;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, percentage };
  }, [todayOccurrences]);

  const filteredToday = useMemo(() => {
    if (statusFilter === 'all') return todayOccurrences;
    return todayOccurrences.filter((o) => o.status === statusFilter);
  }, [todayOccurrences, statusFilter]);

  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (stats.percentage / 100) * ringCircumference;

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    onQuickAddTask(quickTitle.trim());
    setQuickTitle('');
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Progress Hero */}
      <section className="df-glass rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-indigo-300">{formattedDate}</p>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight break-words">
              {userName.trim() ? `${greeting}, ${userName.trim()}!` : `${greeting}!`}
            </h1>
            <p className="text-sm sm:text-base text-slate-300">
              Let&apos;s make today productive.{' '}
              <span className="text-slate-200 font-medium">
                Today&apos;s Progress:{' '}
                <span className="font-mono-num text-white">
                  {stats.completed}/{stats.total}
                </span>{' '}
                completed
              </span>
            </p>
          </div>

          {/* Daily Progress Visualization Ring + Linear Bar */}
          <div className="flex items-center gap-5 shrink-0">
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                <defs>
                  <linearGradient id="dfRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="55%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={ringRadius}
                  fill="none"
                  stroke="url(#dfRingGrad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono-num text-lg font-semibold text-white">
                  {stats.percentage}%
                </span>
              </div>
            </div>

            <div className="space-y-2 min-w-[140px]">
              <div className="text-xs text-slate-400">Daily completion</div>
              <div className="w-36 h-2 rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full df-accent-gradient rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${stats.percentage}%` }}
                />
              </div>
              <button
                type="button"
                onClick={onOpenNewTask}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 hover:text-indigo-200 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Schedule a task</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="df-glass rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Completion Rate</span>
            <CheckCircle2 className="w-4 h-4 text-indigo-300" />
          </div>
          <p className="mt-2.5 text-2xl sm:text-3xl font-display font-bold font-mono-num text-white">
            {stats.percentage}%
          </p>
          <p className="mt-1 text-xs text-slate-400">Today&apos;s pace</p>
        </div>

        <div className="df-glass rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Completed Tasks</span>
            <Check className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="mt-2.5 text-2xl sm:text-3xl font-display font-bold font-mono-num text-emerald-300">
            {stats.completed}
          </p>
          <p className="mt-1 text-xs text-slate-400">Finished today</p>
        </div>

        <div className="df-glass rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Pending Tasks</span>
            <Clock className="w-4 h-4 text-amber-300" />
          </div>
          <p className="mt-2.5 text-2xl sm:text-3xl font-display font-bold font-mono-num text-amber-200">
            {stats.pending}
          </p>
          <p className="mt-1 text-xs text-slate-400">Remaining today</p>
        </div>

        <div className="df-glass rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Scheduled</span>
            <ListChecks className="w-4 h-4 text-purple-300" />
          </div>
          <p className="mt-2.5 text-2xl sm:text-3xl font-display font-bold font-mono-num text-white">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-slate-400">Active today</p>
        </div>
      </section>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Today's Task List */}
        <section className="lg:col-span-7 df-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-display font-semibold text-white">Today&apos;s Tasks</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Check off tasks as you finish them—recurring routines reset cleanly tomorrow.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
              {(['all', 'pending', 'completed'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap ${
                    statusFilter === tab
                      ? 'bg-white/[0.14] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Add Task Bar */}
          <form onSubmit={handleQuickSubmit} className="flex gap-2">
            <input
              type="text"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="Quick add a task for today..."
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.09] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition-colors"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-white/[0.09] hover:bg-white/[0.14] border border-white/[0.1] text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Add
            </button>
          </form>

          {/* Task List */}
          {filteredToday.length === 0 ? (
            <div className="py-10 px-4 text-center rounded-xl border border-dashed border-white/[0.1] bg-white/[0.015]">
              <p className="text-sm font-medium text-slate-200">
                {todayOccurrences.length === 0
                  ? 'No tasks scheduled for today'
                  : `No ${statusFilter} tasks for today`}
              </p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                {todayOccurrences.length === 0
                  ? 'Add a one-time task or set up a daily recurring routine to build momentum.'
                  : 'Try switching the filter or adding another task above.'}
              </p>
              {todayOccurrences.length === 0 && (
                <button
                  type="button"
                  onClick={onOpenNewTask}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl df-accent-gradient text-xs font-medium text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add First Task</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredToday.map((occ) => (
                <TaskRow
                  key={`${occ.task.id}-${occ.date}`}
                  occurrence={occ}
                  onToggleComplete={onToggleTask}
                  onEditTask={onEditTask}
                  onDeleteTask={onDeleteTask}
                />
              ))}
            </div>
          )}

          {todayOccurrences.length > 0 && (
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 hover:text-indigo-200 cursor-pointer"
              >
                <span>Manage all tasks &amp; filters</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </section>

        {/* Right: Daily Habits Quick Check-in + Upcoming Tasks */}
        <div className="lg:col-span-5 space-y-6">
          {/* Today's Habits Quick Check-in */}
          <section className="df-glass rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-pink-400" />
                <h2 className="text-base font-display font-semibold text-white">Daily Habits</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('habits')}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 cursor-pointer"
              >
                View all
              </button>
            </div>

            {habits.length === 0 ? (
              <div className="py-6 text-center rounded-xl border border-dashed border-white/[0.1]">
                <p className="text-xs text-slate-400">No daily habits tracked yet.</p>
                <button
                  type="button"
                  onClick={() => onNavigate('habits')}
                  className="mt-2 text-xs font-medium text-indigo-300 hover:text-indigo-200 cursor-pointer"
                >
                  Create your first habit
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {habits.slice(0, 5).map((habit) => {
                  const doneToday = Boolean(habitLogs[getRecordKey(habit.id, todayStr)]);
                  const statsHabit = getHabitStats(habit, habitLogs, todayStr);
                  return (
                    <button
                      key={habit.id}
                      type="button"
                      onClick={() => onToggleHabit(habit, todayStr)}
                      className="w-full df-glass-soft df-glass-interactive rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                            doneToday
                              ? 'df-accent-gradient text-white'
                              : 'border border-white/25 bg-white/[0.03]'
                          }`}
                        >
                          {doneToday && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${
                              doneToday ? 'line-through text-slate-400' : 'text-slate-100'
                            }`}
                          >
                            {habit.title}
                          </p>
                          <p className="text-xs text-slate-400 truncate">
                            {habit.category}
                            {habit.targetTime ? ` · ${formatTime12h(habit.targetTime)}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-num text-xs text-pink-300 shrink-0 whitespace-nowrap">
                        {statsHabit.currentStreak}d streak
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Upcoming Tasks */}
          <section className="df-glass rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-blue-300" />
                <h2 className="text-base font-display font-semibold text-white">Upcoming Tasks</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="text-xs font-medium text-indigo-300 hover:text-indigo-200 cursor-pointer"
              >
                Open calendar
              </button>
            </div>

            {upcomingGroups.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No upcoming tasks in the next 7 days.
              </p>
            ) : (
              <div className="space-y-4">
                {upcomingGroups.slice(0, 3).map((group) => (
                  <div key={group.date} className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-300 border-b border-white/[0.06] pb-1.5">
                      <span>{formatShortDate(group.date)}</span>
                      <span className="font-mono-num text-slate-400">
                        {group.occurrences.length} {group.occurrences.length === 1 ? 'task' : 'tasks'}
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {group.occurrences.slice(0, 3).map((occ) => (
                        <div
                          key={`${occ.task.id}-${group.date}`}
                          className="flex items-center justify-between gap-3 py-1.5 px-2 rounded-lg hover:bg-white/[0.03]"
                        >
                          <div className="min-w-0">
                            <p className="text-sm text-slate-200 truncate">{occ.task.title}</p>
                            <p className="text-xs text-slate-400 truncate">
                              {occ.task.category} · {occ.task.priority} priority
                            </p>
                          </div>
                          {occ.task.time && (
                            <span className="font-mono-num text-xs text-slate-400 shrink-0">
                              {formatTime12h(occ.task.time)}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
