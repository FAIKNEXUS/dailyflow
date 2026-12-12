import {
  DailyFlowState,
  DEFAULT_CATEGORIES,
  Habit,
  RecurrenceType,
  Task,
  TaskPriority,
} from '../types/dailyflow';
import { addDays, toLocalDateStr } from './dateUtils';
import { getRecordKey } from './taskEngine';

const STORAGE_KEY = 'dailyflow_v1_state';
const CORRUPTED_BACKUP_KEY = 'dailyflow_corrupted_backup';

export function createEmptyState(
  userName = '',
  nameConfigured = Boolean(userName.trim()),
  onboardingSkipped = false
): DailyFlowState {
  const trimmed = userName.trim();
  const hasName = trimmed.length > 0;
  return {
    version: 1,
    tasks: [],
    taskCompletions: {},
    habits: [],
    habitLogs: {},
    customCategories: [],
    settings: {
      userName: trimmed,
      nameConfigured: hasName ? Boolean(nameConfigured) : Boolean(nameConfigured && onboardingSkipped),
      onboardingSkipped: !hasName && Boolean(onboardingSkipped),
      weekStartsOn: 'monday',
      enableReminders: true,
    },
  };
}

export function createInitialSeedState(
  todayStr: string = toLocalDateStr(),
  userName = '',
  nameConfigured = Boolean(userName.trim()),
  onboardingSkipped = false
): DailyFlowState {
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
      repeatDays: [1, 3, 5, 6],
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
      repeatDays: [0, 2, 4],
      reminderTime: '',
      createdAt: nowIso,
    },
  ];

  const taskCompletions: Record<string, string> = {};
  for (let offset = -9; offset <= -1; offset++) {
    const d = addDays(todayStr, offset);
    if (offset !== -4) {
      taskCompletions[getRecordKey('task-morning-workout', d)] = nowIso;
    }
    if (offset !== -6 && offset !== -2) {
      taskCompletions[getRecordKey('task-deep-study', d)] = nowIso;
    }
    if (offset % 3 !== 0) {
      taskCompletions[getRecordKey('task-evening-walk', d)] = nowIso;
    }
    if (offset !== -3) {
      taskCompletions[getRecordKey('task-weekly-review', d)] = nowIso;
    }
    if (offset !== -5) {
      taskCompletions[getRecordKey('task-cardio-session', d)] = nowIso;
    }
  }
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
      userName: userName.trim(),
      nameConfigured: userName.trim()
        ? Boolean(nameConfigured)
        : Boolean(nameConfigured && onboardingSkipped),
      onboardingSkipped: !userName.trim() && Boolean(onboardingSkipped),
      weekStartsOn: 'monday',
      enableReminders: true,
    },
  };
}

function isValidDateStr(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val);
}

function normalizePriority(val: unknown): TaskPriority {
  if (val === 'low' || val === 'medium' || val === 'high') return val;
  return 'medium';
}

function normalizeRecurrence(val: unknown): RecurrenceType {
  if (val === 'once' || val === 'daily' || val === 'weekly') return val;
  return 'once';
}

function sanitizeStringRecord(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof k === 'string' && k.includes('::') && typeof v === 'string') {
      clean[k] = v;
    }
  }
  return clean;
}

export function sanitizeState(raw: unknown, todayStr: string): DailyFlowState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return createInitialSeedState(todayStr);
  }
  const obj = raw as Record<string, unknown>;
  const nowIso = new Date().toISOString();

  const seenTaskIds = new Set<string>();
  const tasks: Task[] = Array.isArray(obj.tasks)
    ? obj.tasks
        .filter(
          (t): t is Record<string, unknown> =>
            Boolean(t) &&
            typeof t === 'object' &&
            typeof (t as Record<string, unknown>).id === 'string' &&
            String((t as Record<string, unknown>).id).trim().length > 0 &&
            typeof (t as Record<string, unknown>).title === 'string' &&
            String((t as Record<string, unknown>).title).trim().length > 0
        )
        .map((t, idx) => {
          let id = String(t.id).trim();
          if (seenTaskIds.has(id)) {
            let suffix = idx + 1;
            while (seenTaskIds.has(`${id}-copy-${suffix}`)) {
              suffix += 1;
            }
            id = `${id}-copy-${suffix}`;
          }
          seenTaskIds.add(id);

          const scheduledDate = isValidDateStr(t.scheduledDate) ? t.scheduledDate : todayStr;
          const recurrence = normalizeRecurrence(t.recurrence);
          let repeatDays = Array.isArray(t.repeatDays)
            ? Array.from(
                new Set(
                  t.repeatDays.filter(
                    (d): d is number => typeof d === 'number' && Number.isInteger(d) && d >= 0 && d <= 6
                  )
                )
              ).sort()
            : [];
          if (recurrence === 'weekly' && repeatDays.length === 0) {
            const [y, m, d] = scheduledDate.split('-').map(Number);
            repeatDays = [new Date(y, (m || 1) - 1, d || 1, 12, 0, 0).getDay()];
          }

          return {
            id,
            title: String(t.title).trim(),
            description: typeof t.description === 'string' ? t.description : '',
            time: typeof t.time === 'string' ? t.time : '',
            category:
              typeof t.category === 'string' && t.category.trim() ? t.category.trim() : 'Personal',
            priority: normalizePriority(t.priority),
            recurrence,
            scheduledDate,
            repeatDays,
            reminderTime: typeof t.reminderTime === 'string' ? t.reminderTime : '',
            createdAt: typeof t.createdAt === 'string' ? t.createdAt : nowIso,
          };
        })
    : [];

  const seenHabitIds = new Set<string>();
  const habits: Habit[] = Array.isArray(obj.habits)
    ? obj.habits
        .filter(
          (h): h is Record<string, unknown> =>
            Boolean(h) &&
            typeof h === 'object' &&
            typeof (h as Record<string, unknown>).id === 'string' &&
            String((h as Record<string, unknown>).id).trim().length > 0 &&
            typeof (h as Record<string, unknown>).title === 'string' &&
            String((h as Record<string, unknown>).title).trim().length > 0
        )
        .map((h, idx) => {
          let id = String(h.id).trim();
          if (seenHabitIds.has(id)) {
            let suffix = idx + 1;
            while (seenHabitIds.has(`${id}-copy-${suffix}`)) {
              suffix += 1;
            }
            id = `${id}-copy-${suffix}`;
          }
          seenHabitIds.add(id);

          return {
            id,
            title: String(h.title).trim(),
            description: typeof h.description === 'string' ? h.description : '',
            targetTime: typeof h.targetTime === 'string' ? h.targetTime : '',
            category:
              typeof h.category === 'string' && h.category.trim() ? h.category.trim() : 'Personal',
            createdAt: typeof h.createdAt === 'string' ? h.createdAt : nowIso,
          };
        })
    : [];

  const taskCompletions = sanitizeStringRecord(obj.taskCompletions);
  const habitLogs = sanitizeStringRecord(obj.habitLogs);

  const customCategories: string[] = Array.isArray(obj.customCategories)
    ? Array.from(
        new Set(
          obj.customCategories
            .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
            .map((c) => c.trim())
        )
      )
    : [];

  const rawSettings =
    obj.settings && typeof obj.settings === 'object'
      ? (obj.settings as Record<string, unknown>)
      : {};

  const rawName = typeof rawSettings.userName === 'string' ? rawSettings.userName.trim() : '';
  const hasExplicitFlag = typeof rawSettings.nameConfigured === 'boolean';
  // Legacy builds hardcoded 'Kaif' with no nameConfigured flag: trigger one-time personalization
  // without touching existing tasks/habits, while preserving any intentionally customized names.
  const isLegacyDefault = !hasExplicitFlag && rawName === 'Kaif';
  const resolvedName = isLegacyDefault ? '' : rawName;
  const rawSkipped = Boolean(rawSettings.onboardingSkipped) && resolvedName.length === 0;
  const nameConfigured = hasExplicitFlag
    ? Boolean(rawSettings.nameConfigured) && (resolvedName.length > 0 || rawSkipped)
    : resolvedName.length > 0;

  return {
    version: 1,
    tasks,
    taskCompletions,
    habits,
    habitLogs,
    customCategories,
    settings: {
      userName: resolvedName,
      nameConfigured,
      onboardingSkipped: rawSkipped,
      weekStartsOn: rawSettings.weekStartsOn === 'sunday' ? 'sunday' : 'monday',
      enableReminders:
        typeof rawSettings.enableReminders === 'boolean' ? rawSettings.enableReminders : true,
    },
  };
}

export interface LoadStateResult {
  state: DailyFlowState;
  source: 'localStorage' | 'seed' | 'corrupted-fallback';
}

export function loadDailyFlowStateWithMeta(
  todayStr: string = toLocalDateStr()
): LoadStateResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seed = createInitialSeedState(todayStr);
      saveDailyFlowState(seed);
      return { state: seed, source: 'seed' };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Stored state is not an object');
    }
    return { state: sanitizeState(parsed, todayStr), source: 'localStorage' };
  } catch {
    try {
      const broken = window.localStorage.getItem(STORAGE_KEY);
      if (broken !== null) {
        window.localStorage.setItem(CORRUPTED_BACKUP_KEY, broken);
      }
    } catch {
      // Ignore secondary storage errors
    }
    const fallback = createEmptyState();
    return { state: fallback, source: 'corrupted-fallback' };
  }
}

export function loadDailyFlowState(todayStr: string = toLocalDateStr()): DailyFlowState {
  return loadDailyFlowStateWithMeta(todayStr).state;
}

export function saveDailyFlowState(state: DailyFlowState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export interface BackupValidationResult {
  ok: boolean;
  error?: string;
  state?: DailyFlowState;
  summary?: {
    taskCount: number;
    habitCount: number;
    completionCount: number;
    habitLogCount: number;
  };
}

export function validateAndParseBackup(
  rawJson: string,
  todayStr: string = toLocalDateStr()
): BackupValidationResult {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Backup file must contain a JSON object.' };
    }
    const obj = parsed as Record<string, unknown>;
    if (!Array.isArray(obj.tasks) || !Array.isArray(obj.habits)) {
      return {
        ok: false,
        error: 'Invalid DAILYFLOW backup: missing tasks or habits arrays.',
      };
    }

    const sanitized = sanitizeState(obj, todayStr);
    return {
      ok: true,
      state: sanitized,
      summary: {
        taskCount: sanitized.tasks.length,
        habitCount: sanitized.habits.length,
        completionCount: Object.keys(sanitized.taskCompletions).length,
        habitLogCount: Object.keys(sanitized.habitLogs).length,
      },
    };
  } catch {
    return { ok: false, error: 'Could not parse JSON file. Make sure the file is valid JSON.' };
  }
}

export function getAllCategories(customCategories: string[]): string[] {
  const merged = new Set<string>([...DEFAULT_CATEGORIES, ...customCategories]);
  return Array.from(merged);
}
