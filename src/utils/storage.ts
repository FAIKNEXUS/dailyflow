import { DailyFlowState, DEFAULT_CATEGORIES, Habit, Task } from '../types/dailyflow';
import { addDays, toLocalDateStr } from './dateUtils';
import { getRecordKey } from './taskEngine';

const STORAGE_KEY = 'dailyflow_v1_state';

export function createEmptyState(userName = 'Kaif'): DailyFlowState {
  return {
    version: 1,
    tasks: [],
    taskCompletions: {},
    habits: [],
    habitLogs: {},
    customCategories: [],
    settings: {
      userName,
      weekStartsOn: 'monday',
      enableReminders: true,
    },
  };
}

export function createInitialSeedState(todayStr: string = toLocalDateStr()): DailyFlowState {
  const startHistory = addDays(todayStr, -9);
  const nowIso = new Date().toISOString();

  const tasks: Task[] = [
    {
      id: 'task-morning-workout',
      title: 'Morning Strength & Mobility',
      description: '35-minute full-body routine followed by dynamic stretching.',
      time: '07:00',
      category: 'Fitness',
      priority: 'high',
      recurrence: 'daily',
      scheduledDate: startHistory,
      repeatDays: [],
      reminderTime: '06:50',
      createdAt: nowIso,
    },
    {
      id: 'task-deep-study',
      title: 'Focused System Design Study',
      description: 'Review distributed caching patterns and take structured notes.',
      time: '09:30',
      category: 'Study',
      priority: 'high',
      recurrence: 'daily',
      scheduledDate: startHistory,
      repeatDays: [],
      reminderTime: '09:20',
      createdAt: nowIso,
    },
    {
      id: 'task-build-sprint',
      title: 'DAILYFLOW Feature Implementation',
      description: 'Refine component states, test recurring logic, and verify edge cases.',
      time: '13:00',
      category: 'Development',
      priority: 'high',
      recurrence: 'once',
      scheduledDate: todayStr,
      repeatDays: [],
      reminderTime: '',
      createdAt: nowIso,
    },
    {
      id: 'task-weekly-review',
      title: 'Weekly Planning & Inbox Zero',
      description: 'Clear pending work items and prioritize upcoming milestones.',
      time: '16:30',
      category: 'Work',
      priority: 'medium',
      recurrence: 'weekly',
      scheduledDate: startHistory,
      repeatDays: [1, 3, 5, 6], // Mon, Wed, Fri, Sat
      reminderTime: '',
      createdAt: nowIso,
    },
    {
      id: 'task-evening-walk',
      title: 'Evening Walk & Unwind',
      description: 'Screen-free 25-minute walk outdoors to reset focus.',
      time: '18:45',
      category: 'Personal',
      priority: 'low',
      recurrence: 'daily',
      scheduledDate: startHistory,
      repeatDays: [],
      reminderTime: '',
      createdAt: nowIso,
    },
    {
      id: 'task-tomorrow-prep',
      title: 'Prepare Weekly Project Brief',
      description: 'Draft key metrics and next-week goals for Monday kickoff.',
      time: '10:00',
      category: 'Work',
      priority: 'medium',
      recurrence: 'once',
      scheduledDate: addDays(todayStr, 1),
      repeatDays: [],
      reminderTime: '09:45',
      createdAt: nowIso,
    },
    {
      id: 'task-cardio-session',
      title: 'Zone 2 Cardio Run',
      description: '40 minutes steady-pace outdoor run.',
      time: '07:30',
      category: 'Fitness',
      priority: 'medium',
      recurrence: 'weekly',
      scheduledDate: startHistory,
      repeatDays: [0, 2, 4], // Sun, Tue, Thu
      reminderTime: '',
      createdAt: nowIso,
    },
  ];

  // Realistic completion history over the past 9 days + partial progress today
  const taskCompletions: Record<string, string> = {};
  for (let offset = -9; offset <= -1; offset++) {
    const d = addDays(todayStr, offset);
    // Morning workout completed most days
    if (offset !== -4) {
      taskCompletions[getRecordKey('task-morning-workout', d)] = nowIso;
    }
    // Deep study completed 7 of 9 days
    if (offset !== -6 && offset !== -2) {
      taskCompletions[getRecordKey('task-deep-study', d)] = nowIso;
    }
    // Evening walk completed ~6 of 9 days
    if (offset % 3 !== 0) {
      taskCompletions[getRecordKey('task-evening-walk', d)] = nowIso;
    }
    // Weekly review & cardio on days they occurred
    if (offset !== -3) {
      taskCompletions[getRecordKey('task-weekly-review', d)] = nowIso;
    }
    if (offset !== -5) {
      taskCompletions[getRecordKey('task-cardio-session', d)] = nowIso;
    }
  }
  // Partial completion today so today's dashboard shows active progress immediately
  taskCompletions[getRecordKey('task-morning-workout', todayStr)] = nowIso;
  taskCompletions[getRecordKey('task-deep-study', todayStr)] = nowIso;

  const habits: Habit[] = [
    {
      id: 'habit-workout',
      title: 'Morning Workout',
      description: 'At least 30 minutes of movement or strength training.',
      targetTime: '07:00',
      category: 'Fitness',
      createdAt: nowIso,
    },
    {
      id: 'habit-water',
      title: 'Drink 3L Water',
      description: 'Stay consistently hydrated across morning and afternoon.',
      targetTime: '20:00',
      category: 'Personal',
      createdAt: nowIso,
    },
    {
      id: 'habit-reading',
      title: 'Read 20 Pages',
      description: 'Non-fiction or technical reading before sleep.',
      targetTime: '21:30',
      category: 'Study',
      createdAt: nowIso,
    },
    {
      id: 'habit-meditation',
      title: 'Mindful Breathing',
      description: '10 minutes of quiet meditation without phone.',
      targetTime: '08:00',
      category: 'Personal',
      createdAt: nowIso,
    },
  ];

  const habitLogs: Record<string, string> = {};
  for (let offset = -12; offset <= -1; offset++) {
    const d = addDays(todayStr, offset);
    if (offset >= -6) {
      habitLogs[getRecordKey('habit-workout', d)] = nowIso;
    }
    if (offset !== -5) {
      habitLogs[getRecordKey('habit-water', d)] = nowIso;
    }
    if (offset >= -4 || offset < -6) {
      habitLogs[getRecordKey('habit-reading', d)] = nowIso;
    }
    if (offset % 2 === 0 || offset >= -3) {
      habitLogs[getRecordKey('habit-meditation', d)] = nowIso;
    }
  }
  habitLogs[getRecordKey('habit-workout', todayStr)] = nowIso;
  habitLogs[getRecordKey('habit-meditation', todayStr)] = nowIso;

  return {
    version: 1,
    tasks,
    taskCompletions,
    habits,
    habitLogs,
    customCategories: [],
    settings: {
      userName: 'Kaif',
      weekStartsOn: 'monday',
      enableReminders: true,
    },
  };
}

function sanitizeState(raw: unknown, todayStr: string): DailyFlowState {
  if (!raw || typeof raw !== 'object') {
    return createInitialSeedState(todayStr);
  }
  const obj = raw as Record<string, unknown>;

  const tasks: Task[] = Array.isArray(obj.tasks)
    ? obj.tasks.filter(
        (t): t is Task =>
          Boolean(t) &&
          typeof t === 'object' &&
          typeof (t as Task).id === 'string' &&
          typeof (t as Task).title === 'string'
      )
    : [];

  const habits: Habit[] = Array.isArray(obj.habits)
    ? obj.habits.filter(
        (h): h is Habit =>
          Boolean(h) &&
          typeof h === 'object' &&
          typeof (h as Habit).id === 'string' &&
          typeof (h as Habit).title === 'string'
      )
    : [];

  const taskCompletions: Record<string, string> =
    obj.taskCompletions && typeof obj.taskCompletions === 'object'
      ? (obj.taskCompletions as Record<string, string>)
      : {};

  const habitLogs: Record<string, string> =
    obj.habitLogs && typeof obj.habitLogs === 'object'
      ? (obj.habitLogs as Record<string, string>)
      : {};

  const customCategories: string[] = Array.isArray(obj.customCategories)
    ? obj.customCategories.filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
    : [];

  const rawSettings =
    obj.settings && typeof obj.settings === 'object'
      ? (obj.settings as Record<string, unknown>)
      : {};

  return {
    version: 1,
    tasks,
    taskCompletions,
    habits,
    habitLogs,
    customCategories,
    settings: {
      userName:
        typeof rawSettings.userName === 'string' && rawSettings.userName.trim()
          ? rawSettings.userName.trim()
          : 'Kaif',
      weekStartsOn: rawSettings.weekStartsOn === 'sunday' ? 'sunday' : 'monday',
      enableReminders:
        typeof rawSettings.enableReminders === 'boolean' ? rawSettings.enableReminders : true,
    },
  };
}

export function loadDailyFlowState(todayStr: string = toLocalDateStr()): DailyFlowState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seed = createInitialSeedState(todayStr);
      saveDailyFlowState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    return sanitizeState(parsed, todayStr);
  } catch {
    const fallback = createInitialSeedState(todayStr);
    saveDailyFlowState(fallback);
    return fallback;
  }
}

export function saveDailyFlowState(state: DailyFlowState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getAllCategories(customCategories: string[]): string[] {
  const merged = new Set<string>([...DEFAULT_CATEGORIES, ...customCategories]);
  return Array.from(merged);
}
