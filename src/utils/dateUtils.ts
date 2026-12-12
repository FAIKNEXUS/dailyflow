export function toLocalDateStr(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDays(dateStr: string, delta: number): string {
  const dt = parseLocalDate(dateStr);
  dt.setDate(dt.getDate() + delta);
  return toLocalDateStr(dt);
}

export function getTimeGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  if (hour >= 17 && hour < 21) return 'Good Evening';
  return 'Good Night';
}

export function formatLongDate(dateStr: string): string {
  const dt = parseLocalDate(dateStr);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr: string): string {
  const dt = parseLocalDate(dateStr);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime12h(timeStr: string): string {
  if (!timeStr || !timeStr.includes(':')) return '';
  const [hRaw, mRaw] = timeStr.split(':').map(Number);
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return timeStr;
  const period = hRaw >= 12 ? 'PM' : 'AM';
  const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${h12}:${String(mRaw).padStart(2, '0')} ${period}`;
}

export function getLastNDays(endDateStr: string, count: number): string[] {
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    result.push(addDays(endDateStr, -i));
  }
  return result;
}

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function getMonthGrid(
  year: number,
  monthZeroBased: number,
  weekStartsOn: 'monday' | 'sunday'
): { dateStr: string; inCurrentMonth: boolean }[] {
  const firstDay = new Date(year, monthZeroBased, 1, 12, 0, 0);
  const startDayOfWeek = firstDay.getDay(); // 0..6
  const offset =
    weekStartsOn === 'monday' ? (startDayOfWeek === 0 ? 6 : startDayOfWeek - 1) : startDayOfWeek;

  const gridStart = new Date(year, monthZeroBased, 1 - offset, 12, 0, 0);
  const cells: { dateStr: string; inCurrentMonth: boolean }[] = [];

  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i,
      12,
      0,
      0
    );
    cells.push({
      dateStr: toLocalDateStr(cellDate),
      inCurrentMonth: cellDate.getMonth() === monthZeroBased,
    });
  }

  return cells;
}
