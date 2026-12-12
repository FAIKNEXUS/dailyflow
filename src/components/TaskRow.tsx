import { AlertCircle, Bell, Check, Clock, Edit3, Repeat, Trash2 } from 'lucide-react';
import { Task, TaskOccurrence } from '../types/dailyflow';
import { formatTime12h, WEEKDAY_LABELS } from '../utils/dateUtils';

interface TaskRowProps {
  occurrence: TaskOccurrence;
  onToggleComplete: (task: Task, dateStr: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
}

export function TaskRow({
  occurrence,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
}: TaskRowProps) {
  const { task, date, status } = occurrence;
  const isCompleted = status === 'completed';
  const isMissed = status === 'missed';

  const recurrenceLabel =
    task.recurrence === 'daily'
      ? 'Daily'
      : task.recurrence === 'weekly'
        ? `Weekly (${task.repeatDays.map((d) => WEEKDAY_LABELS[d]).join(', ')})`
        : 'One-time';

  const priorityLabel =
    task.priority === 'high'
      ? 'High priority'
      : task.priority === 'medium'
        ? 'Medium priority'
        : 'Low priority';

  const priorityTextColor =
    task.priority === 'high'
      ? 'text-rose-300'
      : task.priority === 'medium'
        ? 'text-amber-300'
        : 'text-sky-300';

  return (
    <div className="df-glass-soft df-glass-interactive rounded-xl px-4 py-3.5 flex items-start gap-3.5 group">
      {/* Completion Toggle Button */}
      <button
        type="button"
        onClick={() => onToggleComplete(task, date)}
        aria-label={isCompleted ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
        className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
          isCompleted
            ? 'df-accent-gradient text-white shadow-sm'
            : isMissed
              ? 'border border-rose-400/50 bg-rose-500/10 hover:bg-rose-500/20'
              : 'border border-white/25 bg-white/[0.03] hover:border-indigo-400'
        }`}
      >
        {isCompleted && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
      </button>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <p
            className={`text-sm font-medium leading-snug ${
              isCompleted ? 'line-through text-slate-400' : 'text-slate-100'
            }`}
          >
            {task.title}
          </p>

          {/* Explicit text + icon status indicator (never hue-only) */}
          <span
            className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 whitespace-nowrap ${
              isCompleted
                ? 'text-emerald-300'
                : isMissed
                  ? 'text-rose-300'
                  : 'text-indigo-300'
            }`}
          >
            {isCompleted ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Completed</span>
              </>
            ) : isMissed ? (
              <>
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Missed</span>
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5" />
                <span>Pending</span>
              </>
            )}
          </span>
        </div>

        {task.description && (
          <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}

        {/* Unboxed Zero-Pill Metadata Line */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-xs text-slate-400">
          {task.time && (
            <>
              <span className="font-mono-num text-slate-300">{formatTime12h(task.time)}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span className="text-slate-300">{task.category}</span>
          <span aria-hidden="true">·</span>
          <span className={priorityTextColor}>{priorityLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <Repeat className="w-3 h-3 text-slate-500" />
            <span>{recurrenceLabel}</span>
          </span>
          {task.reminderTime && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-slate-300">
                <Bell className="w-3 h-3 text-indigo-300" />
                <span className="font-mono-num">{formatTime12h(task.reminderTime)}</span>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Edit & Delete Actions */}
      <div className="flex items-center gap-1 shrink-0 opacity-80 sm:opacity-60 sm:group-hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={() => onEditTask(task)}
          aria-label={`Edit "${task.title}"`}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          <Edit3 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDeleteTask(task)}
          aria-label={`Delete "${task.title}"`}
          className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
