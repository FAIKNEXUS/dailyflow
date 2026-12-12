import { NavSection } from '../types/dailyflow';

export type GuideIconKey =
  | 'sparkles'
  | 'compass'
  | 'dashboard'
  | 'tasks'
  | 'habits'
  | 'calendar'
  | 'analytics'
  | 'bell'
  | 'settings'
  | 'database'
  | 'offline'
  | 'lightbulb';

export interface GuideSection {
  id: string;
  number: string;
  title: string;
  summary: string;
  icon: GuideIconKey;
  kind: 'feature' | 'tips';
  paragraphs: string[];
  steps?: string[];
  highlights?: { label: string; detail: string }[];
  note?: string;
  actionSection?: NavSection;
  actionLabel?: string;
}

export const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'what-is-dailyflow',
    number: '01',
    title: 'What is DAILYFLOW?',
    summary: 'Your all-in-one personal workspace for daily tasks, routines, habits, and progress.',
    icon: 'sparkles',
    kind: 'feature',
    paragraphs: [
      'DAILYFLOW is a personal daily life manager built for one person to plan daily activities, recurring routines, habits, and personal goals in one calm workspace.',
      'Instead of juggling separate to-do lists, habit trackers, and calendars, DAILYFLOW connects your daily schedule, recurring routines, habit streaks, historical records, and productivity charts in one place.',
    ],
    highlights: [
      {
        label: 'Organized Daily Flow',
        detail: 'See what needs attention today, what is coming up over the next 7 days, and which habits remain unchecked.',
      },
      {
        label: 'Honest Progress Tracking',
        detail: 'Every percentage, chart, and streak is calculated directly from the tasks and habits you log—nothing is fabricated.',
      },
    ],
  },
  {
    id: 'getting-started',
    number: '02',
    title: 'Getting Started',
    summary: 'Personalize your workspace on first launch and learn how to move around the app.',
    icon: 'compass',
    kind: 'feature',
    paragraphs: [
      'When you open DAILYFLOW for the first time, a welcome dialog invites you to enter your display name for personalized greetings. You can also choose "Skip for now" to jump straight in with a neutral greeting—and you can add or update your name anytime in Settings.',
    ],
    steps: [
      'On desktop, use the left sidebar to switch between Dashboard, My Tasks, Daily Habits, Calendar, Analytics, How to Use, and Settings.',
      'On mobile screens, use the compact bottom navigation bar to jump between sections and the top "New Task" button to add a task quickly.',
      'From anywhere on desktop (when you are not typing inside an input field), press the N key on your keyboard to open the New Task modal.',
    ],
    actionSection: 'dashboard',
    actionLabel: 'Go to Dashboard',
  },
  {
    id: 'dashboard',
    number: '03',
    title: 'Dashboard',
    summary: 'Your daily command center showing today’s greeting, completion pace, tasks, habits, and upcoming work.',
    icon: 'dashboard',
    kind: 'feature',
    paragraphs: [
      'The Dashboard brings together your entire day at a glance so you know what to focus on next without digging through menus.',
    ],
    highlights: [
      {
        label: 'Greeting & Progress Ring',
        detail: 'Displays today’s date, a time-of-day greeting (Morning, Afternoon, Evening, or Night), your completed/total task count, a circular progress ring, and a completion bar.',
      },
      {
        label: '4 Summary Cards',
        detail: 'Track Today’s Completion Rate (%), Completed Tasks, Pending Tasks, and Total Scheduled tasks for today.',
      },
      {
        label: "Today's Tasks & Quick Add",
        detail: 'Filter today’s list by All, Pending, or Completed, check tasks off inline, edit or delete them, or add a quick one-time task for today (Personal category, Medium priority).',
      },
      {
        label: 'Daily Habits & Upcoming Tasks',
        detail: 'Check off up to 5 habits directly from the Dashboard with live streak counts, and preview upcoming scheduled tasks across the next 7 days.',
      },
    ],
    actionSection: 'dashboard',
    actionLabel: 'Open Dashboard',
  },
  {
    id: 'tasks',
    number: '04',
    title: 'Tasks',
    summary: 'Create one-time or recurring tasks with categories, priorities, schedules, and filters.',
    icon: 'tasks',
    kind: 'feature',
    paragraphs: [
      'Open "My Tasks" to manage everything you need to do. You can switch between "Daily Queue" (tasks scheduled on a specific date) and "All Task Rules" (every one-time and repeating task rule you have saved).',
    ],
    steps: [
      'Use Quick Add at the top of My Tasks to create a one-time task with a title, category, and priority for the currently selected date—or click "New Task" (or press N) for full options.',
      'In the task modal, set a Title (required), optional Description, Category (built-in or custom), Priority (Low, Medium, High), Repeat Schedule (One-time, Daily Repeat, or Weekly Repeat with specific weekdays Sun–Sat), Date, optional Time, and optional Reminder time.',
      'Click the square checkbox next to a task to mark it Completed or undo completion. Use the pencil icon to edit or the trash icon to delete (deletions require confirmation and save a safety snapshot first).',
      'Use the toolbar to search by title or notes, pick a date, sort Daily Queue by Time, Priority, Status, or Title, and filter by Status (All, Pending, Completed, Missed), Category, or Recurrence.',
    ],
    note: 'What happens to incomplete tasks: Uncompleted tasks stay Pending on today and future dates. Once a date moves into the past without a completion log, that day’s occurrence automatically becomes Missed in history, Calendar, and Analytics. Recurring tasks still reset cleanly to Pending on their next scheduled day without overwriting past history.',
    actionSection: 'tasks',
    actionLabel: 'Open My Tasks',
  },
  {
    id: 'habits',
    number: '05',
    title: 'Habits',
    summary: 'Build consistency with daily habit check-ins, streaks, and a 7-day interactive history strip.',
    icon: 'habits',
    kind: 'feature',
    paragraphs: [
      'Daily Habits are dedicated to recurring daily behaviors—such as workouts, hydration, reading, or mindfulness—separate from your scheduled task queue.',
    ],
    steps: [
      'Click "New Habit" to add a Habit Name (required), optional Target / Note, Category, and optional Preferred Time.',
      'Click the main checkbox next to a habit to check it off for today, or click any of the 7 day buttons on the right to log or unlog any day from the past week.',
      'Use the edit or trash buttons to modify or remove a habit.',
    ],
    highlights: [
      {
        label: 'Streaks & 30-Day Consistency',
        detail: 'Each habit card calculates your active consecutive-day streak (including yesterday if today is not yet logged), your all-time Best streak, and your 30-day completion percentage.',
      },
    ],
    actionSection: 'habits',
    actionLabel: 'Open Daily Habits',
  },
  {
    id: 'calendar',
    number: '06',
    title: 'Calendar',
    summary: 'Navigate months, review past completion history, and inspect upcoming schedules.',
    icon: 'calendar',
    kind: 'feature',
    paragraphs: [
      'The Calendar view displays a monthly grid where every day summarizes how many scheduled tasks were completed out of the total for that day.',
    ],
    highlights: [
      {
        label: 'Month Navigation',
        detail: 'Use the < and > arrows to move between months or click "Today" to jump back to the current date. The grid aligns to Monday or Sunday based on your Settings.',
      },
      {
        label: 'Color Indicators',
        detail: 'Each day cell shows a segmented progress bar: Emerald green for completed tasks, Indigo for pending/scheduled tasks, and Rose red for missed past tasks.',
      },
      {
        label: 'Selected Date Inspector',
        detail: 'Click any date to see Completed count, Pending or Missed count, daily completion rate, the full task list for that day, and an "Add Task on Selected Date" shortcut.',
      },
    ],
    actionSection: 'calendar',
    actionLabel: 'Open Calendar',
  },
  {
    id: 'analytics',
    number: '07',
    title: 'Analytics',
    summary: 'Understand your 7-day outcomes, 30-day trends, category performance, and habit consistency.',
    icon: 'analytics',
    kind: 'feature',
    paragraphs: [
      'The Analytics page turns your logged completions into clear visual trends using only your actual recorded data.',
    ],
    highlights: [
      {
        label: 'Top KPI Cards',
        detail: "Shows Today's Completion %, Weekly Productivity (7d), Monthly Productivity (30d), and overall 30-day Habit Consistency %.",
      },
      {
        label: 'Weekly Completed vs. Missed Chart',
        detail: 'Displays stacked bars for the last 7 days (Indigo = Completed, Rose = Missed, Slate = Pending). Hover over a day bar on desktop to inspect exact done/missed counts.',
      },
      {
        label: '30-Day Productivity Trend',
        detail: 'Plots your daily task completion percentage over the last 30 days alongside the 30-day average.',
      },
      {
        label: 'Category & Habit Breakdowns',
        detail: 'Compares 30-day completion rates across your task categories and shows individual habit streak and consistency bars.',
      },
    ],
    actionSection: 'analytics',
    actionLabel: 'Open Analytics',
  },
  {
    id: 'reminders',
    number: '08',
    title: 'Reminders and Notifications',
    summary: 'Optional time-based alerts for pending tasks, plus important browser limitations.',
    icon: 'bell',
    kind: 'feature',
    paragraphs: [
      'You can assign an optional Reminder time (HH:MM) to any task and toggle Task Reminders on or off in Settings.',
      'When Task Reminders are enabled, DAILYFLOW checks your pending tasks for today every 30 seconds. At the matching minute, it displays an in-app toast alert and—if you have granted browser notification permission—fires a system/browser notification.',
    ],
    note: 'Limitations to know: DAILYFLOW runs locally in your browser without a remote push-notification server. Reminders only trigger while the app is open in a browser tab or installed window at the scheduled minute. If you block browser notifications, in-app toast alerts still appear whenever the app is open.',
    actionSection: 'settings',
    actionLabel: 'Reminder Settings',
  },
  {
    id: 'settings',
    number: '09',
    title: 'Settings and Personalization',
    summary: 'Update your display name, week-start day, reminders, categories, and view app status.',
    icon: 'settings',
    kind: 'feature',
    paragraphs: [
      'Visit Settings anytime to tailor DAILYFLOW to your preferences—whether you entered a name during setup or clicked "Skip for now".',
    ],
    highlights: [
      {
        label: 'Display Name',
        detail: 'Add, edit, or save your name (empty or whitespace-only names are rejected). Saving a name here immediately updates your Dashboard greeting and sidebar.',
      },
      {
        label: 'Week Starts On & Reminders',
        detail: 'Choose Monday or Sunday for Calendar columns, and toggle Task Reminders on or off.',
      },
      {
        label: 'Task Categories',
        detail: 'Built-in categories (Study, Fitness, Personal, Work, Development, Other) are always available; add or delete custom categories below.',
      },
      {
        label: 'Installation & About',
        detail: 'Check Connection, Offline Cache (Service Worker), Launch Mode, install the app when supported, and view app attribution.',
      },
    ],
    actionSection: 'settings',
    actionLabel: 'Open Settings',
  },
  {
    id: 'data-management',
    number: '10',
    title: 'Data Management',
    summary: 'How local storage, automatic IndexedDB backups, JSON export/import, and resets work.',
    icon: 'database',
    kind: 'feature',
    paragraphs: [
      'Every task, completion log, habit, category, and setting is saved immediately in browser localStorage and automatically mirrored to IndexedDB on the same device. Before deletions, backup imports, or workspace resets, DAILYFLOW also saves an automatic recovery snapshot in IndexedDB.',
    ],
    steps: [
      'Export JSON Backup: Downloads a complete .json file of your workspace (works offline).',
      'Import Backup: Validates the JSON file, previews the counts of tasks/habits/logs in a confirmation dialog, deduplicates any conflicting IDs, and restores the workspace.',
      'Restore Starter Data or Clear All Data: Resets to sample data or clears tasks and habits after confirmation, while preserving your configured name or skipped onboarding preference.',
    ],
    note: 'No cloud sync yet: Your data lives strictly on your current browser/device. Cross-device cloud synchronization and accounts are not available in this version—export and import a JSON backup whenever you want to move data to another device or browser.',
    actionSection: 'settings',
    actionLabel: 'Backup & Data Tools',
  },
  {
    id: 'offline-pwa',
    number: '11',
    title: 'Offline and Installable App',
    summary: 'Install DAILYFLOW to your home screen or desktop and keep working without internet.',
    icon: 'offline',
    kind: 'feature',
    paragraphs: [
      'DAILYFLOW is a Progressive Web App (PWA). Once you visit it online at least once, its service worker caches the app shell, icons, styles, and scripts so you can reopen and use every feature offline.',
    ],
    steps: [
      'On Chrome, Edge, or Android: Click the "Install App" button in the sidebar, mobile header, or Settings (when your browser offers installation) to install DAILYFLOW as a standalone window or home-screen app.',
      'On iPhone or iPad (Safari): Tap "Install on iOS" (or Safari’s Share button), choose "Add to Home Screen", and tap "Add".',
      'Offline mode: When disconnected, an Offline indicator appears in the header/sidebar and Settings displays "Offline Mode". All edits still save locally in real time.',
    ],
    note: 'Requires one initial online visit so your browser can download and cache the app shell. Because data is stored locally rather than on a remote server, changes made offline do not need to wait for cloud re-syncing when you reconnect.',
    actionSection: 'settings',
    actionLabel: 'Check Offline Status',
  },
  {
    id: 'productivity-tips',
    number: '12',
    title: 'Tips for Better Productivity',
    summary: 'Practical workflow suggestions (separate from built-in app features) to get more out of DAILYFLOW.',
    icon: 'lightbulb',
    kind: 'tips',
    paragraphs: [
      'These suggestions are optional workflow habits—not automated app features—to help you combine DAILYFLOW tools smoothly:',
    ],
    highlights: [
      {
        label: 'Separate Tasks from Habits',
        detail: 'Use Daily Habits for consistency-driven routines you want to measure by streaks, and use My Tasks for time-specific or deliverable work.',
      },
      {
        label: 'Reserve High Priority Carefully',
        detail: 'Tag only your top 1–3 critical tasks as High priority so sorting your Daily Queue by Priority highlights what truly matters first.',
      },
      {
        label: 'Do a 2-Minute Evening Review',
        detail: 'Open Calendar at the end of the day to wrap up lingering Pending tasks before midnight turns them into Missed records.',
      },
      {
        label: 'Keep Weekly JSON Backups',
        detail: 'If you frequently clear browser site data or use multiple devices, export a quick JSON backup from Settings once a week.',
      },
    ],
  },
];
