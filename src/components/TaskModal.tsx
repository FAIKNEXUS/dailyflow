import { Plus, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { RecurrenceType, Task, TaskPriority } from '../types/dailyflow';
import { toLocalDateStr, WEEKDAY_LABELS } from '../utils/dateUtils';

export interface TaskFormPayload {
  title: string;
  description: string;
  time: string;
  category: string;
  priority: TaskPriority;
  recurrence: RecurrenceType;
  scheduledDate: string;
  repeatDays: number[];
  reminderTime: string;
}

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  defaultDate?: string;
  categories: string[];
  onAddCategory: (categoryName: string) => void;
  onSave: (payload: TaskFormPayload, editingTaskId?: string) => void;
  onClose: () => void;
}

export function TaskModal({
  isOpen,
  editingTask,
  defaultDate,
  categories,
  onAddCategory,
  onSave,
  onClose,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [time, setTime] = useState('');
  const [category, setCategory] = useState(categories[0] || 'Personal');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [recurrence, setRecurrence] = useState<RecurrenceType>('once');
  const [scheduledDate, setScheduledDate] = useState(defaultDate || toLocalDateStr());
  const [repeatDays, setRepeatDays] = useState<number[]>([1, 3, 5]);
  const [reminderTime, setReminderTime] = useState('');
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setTime(editingTask.time);
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setRecurrence(editingTask.recurrence);
      setScheduledDate(editingTask.scheduledDate);
      setRepeatDays(editingTask.repeatDays.length > 0 ? editingTask.repeatDays : [1, 3, 5]);
      setReminderTime(editingTask.reminderTime);
    } else {
      setTitle('');
      setDescription('');
      setTime('');
      setCategory(categories[0] || 'Personal');
      setPriority('medium');
      setRecurrence('once');
      setScheduledDate(defaultDate || toLocalDateStr());
      setRepeatDays([1, 3, 5]);
      setReminderTime('');
    }
    setShowNewCategory(false);
    setNewCategoryInput('');
    setError('');
  }, [isOpen, editingTask, defaultDate, categories]);

  const availableCategories = Array.from(
    new Set(editingTask?.category ? [...categories, editingTask.category] : categories)
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleWeekday = (dayIdx: number) => {
    setRepeatDays((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx].sort()
    );
  };

  const handleCreateCategory = () => {
    const trimmed = newCategoryInput.trim();
    if (!trimmed) return;
    onAddCategory(trimmed);
    setCategory(trimmed);
    setNewCategoryInput('');
    setShowNewCategory(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a task title.');
      return;
    }
    if (recurrence === 'weekly' && repeatDays.length === 0) {
      setError('Select at least one weekday for weekly repeat.');
      return;
    }

    onSave(
      {
        title: title.trim(),
        description: description.trim(),
        time,
        category,
        priority,
        recurrence,
        scheduledDate: scheduledDate || toLocalDateStr(),
        repeatDays: recurrence === 'weekly' ? repeatDays : [],
        reminderTime,
      },
      editingTask?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="df-glass w-full max-w-xl rounded-2xl p-6 my-auto">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <h2 id="task-modal-title" className="text-lg font-display font-semibold text-white">
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-xs text-rose-200">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label htmlFor="task-title" className="block text-xs font-medium text-slate-300 mb-1.5">
              Task Title
            </label>
            <input
              id="task-title"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Complete React architecture review"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition-colors"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="task-desc" className="block text-xs font-medium text-slate-300 mb-1.5">
              Description (optional)
            </label>
            <textarea
              id="task-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes, links, or session focus..."
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition-colors resize-none"
            />
          </div>

          {/* Category & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="task-category" className="text-xs font-medium text-slate-300">
                  Category
                </label>
                <button
                  type="button"
                  onClick={() => setShowNewCategory((v) => !v)}
                  className="text-xs text-indigo-300 hover:text-indigo-200 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{showNewCategory ? 'Cancel' : 'Custom'}</span>
                </button>
              </div>
              {showNewCategory ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCategoryInput}
                    onChange={(e) => setNewCategoryInput(e.target.value)}
                    placeholder="Category name"
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-indigo-400"
                  />
                  <button
                    type="button"
                    onClick={handleCreateCategory}
                    className="px-3 py-2 rounded-xl bg-indigo-500/30 border border-indigo-400/40 text-xs font-medium text-white hover:bg-indigo-500/45 cursor-pointer whitespace-nowrap"
                  >
                    Add
                  </button>
                </div>
              ) : (
                <select
                  id="task-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0c1326] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-indigo-400"
                >
                  {availableCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-300 mb-1.5">Priority</span>
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                {(['low', 'medium', 'high'] as TaskPriority[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setPriority(level)}
                    className={`py-1.5 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                      priority === level
                        ? 'bg-white/[0.14] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recurrence */}
          <div>
            <span className="block text-xs font-medium text-slate-300 mb-1.5">Repeat Schedule</span>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
              {[
                { id: 'once' as RecurrenceType, label: 'One-time' },
                { id: 'daily' as RecurrenceType, label: 'Daily Repeat' },
                { id: 'weekly' as RecurrenceType, label: 'Weekly Repeat' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRecurrence(opt.id)}
                  className={`py-2 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    recurrence === opt.id
                      ? 'bg-indigo-500/35 text-white border border-indigo-400/30'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Weekday selector when Weekly */}
          {recurrence === 'weekly' && (
            <div>
              <span className="block text-xs font-medium text-slate-300 mb-1.5">
                Repeat On Weekdays
              </span>
              <div className="grid grid-cols-7 gap-1.5">
                {WEEKDAY_LABELS.map((label, idx) => {
                  const selected = repeatDays.includes(idx);
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => toggleWeekday(idx)}
                      className={`py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'bg-indigo-500/40 text-white border border-indigo-400/40'
                          : 'bg-white/[0.03] text-slate-400 border border-white/[0.08] hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Date, Time, Reminder */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="task-date" className="block text-xs font-medium text-slate-300 mb-1.5">
                {recurrence === 'once' ? 'Scheduled Date' : 'Start Date'}
              </label>
              <input
                id="task-date"
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0c1326] border border-white/[0.1] text-sm text-white font-mono-num focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label htmlFor="task-time" className="block text-xs font-medium text-slate-300 mb-1.5">
                Task Time (optional)
              </label>
              <input
                id="task-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0c1326] border border-white/[0.1] text-sm text-white font-mono-num focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label
                htmlFor="task-reminder"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Reminder (optional)
              </label>
              <input
                id="task-reminder"
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0c1326] border border-white/[0.1] text-sm text-white font-mono-num focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-medium text-white df-accent-gradient df-accent-glow hover:opacity-95 transition-opacity cursor-pointer"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
