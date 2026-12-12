import { X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Habit } from '../types/dailyflow';

export interface HabitFormPayload {
  title: string;
  description: string;
  targetTime: string;
  category: string;
}

interface HabitModalProps {
  isOpen: boolean;
  editingHabit: Habit | null;
  categories: string[];
  onSave: (payload: HabitFormPayload, editingHabitId?: string) => void;
  onClose: () => void;
}

export function HabitModal({
  isOpen,
  editingHabit,
  categories,
  onSave,
  onClose,
}: HabitModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetTime, setTargetTime] = useState('');
  const [category, setCategory] = useState(categories[0] || 'Personal');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingHabit) {
      setTitle(editingHabit.title);
      setDescription(editingHabit.description);
      setTargetTime(editingHabit.targetTime);
      setCategory(editingHabit.category);
    } else {
      setTitle('');
      setDescription('');
      setTargetTime('');
      setCategory(categories[0] || 'Personal');
    }
    setError('');
  }, [isOpen, editingHabit, categories]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a habit name.');
      return;
    }
    onSave(
      {
        title: title.trim(),
        description: description.trim(),
        targetTime,
        category,
      },
      editingHabit?.id
    );
    onClose();
  };

  const availableCategories = Array.from(
    new Set(editingHabit?.category ? [...categories, editingHabit.category] : categories)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-modal-title"
    >
      <div className="df-glass w-full max-w-md rounded-2xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <h2 id="habit-modal-title" className="text-lg font-display font-semibold text-white">
            {editingHabit ? 'Edit Daily Habit' : 'New Daily Habit'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close habit modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          {error && (
            <div className="px-3.5 py-2 rounded-xl bg-rose-500/15 border border-rose-400/30 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="habit-title" className="block text-xs font-medium text-slate-300 mb-1.5">
              Habit Name
            </label>
            <input
              id="habit-title"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Drink 3L Water"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label htmlFor="habit-desc" className="block text-xs font-medium text-slate-300 mb-1.5">
              Target / Note (optional)
            </label>
            <input
              id="habit-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. 20 pages before sleep"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="habit-category"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Category
              </label>
              <select
                id="habit-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#0c1326] border border-white/[0.1] text-sm text-white focus:outline-none focus:border-indigo-400"
              >
                {availableCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="habit-time"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Preferred Time
              </label>
              <input
                id="habit-time"
                type="time"
                value={targetTime}
                onChange={(e) => setTargetTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#0c1326] border border-white/[0.1] text-sm text-white font-mono-num focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-medium text-white df-accent-gradient df-accent-glow hover:opacity-95 cursor-pointer"
            >
              {editingHabit ? 'Save Habit' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
