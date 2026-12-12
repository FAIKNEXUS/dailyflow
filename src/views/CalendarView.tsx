import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { TaskRow } from '../components/TaskRow';
import { Task } from '../types/dailyflow';
import {
  formatLongDate,
  getMonthGrid,
  parseLocalDate,
} from '../utils/dateUtils';
import { getOccurrencesForDate, summarizeDate } from '../utils/taskEngine';

interface CalendarViewProps {
  tasks: Task[];
  taskCompletions: Record<string, string>;
  todayStr: string;
  weekStartsOn: 'monday' | 'sunday';
  onToggleTask: (task: Task, dateStr: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onOpenNewTaskForDate: (dateStr: string) => void;
}

export function CalendarView({
  tasks,
  taskCompletions,
  todayStr,
  weekStartsOn,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onOpenNewTaskForDate,
}: CalendarViewProps) {
  const initialDate = parseLocalDate(todayStr);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const monthCells = useMemo(
    () => getMonthGrid(viewYear, viewMonth, weekStartsOn),
    [viewYear, viewMonth, weekStartsOn]
  );

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const dayHeaders =
    weekStartsOn === 'monday'
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const selectedOccurrences = useMemo(
    () => getOccurrencesForDate(tasks, selectedDate, todayStr, taskCompletions),
    [tasks, selectedDate, todayStr, taskCompletions]
  );

  const selectedSummary = useMemo(
    () => summarizeDate(tasks, selectedDate, todayStr, taskCompletions),
    [tasks, selectedDate, todayStr, taskCompletions]
  );

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const jumpToToday = () => {
    const dt = parseLocalDate(todayStr);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
    setSelectedDate(todayStr);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Calendar &amp; History</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Inspect past daily performance, missed tasks, and upcoming schedules.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenNewTaskForDate(selectedDate)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl df-accent-gradient df-accent-glow text-sm font-medium text-white hover:opacity-95 cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Task on Selected Date</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Monthly Calendar Grid */}
        <section className="xl:col-span-7 df-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-display font-semibold text-white">{monthTitle}</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={jumpToToday}
                className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-medium text-slate-200 cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Previous month"
                className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-slate-300 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Next month"
                className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-slate-300 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Header */}
          <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-medium text-slate-400">
            {dayHeaders.map((day) => (
              <div key={day} className="py-1.5">
                {day}
              </div>
            ))}
          </div>

          {/* 42 Day Cells */}
          <div className="grid grid-cols-7 gap-1.5">
            {monthCells.map((cell) => {
              const summary = summarizeDate(tasks, cell.dateStr, todayStr, taskCompletions);
              const isSelected = cell.dateStr === selectedDate;
              const isToday = cell.dateStr === todayStr;
              const dayNum = Number(cell.dateStr.split('-')[2]);

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(cell.dateStr)}
                  className={`min-h-[68px] sm:min-h-[76px] rounded-xl p-2 flex flex-col justify-between text-left transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-indigo-500/25 border-indigo-400/60 shadow-sm'
                      : isToday
                        ? 'bg-white/[0.07] border-white/25'
                        : cell.inCurrentMonth
                          ? 'bg-white/[0.025] border-white/[0.06] hover:bg-white/[0.05]'
                          : 'bg-transparent border-transparent opacity-40 hover:opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`font-mono-num text-xs font-medium ${
                        isToday ? 'text-indigo-300 font-semibold' : 'text-slate-200'
                      }`}
                    >
                      {dayNum}
                    </span>
                    {summary.total > 0 && (
                      <span className="font-mono-num text-[10px] text-slate-400">
                        {summary.completed}/{summary.total}
                      </span>
                    )}
                  </div>

                  {summary.total > 0 && (
                    <div className="space-y-1 w-full">
                      <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden flex">
                        {summary.completed > 0 && (
                          <div
                            className="h-full bg-emerald-400"
                            style={{ width: `${(summary.completed / summary.total) * 100}%` }}
                          />
                        )}
                        {summary.missed > 0 && (
                          <div
                            className="h-full bg-rose-400"
                            style={{ width: `${(summary.missed / summary.total) * 100}%` }}
                          />
                        )}
                        {summary.pending > 0 && (
                          <div
                            className="h-full bg-indigo-400"
                            style={{ width: `${(summary.pending / summary.total) * 100}%` }}
                          />
                        )}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/[0.06] text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-1.5 rounded-full bg-emerald-400" />
              All completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-1.5 rounded-full bg-indigo-400" />
              In progress / scheduled
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-1.5 rounded-full bg-rose-400" />
              Contains missed tasks
            </span>
          </div>
        </section>

        {/* Selected Date Inspector */}
        <section className="xl:col-span-5 df-glass rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="border-b border-white/[0.07] pb-4">
            <p className="text-xs font-medium text-indigo-300">
              {selectedDate === todayStr
                ? 'Today'
                : selectedDate < todayStr
                  ? 'Historical Record'
                  : 'Upcoming Schedule'}
            </p>
            <h2 className="text-lg font-display font-semibold text-white mt-0.5">
              {formatLongDate(selectedDate)}
            </h2>

            <div className="grid grid-cols-3 gap-2.5 mt-4">
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3">
                <p className="text-[11px] text-slate-400">Completed</p>
                <p className="font-mono-num text-lg font-semibold text-emerald-300 mt-0.5">
                  {selectedSummary.completed}
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3">
                <p className="text-[11px] text-slate-400">
                  {selectedDate < todayStr ? 'Missed' : 'Pending'}
                </p>
                <p
                  className={`font-mono-num text-lg font-semibold mt-0.5 ${
                    selectedDate < todayStr ? 'text-rose-300' : 'text-amber-200'
                  }`}
                >
                  {selectedDate < todayStr ? selectedSummary.missed : selectedSummary.pending}
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3">
                <p className="text-[11px] text-slate-400">Rate</p>
                <p className="font-mono-num text-lg font-semibold text-white mt-0.5">
                  {selectedSummary.rate}%
                </p>
              </div>
            </div>
          </div>

          {selectedOccurrences.length === 0 ? (
            <div className="py-10 text-center rounded-xl border border-dashed border-white/[0.1]">
              <p className="text-sm font-medium text-slate-200">No tasks on this date</p>
              <p className="text-xs text-slate-400 mt-1">
                Schedule a task for {selectedDate} if needed.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {selectedOccurrences.map((occ) => (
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
        </section>
      </div>
    </div>
  );
}
