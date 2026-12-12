import {
  DailyFlowState,
  Habit,
  Task,
  TaskOccurrence,
  TaskPriority,
  TaskStatus,
} from '../types/dailyflow';
import { addDays, getLastNDays, parseLocalDate } from './dateUtils';

export function getRecordKey(entityId: string, dateStr: string): string {
  return `${entityId}::${dateStr}`;
}

export function doesTaskOccurOnDate(task: Task, dateStr: string): boolean {
  if (task.recurrence === 'once') {
    return task.scheduledDate === dateStr;
  }
  if (dateStr < task.scheduledDate) {
    return false;
  }
  if (task.recurrence === 'daily') {
    return true;
  }
  if (task.recurrence === 'weekly') {
    const weekday = parseLocalDate(dateStr).getDay();
    return task.repeatDays.includes(weekday);
  }
  return false;
}

export function getTaskStatusForDate(
  taskId: string,
  dateStr: string,
  todayStr: string,
  taskCompletions: Record<string, string>
): TaskStatus {
  const key = getRecordKey(taskId, dateStr);
  if (taskCompletions[key]) {
    return 'completed';
  }
  if (dateStr < todayStr) {
    return 'missed';
  }
  return 'pending';
}

const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function getOccurrencesForDate(
  tasks: Task[],
  dateStr: string,
  todayStr: string,
  taskCompletions: Record<string, string>
): TaskOccurrence[] {
  const list: TaskOccurrence[] = [];

  for (const task of tasks) {
    if (!doesTaskOccurOnDate(task, dateStr)) continue;
    const key = getRecordKey(task.id, dateStr);
    const completedAt = taskCompletions[key];
    const status = getTaskStatusForDate(task.id, dateStr, todayStr, taskCompletions);
    list.push({
      task,
      date: dateStr,
      status,
      completedAt,
    });
  }

  return list.sort((a, b) => {
    // Pending/missed first on active lists, completed below, or chronological if same
    const timeA = a.task.time || '99:99';
    const timeB = b.task.time || '99:99';
    if (timeA !== timeB) return timeA.localeCompare(timeB);
    const pDiff = PRIORITY_RANK[a.task.priority] - PRIORITY_RANK[b.task.priority];
    if (pDiff !== 0) return pDiff;
    return a.task.createdAt.localeCompare(b.task.createdAt);
  });
}

export function getUpcomingOccurrences(
  tasks: Task[],
  todayStr: string,
  taskCompletions: Record<string, string>,
  daysAhead = 7
): { date: string; occurrences: TaskOccurrence[] }[] {
  const groups: { date: string; occurrences: TaskOccurrence[] }[] = [];

  for (let i = 1; i <= daysAhead; i++) {
    const date = addDays(todayStr, i);
    const occurrences = getOccurrencesForDate(tasks, date, todayStr, taskCompletions);
    if (occurrences.length > 0) {
      groups.push({ date, occurrences });
    }
  }

  return groups;
}

export interface HabitStreakStats {
  currentStreak: number;
  bestStreak: number;
  completedLast30: number;
  rateLast30: number;
}

export function getHabitStats(
  habit: Habit,
  habitLogs: Record<string, string>,
  todayStr: string
): HabitStreakStats {
  const prefix = `${habit.id}::`;
  const loggedDates: string[] = [];

  for (const key of Object.keys(habitLogs)) {
    if (key.startsWith(prefix) && habitLogs[key]) {
      const datePart = key.slice(prefix.length);
      if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
        loggedDates.push(datePart);
      }
    }
  }

  loggedDates.sort();

  // Current streak: consecutive days ending today (or yesterday if today is not yet logged)
  let currentStreak = 0;
  const todayLogged = Boolean(habitLogs[getRecordKey(habit.id, todayStr)]);
  let cursor = todayLogged ? todayStr : addDays(todayStr, -1);

  while (habitLogs[getRecordKey(habit.id, cursor)]) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  // All-time best streak across all logged dates for this habit
  let bestStreak = 0;
  let running = 0;
  let prevDate: string | null = null;

  for (const dateStr of loggedDates) {
    if (prevDate && addDays(prevDate, 1) === dateStr) {
      running += 1;
    } else if (prevDate === dateStr) {
      continue;
    } else {
      running = 1;
    }
    if (running > bestStreak) bestStreak = running;
    prevDate = dateStr;
  }
  if (currentStreak > bestStreak) bestStreak = currentStreak;

  const last30 = getLastNDays(todayStr, 30);
  let completedLast30 = 0;
  for (const day of last30) {
    if (habitLogs[getRecordKey(habit.id, day)]) {
      completedLast30 += 1;
    }
  }

  return {
    currentStreak,
    bestStreak,
    completedLast30,
    rateLast30: Math.round((completedLast30 / 30) * 100),
  };
}

export interface DaySummaryMetric {
  date: string;
  shortLabel: string;
  total: number;
  completed: number;
  pending: number;
  missed: number;
  rate: number;
}

export interface CategoryMetric {
  category: string;
  total: number;
  completed: number;
  missed: number;
  pending: number;
  rate: number;
}

export interface AnalyticsSnapshot {
  todaySummary: DaySummaryMetric;
  weeklyTrend: DaySummaryMetric[];
  monthlyTrend: DaySummaryMetric[];
  weeklyTotals: { total: number; completed: number; missed: number; pending: number; rate: number };
  monthlyTotals: { total: number; completed: number; missed: number; pending: number; rate: number };
  categoryBreakdown: CategoryMetric[];
  habitConsistency: {
    habit: Habit;
    stats: HabitStreakStats;
  }[];
  overallHabitRate30: number;
}

export function summarizeDate(
  tasks: Task[],
  dateStr: string,
  todayStr: string,
  taskCompletions: Record<string, string>
): DaySummaryMetric {
  const occurrences = getOccurrencesForDate(tasks, dateStr, todayStr, taskCompletions);
  let completed = 0;
  let pending = 0;
  let missed = 0;

  for (const occ of occurrences) {
    if (occ.status === 'completed') completed += 1;
    else if (occ.status === 'missed') missed += 1;
    else pending += 1;
  }

  const total = occurrences.length;
  const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const dt = parseLocalDate(dateStr);
  const shortLabel = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return {
    date: dateStr,
    shortLabel,
    total,
    completed,
    pending,
    missed,
    rate,
  };
}

export function computeAnalytics(state: DailyFlowState, todayStr: string): AnalyticsSnapshot {
  const todaySummary = summarizeDate(state.tasks, todayStr, todayStr, state.taskCompletions);

  const last7Dates = getLastNDays(todayStr, 7);
  const weeklyTrend = last7Dates.map((d) =>
    summarizeDate(state.tasks, d, todayStr, state.taskCompletions)
  );

  const last30Dates = getLastNDays(todayStr, 30);
  const monthlyTrend = last30Dates.map((d) =>
    summarizeDate(state.tasks, d, todayStr, state.taskCompletions)
  );

  const aggregate = (days: DaySummaryMetric[]) => {
    const totals = days.reduce(
      (acc, d) => {
        acc.total += d.total;
        acc.completed += d.completed;
        acc.missed += d.missed;
        acc.pending += d.pending;
        return acc;
      },
      { total: 0, completed: 0, missed: 0, pending: 0 }
    );
    return {
      ...totals,
      rate: totals.total > 0 ? Math.round((totals.completed / totals.total) * 100) : 0,
    };
  };

  const weeklyTotals = aggregate(weeklyTrend);
  const monthlyTotals = aggregate(monthlyTrend);

  // Category breakdown across last 30 days
  const catMap = new Map<string, { total: number; completed: number; missed: number; pending: number }>();
  for (const d of last30Dates) {
    const occs = getOccurrencesForDate(state.tasks, d, todayStr, state.taskCompletions);
    for (const occ of occs) {
      const cat = occ.task.category || 'Other';
      const entry = catMap.get(cat) ?? { total: 0, completed: 0, missed: 0, pending: 0 };
      entry.total += 1;
      if (occ.status === 'completed') entry.completed += 1;
      else if (occ.status === 'missed') entry.missed += 1;
      else entry.pending += 1;
      catMap.set(cat, entry);
    }
  }

  const categoryBreakdown: CategoryMetric[] = Array.from(catMap.entries())
    .map(([category, v]) => ({
      category,
      ...v,
      rate: v.total > 0 ? Math.round((v.completed / v.total) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  const habitConsistency = state.habits.map((habit) => ({
    habit,
    stats: getHabitStats(habit, state.habitLogs, todayStr),
  }));

  const overallHabitRate30 =
    habitConsistency.length > 0
      ? Math.round(
          habitConsistency.reduce((sum, item) => sum + item.stats.rateLast30, 0) /
            habitConsistency.length
        )
      : 0;

  return {
    todaySummary,
    weeklyTrend,
    monthlyTrend,
    weeklyTotals,
    monthlyTotals,
    categoryBreakdown,
    habitConsistency,
    overallHabitRate30,
  };
}
