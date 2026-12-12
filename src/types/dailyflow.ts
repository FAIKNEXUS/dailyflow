export type NavSection =
  | 'dashboard'
  | 'tasks'
  | 'habits'
  | 'calendar'
  | 'analytics'
  | 'guide'
  | 'settings';

export type TaskPriority = 'low' | 'medium' | 'high';

export type RecurrenceType = 'once' | 'daily' | 'weekly';

export type TaskStatus = 'completed' | 'pending' | 'missed';

export const DEFAULT_CATEGORIES = [
  'Study',
  'Fitness',
  'Personal',
  'Work',
  'Development',
  'Other',
] as const;

export interface Task {
  id: string;
  title: string;
  description: string;
  time: string; // "HH:MM" 24h or ""
  category: string;
  priority: TaskPriority;
  recurrence: RecurrenceType;
  /** For 'once': exact date YYYY-MM-DD. For 'daily'/'weekly': active start date YYYY-MM-DD */
  scheduledDate: string;
  /** 0 = Sun, 1 = Mon, ... 6 = Sat */
  repeatDays: number[];
  /** Optional reminder time "HH:MM" */
  reminderTime: string;
  createdAt: string;
}

export interface TaskOccurrence {
  task: Task;
  date: string;
  status: TaskStatus;
  completedAt?: string;
}

export interface Habit {
  id: string;
  title: string;
  description: string;
  targetTime: string;
  category: string;
  createdAt: string;
}

export interface UserSettings {
  userName: string;
  nameConfigured?: boolean;
  onboardingSkipped?: boolean;
  weekStartsOn: 'monday' | 'sunday';
  enableReminders: boolean;
}

export interface DailyFlowState {
  version: 1;
  tasks: Task[];
  /** Keyed by `${taskId}::${YYYY-MM-DD}` -> ISO completion timestamp */
  taskCompletions: Record<string, string>;
  habits: Habit[];
  /** Keyed by `${habitId}::${YYYY-MM-DD}` -> ISO completion timestamp */
  habitLogs: Record<string, string>;
  customCategories: string[];
  settings: UserSettings;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning';
}
