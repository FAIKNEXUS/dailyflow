import { Edit3, Plus, Repeat, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { TaskRow } from '../components/TaskRow';
import { RecurrenceType, Task, TaskOccurrence, TaskPriority } from '../types/dailyflow';
import { formatShortDate, formatTime12h, WEEKDAY_LABELS } from '../utils/dateUtils';
import { getOccurrencesForDate } from '../utils/taskEngine';

interface TasksViewProps {
  tasks: Task[];
  taskCompletions: Record<string, string>;
  todayStr: string;
  categories: string[];
  onAddCategory: (category: string) => void;
  onToggleTask: (task: Task, dateStr: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onOpenNewTask: (defaultDate?: string) => void;
  onQuickCreateTask: (payload: {
    title: string;
    category: string;
    priority: TaskPriority;
    scheduledDate: string;
  }) => void;
}

export function TasksView({
  tasks,
  taskCompletions,
  todayStr,
  categories,
  onAddCategory,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onOpenNewTask,
  onQuickCreateTask,
}: TasksViewProps) {
  const [viewMode, setViewMode] = useState<'schedule' | 'rules'>('schedule');
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed' | 'missed'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [recurrenceFilter, setRecurrenceFilter] = useState<'all' | RecurrenceType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'time' | 'priority' | 'status' | 'title'>('time');

  // Quick-add state
  const [quickTitle, setQuickTitle] = useState('');
  const [quickCategory, setQuickCategory] = useState(categories[0] || 'Personal');
  const [quickPriority, setQuickPriority] = useState<TaskPriority>('medium');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showCatInput, setShowCatInput] = useState(false);

  useEffect(() => {
    if (!categories.includes(quickCategory)) {
      setQuickCategory(categories[0] || 'Personal');
    }
    if (categoryFilter !== 'all' && !categories.includes(categoryFilter)) {
      setCategoryFilter('all');
    }
  }, [categories, quickCategory, categoryFilter]);

  const dateOccurrences: TaskOccurrence[] = useMemo(() => {
    return getOccurrencesForDate(tasks, selectedDate, todayStr, taskCompletions);
  }, [tasks, selectedDate, todayStr, taskCompletions]);

  const filteredOccurrences = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = dateOccurrences.filter((occ) => {
      if (statusFilter !== 'all' && occ.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && occ.task.category !== categoryFilter) return false;
      if (
        q &&
        !occ.task.title.toLowerCase().includes(q) &&
        !occ.task.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'time') return list;

    const priorityRank = { high: 0, medium: 1, low: 2 };
    const statusRank = { missed: 0, pending: 1, completed: 2 };

    return [...list].sort((a, b) => {
      if (sortBy === 'priority') {
        return priorityRank[a.task.priority] - priorityRank[b.task.priority];
      }
      if (sortBy === 'status') {
        return statusRank[a.status] - statusRank[b.status];
      }
      return a.task.title.localeCompare(b.task.title);
    });
  }, [dateOccurrences, statusFilter, categoryFilter, searchQuery, sortBy]);

  const filteredRules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;
      if (recurrenceFilter !== 'all' && task.recurrence !== recurrenceFilter) return false;
      if (
        q &&
        !task.title.toLowerCase().includes(q) &&
        !task.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, categoryFilter, recurrenceFilter, searchQuery]);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    onQuickCreateTask({
      title: quickTitle.trim(),
      category: quickCategory,
      priority: quickPriority,
      scheduledDate: selectedDate,
    });
    setQuickTitle('');
  };

  const handleCreateCustomCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    onAddCategory(trimmed);
    setQuickCategory(trimmed);
    setCategoryFilter(trimmed);
    setNewCategoryName('');
    setShowCatInput(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">My Tasks</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Organize daily schedules, one-time tasks, and recurring routines.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setViewMode('schedule')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'schedule'
                  ? 'bg-white/[0.14] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Daily Queue
            </button>
            <button
              type="button"
              onClick={() => setViewMode('rules')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'rules'
                  ? 'bg-white/[0.14] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Task Rules ({tasks.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenNewTask(selectedDate)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl df-accent-gradient df-accent-glow text-sm font-medium text-white hover:opacity-95 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Quick Add Panel */}
      <section className="df-glass rounded-2xl p-4 sm:p-5 space-y-3">
        <form onSubmit={handleQuickSubmit} className="flex flex-col lg:flex-row gap-3">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder={`Add a task for ${selectedDate === todayStr ? 'today' : formatShortDate(selectedDate)}...`}
            className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
          />

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <select
              aria-label="Quick task category"
              value={quickCategory}
              onChange={(e) => setQuickCategory(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-[#0c1326] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-indigo-400"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Quick task priority"
              value={quickPriority}
              onChange={(e) => setQuickPriority(e.target.value as TaskPriority)}
              className="px-3 py-2.5 rounded-xl bg-[#0c1326] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-indigo-400"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>

            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-white/[0.1] hover:bg-white/[0.16] border border-white/[0.1] text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Quick Add
            </button>
          </div>
        </form>
      </section>

      {/* Filters & Search Toolbar */}
      <section className="df-glass rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by title or notes..."
              className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.09] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {viewMode === 'schedule' ? (
              <>
                <input
                  type="date"
                  aria-label="Filter by date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value || todayStr)}
                  className="px-3 py-2 rounded-xl bg-[#0c1326] border border-white/[0.1] text-xs font-mono-num text-white focus:outline-none focus:border-indigo-400"
                />

                <select
                  aria-label="Sort tasks"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'time' | 'priority' | 'status' | 'title')}
                  className="px-3 py-2 rounded-xl bg-[#0c1326] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-indigo-400"
                >
                  <option value="time">Sort: Time</option>
                  <option value="priority">Sort: Priority</option>
                  <option value="status">Sort: Status</option>
                  <option value="title">Sort: Title</option>
                </select>

                <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                  {(['all', 'pending', 'completed', 'missed'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap ${
                        statusFilter === status
                          ? 'bg-white/[0.14] text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                {(['all', 'once', 'daily', 'weekly'] as const).map((rec) => (
                  <button
                    key={rec}
                    type="button"
                    onClick={() => setRecurrenceFilter(rec)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap ${
                      recurrenceFilter === rec
                        ? 'bg-white/[0.14] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {rec === 'once' ? 'One-time' : rec}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Category Filter Tabs + Create Custom Category */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/[0.06]">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              categoryFilter === 'all'
                ? 'bg-indigo-500/30 text-white border border-indigo-400/35'
                : 'bg-white/[0.03] text-slate-400 hover:text-slate-200 border border-white/[0.07]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-indigo-500/30 text-white border border-indigo-400/35'
                  : 'bg-white/[0.03] text-slate-400 hover:text-slate-200 border border-white/[0.07]'
              }`}
            >
              {cat}
            </button>
          ))}

          {showCatInput ? (
            <form onSubmit={handleCreateCustomCategory} className="inline-flex items-center gap-1.5">
              <input
                type="text"
                autoFocus
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="New category..."
                className="w-32 px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/[0.12] text-xs text-white focus:outline-none focus:border-indigo-400"
              />
              <button
                type="submit"
                className="px-2.5 py-1 rounded-lg bg-indigo-500/40 text-xs font-medium text-white cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowCatInput(false)}
                className="px-2 py-1 text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setShowCatInput(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-indigo-300 hover:text-indigo-200 hover:bg-white/[0.04] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Category</span>
            </button>
          )}
        </div>

        {/* Task List Display */}
        {viewMode === 'schedule' ? (
          filteredOccurrences.length === 0 ? (
            <div className="py-12 px-4 text-center rounded-xl border border-dashed border-white/[0.1] bg-white/[0.015]">
              <p className="text-sm font-medium text-slate-200">No matching tasks found</p>
              <p className="text-xs text-slate-400 mt-1">
                Try adjusting your filters or create a new task for {formatShortDate(selectedDate)}.
              </p>
              <button
                type="button"
                onClick={() => onOpenNewTask(selectedDate)}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl df-accent-gradient text-xs font-medium text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Task</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredOccurrences.map((occ) => (
                <TaskRow
                  key={`${occ.task.id}-${occ.date}`}
                  occurrence={occ}
                  onToggleComplete={onToggleTask}
                  onEditTask={onEditTask}
                  onDeleteTask={onDeleteTask}
                />
              ))}
            </div>
          )
        ) : filteredRules.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-xl border border-dashed border-white/[0.1]">
            <p className="text-sm font-medium text-slate-200">No task rules match your filters</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredRules.map((task) => {
              const recLabel =
                task.recurrence === 'daily'
                  ? 'Daily Repeat'
                  : task.recurrence === 'weekly'
                    ? `Weekly (${task.repeatDays.map((d) => WEEKDAY_LABELS[d]).join(', ')})`
                    : `One-time (${formatShortDate(task.scheduledDate)})`;
              return (
                <div
                  key={task.id}
                  className="df-glass-soft df-glass-interactive rounded-xl px-4 py-3.5 flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white">{task.title}</p>
                    {task.description && (
                      <p className="text-xs text-slate-400 mt-1">{task.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1 text-indigo-300">
                        <Repeat className="w-3 h-3" />
                        <span>{recLabel}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-300">{task.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{task.priority} priority</span>
                      {task.time && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-num">{formatTime12h(task.time)}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Edit "${task.title}"`}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task)}
                      aria-label={`Delete "${task.title}"`}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
