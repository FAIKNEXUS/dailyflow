import { Plus, WifiOff } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { FaiknexusBranding } from './components/FaiknexusBranding';
import { HabitFormPayload, HabitModal } from './components/HabitModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SidebarNav } from './components/SidebarNav';
import { TaskModal, TaskFormPayload } from './components/TaskModal';
import { ToastContainer } from './components/ToastContainer';
import { WelcomeModal } from './components/WelcomeModal';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  DailyFlowState,
  Habit,
  NavSection,
  Task,
  TaskPriority,
  ToastMessage,
  UserSettings,
} from './types/dailyflow';
import { toLocalDateStr } from './utils/dateUtils';
import { idbCreateSnapshot, idbLoadState, idbSaveState } from './utils/idbBackup';
import {
  createEmptyState,
  createInitialSeedState,
  getAllCategories,
  loadDailyFlowStateWithMeta,
  sanitizeState,
  saveDailyFlowState,
  validateAndParseBackup,
} from './utils/storage';
import {
  getOccurrencesForDate,
  getRecordKey,
  getUpcomingOccurrences,
} from './utils/taskEngine';
import { AnalyticsView } from './views/AnalyticsView';
import { CalendarView } from './views/CalendarView';
import { DashboardView } from './views/DashboardView';
import { GuideView } from './views/GuideView';
import { HabitsView } from './views/HabitsView';
import { SettingsView } from './views/SettingsView';
import { TasksView } from './views/TasksView';

type PendingConfirm =
  | { kind: 'delete-task'; task: Task }
  | { kind: 'delete-habit'; habit: Habit }
  | { kind: 'reset-demo' }
  | { kind: 'clear-all' }
  | {
      kind: 'import-backup';
      importedState: DailyFlowState;
      summary: {
        taskCount: number;
        habitCount: number;
        completionCount: number;
        habitLogCount: number;
      };
    };

const VALID_SECTIONS: NavSection[] = [
  'dashboard',
  'tasks',
  'habits',
  'calendar',
  'analytics',
  'guide',
  'settings',
];

function getSectionFromHash(): NavSection {
  if (typeof window === 'undefined') return 'dashboard';
  const cleaned = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (!cleaned) return 'dashboard';
  return VALID_SECTIONS.includes(cleaned as NavSection) ? (cleaned as NavSection) : 'dashboard';
}

export default function App() {
  const [todayStr, setTodayStr] = useState<string>(() => toLocalDateStr());
  const initialLoadRef = useRef<ReturnType<typeof loadDailyFlowStateWithMeta> | null>(null);
  if (!initialLoadRef.current) {
    initialLoadRef.current = loadDailyFlowStateWithMeta(toLocalDateStr());
  }

  const [state, setState] = useState<DailyFlowState>(() => initialLoadRef.current!.state);
  const [activeSection, setActiveSection] = useState<NavSection>(() => getSectionFromHash());
  const isOnline = useOnlineStatus();
  const [swStatus, setSwStatus] = useState<'active' | 'unsupported' | 'checking'>(() =>
    typeof navigator !== 'undefined' && 'serviceWorker' in navigator ? 'checking' : 'unsupported'
  );

  // Modals & Confirmation state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskDefaultDate, setTaskDefaultDate] = useState<string | undefined>(undefined);

  const [habitModalOpen, setHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const firedRemindersRef = useRef<Set<string>>(new Set());
  const stateRef = useRef<DailyFlowState>(state);
  stateRef.current = state;

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Hash-based navigation for browser Back/Forward & refresh safety on GitHub Pages
  const navigateToSection = useCallback((section: NavSection) => {
    setActiveSection(section);
    const targetHash = section === 'dashboard' ? '#/' : `#/${section}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveSection(getSectionFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Recover from IndexedDB if localStorage was missing or corrupted
  useEffect(() => {
    const meta = initialLoadRef.current;
    if (!meta) return;

    if (meta.source === 'corrupted-fallback') {
      void idbLoadState().then((idbState) => {
        if (idbState) {
          const recovered = sanitizeState(idbState, todayStr);
          setState(recovered);
          saveDailyFlowState(recovered);
          pushToast(
            'Data recovered',
            'Restored your latest workspace from backup storage.',
            'info'
          );
        } else {
          pushToast(
            'Storage format error',
            'Corrupted data was backed up locally before loading a safe workspace.',
            'warning'
          );
        }
      });
    } else if (meta.source === 'seed') {
      void idbLoadState().then((idbState) => {
        if (idbState && (idbState.tasks.length > 0 || idbState.habits.length > 0)) {
          const recovered = sanitizeState(idbState, todayStr);
          setState(recovered);
          saveDailyFlowState(recovered);
        }
      });
    }
  }, [todayStr, pushToast]);

  // Dual-layer persistence: save synchronously to localStorage + mirror to IndexedDB
  useEffect(() => {
    const saved = saveDailyFlowState(state);
    if (!saved) {
      pushToast('Storage warning', 'Could not write to browser localStorage.', 'warning');
    }
    void idbSaveState(state);
  }, [state, pushToast]);

  // Flush persistence on tab hide / PWA suspend
  useEffect(() => {
    const flushState = () => {
      saveDailyFlowState(stateRef.current);
      void idbSaveState(stateRef.current);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushState();
    };
    window.addEventListener('pagehide', flushState);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flushState);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Monitor Service Worker readiness & PWA lifecycle events
  useEffect(() => {
    if (!('serviceWorker' in navigator)) {
      setSwStatus('unsupported');
      return;
    }

    let cancelled = false;
    navigator.serviceWorker.ready
      .then(() => {
        if (!cancelled) setSwStatus('active');
      })
      .catch(() => {
        if (!cancelled) setSwStatus('unsupported');
      });

    const onOfflineReady = () => {
      setSwStatus('active');
      pushToast('Ready for offline use', 'DAILYFLOW assets are cached locally.', 'info');
    };
    const onUpdateAvailable = () => {
      pushToast('App updated', 'Latest version is ready. Your local data is preserved.', 'info');
    };

    const onControllerChange = () => {
      saveDailyFlowState(stateRef.current);
      void idbSaveState(stateRef.current);
      setSwStatus('active');
    };

    window.addEventListener('dailyflow:pwa-offline-ready', onOfflineReady);
    window.addEventListener('dailyflow:pwa-update-available', onUpdateAvailable);
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    return () => {
      cancelled = true;
      window.removeEventListener('dailyflow:pwa-offline-ready', onOfflineReady);
      window.removeEventListener('dailyflow:pwa-update-available', onUpdateAvailable);
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, [pushToast]);

  // Keep todayStr updated across midnight & check task reminders every 30s
  useEffect(() => {
    const checkClockAndReminders = () => {
      const now = new Date();
      const currentDay = toLocalDateStr(now);
      setTodayStr((prev) => (prev !== currentDay ? currentDay : prev));

      if (!state.settings.enableReminders) return;
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;

      const todaysOccs = getOccurrencesForDate(
        state.tasks,
        currentDay,
        currentDay,
        state.taskCompletions
      );

      for (const occ of todaysOccs) {
        if (
          occ.status === 'pending' &&
          occ.task.reminderTime &&
          occ.task.reminderTime === currentHHMM
        ) {
          const reminderKey = `${occ.task.id}::${currentDay}::${currentHHMM}`;
          if (!firedRemindersRef.current.has(reminderKey)) {
            firedRemindersRef.current.add(reminderKey);
            pushToast(
              `Reminder: ${occ.task.title}`,
              `Scheduled for ${occ.task.time || currentHHMM}`,
              'warning'
            );
            if ('Notification' in window && Notification.permission === 'granted') {
              try {
                new Notification(`DAILYFLOW Reminder`, {
                  body: occ.task.title,
                });
              } catch {
                // Ignore Notification errors
              }
            }
          }
        }
      }
    };

    checkClockAndReminders();
    const timer = window.setInterval(checkClockAndReminders, 30000);
    return () => window.clearInterval(timer);
  }, [state.tasks, state.taskCompletions, state.settings.enableReminders, pushToast]);

  const needsNameSetup =
    !state.settings.nameConfigured &&
    !state.settings.onboardingSkipped &&
    !state.settings.userName.trim();

  // Global keyboard shortcut: press 'N' outside inputs to create a task
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'n' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (needsNameSetup || taskModalOpen || habitModalOpen || pendingConfirm) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      setEditingTask(null);
      setTaskDefaultDate(todayStr);
      setTaskModalOpen(true);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [needsNameSetup, taskModalOpen, habitModalOpen, pendingConfirm, todayStr]);

  const categories = useMemo(
    () => getAllCategories(state.customCategories),
    [state.customCategories]
  );

  const todayOccurrences = useMemo(
    () => getOccurrencesForDate(state.tasks, todayStr, todayStr, state.taskCompletions),
    [state.tasks, todayStr, state.taskCompletions]
  );

  const pendingTodayCount = useMemo(
    () => todayOccurrences.filter((o) => o.status === 'pending').length,
    [todayOccurrences]
  );

  const upcomingGroups = useMemo(
    () => getUpcomingOccurrences(state.tasks, todayStr, state.taskCompletions, 7),
    [state.tasks, todayStr, state.taskCompletions]
  );

  // Handlers
  const openNewTaskModal = (defaultDate?: string) => {
    setEditingTask(null);
    setTaskDefaultDate(defaultDate || todayStr);
    setTaskModalOpen(true);
  };

  const openEditTaskModal = (task: Task) => {
    setEditingTask(task);
    setTaskDefaultDate(task.scheduledDate);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (payload: TaskFormPayload, editingTaskId?: string) => {
    if (editingTaskId) {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === editingTaskId
            ? {
                ...t,
                ...payload,
              }
            : t
        ),
      }));
      pushToast('Task updated', payload.title, 'info');
    } else {
      const newTask: Task = {
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...payload,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
      }));
      pushToast('Task added', newTask.title, 'success');
    }
  };

  const handleQuickCreateTask = (payload: {
    title: string;
    category: string;
    priority: TaskPriority;
    scheduledDate: string;
  }) => {
    const newTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: payload.title,
      description: '',
      time: '',
      category: payload.category,
      priority: payload.priority,
      recurrence: 'once',
      scheduledDate: payload.scheduledDate,
      repeatDays: [],
      reminderTime: '',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
    pushToast('Task added', newTask.title, 'success');
  };

  const handleToggleTask = (task: Task, dateStr: string) => {
    const key = getRecordKey(task.id, dateStr);
    const wasCompleted = Boolean(state.taskCompletions[key]);

    setState((prev) => {
      const nextCompletions = { ...prev.taskCompletions };
      if (nextCompletions[key]) {
        delete nextCompletions[key];
      } else {
        nextCompletions[key] = new Date().toISOString();
      }
      return {
        ...prev,
        taskCompletions: nextCompletions,
      };
    });

    if (!wasCompleted) {
      pushToast('Task completed', task.title, 'success');
    }
  };

  const handleSaveHabit = (payload: HabitFormPayload, editingHabitId?: string) => {
    if (editingHabitId) {
      setState((prev) => ({
        ...prev,
        habits: prev.habits.map((h) =>
          h.id === editingHabitId ? { ...h, ...payload } : h
        ),
      }));
      pushToast('Habit updated', payload.title, 'info');
    } else {
      const newHabit: Habit = {
        id: `habit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...payload,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        habits: [...prev.habits, newHabit],
      }));
      pushToast('Habit created', newHabit.title, 'success');
    }
  };

  const handleToggleHabit = (habit: Habit, dateStr: string) => {
    const key = getRecordKey(habit.id, dateStr);
    const wasDone = Boolean(state.habitLogs[key]);

    setState((prev) => {
      const nextLogs = { ...prev.habitLogs };
      if (nextLogs[key]) {
        delete nextLogs[key];
      } else {
        nextLogs[key] = new Date().toISOString();
      }
      return {
        ...prev,
        habitLogs: nextLogs,
      };
    });

    if (!wasDone && dateStr === todayStr) {
      pushToast('Habit checked off', habit.title, 'success');
    }
  };

  const handleAddCategory = (categoryName: string) => {
    const trimmed = categoryName.trim();
    if (!trimmed) return;
    if (categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) return;
    setState((prev) => ({
      ...prev,
      customCategories: [...prev.customCategories, trimmed],
    }));
    pushToast('Category added', trimmed, 'info');
  };

  const handleRemoveCategory = (categoryName: string) => {
    setState((prev) => ({
      ...prev,
      customCategories: prev.customCategories.filter((c) => c !== categoryName),
    }));
    pushToast('Category removed', categoryName, 'info');
  };

  const handleUpdateSettings = (next: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...next,
      },
    }));
    pushToast('Settings saved', undefined, 'success');
  };

  const handleCompleteOnboarding = (rawName: string) => {
    const trimmed = rawName.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        userName: trimmed,
        nameConfigured: true,
        onboardingSkipped: false,
      },
    }));
    pushToast(`Welcome, ${trimmed}`, 'Your DAILYFLOW workspace is ready.', 'success');
  };

  const handleSkipOnboarding = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        userName: '',
        nameConfigured: true,
        onboardingSkipped: true,
      },
    }));
  };

  const handleExportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dailyflow-backup-${todayStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Backup exported', `dailyflow-backup-${todayStr}.json`, 'success');
  };

  const handleImportData = (rawJson: string) => {
    const validation = validateAndParseBackup(rawJson, todayStr);
    if (!validation.ok || !validation.state || !validation.summary) {
      pushToast(
        'Invalid backup file',
        validation.error || 'Expected a valid DAILYFLOW JSON backup.',
        'warning'
      );
      return;
    }

    setPendingConfirm({
      kind: 'import-backup',
      importedState: validation.state,
      summary: validation.summary,
    });
  };

  const handleConfirmAction = () => {
    if (!pendingConfirm) return;
    if (pendingConfirm.kind === 'delete-task') {
      const taskToDelete = pendingConfirm.task;
      void idbCreateSnapshot('before-delete-task', state);
      setState((prev) => {
        const prefix = `${taskToDelete.id}::`;
        const cleanedCompletions: Record<string, string> = {};
        for (const [k, v] of Object.entries(prev.taskCompletions)) {
          if (!k.startsWith(prefix)) cleanedCompletions[k] = v;
        }
        return {
          ...prev,
          tasks: prev.tasks.filter((t) => t.id !== taskToDelete.id),
          taskCompletions: cleanedCompletions,
        };
      });
      pushToast('Task deleted', taskToDelete.title, 'info');
    } else if (pendingConfirm.kind === 'delete-habit') {
      const habitToDelete = pendingConfirm.habit;
      void idbCreateSnapshot('before-delete-habit', state);
      setState((prev) => {
        const prefix = `${habitToDelete.id}::`;
        const cleanedLogs: Record<string, string> = {};
        for (const [k, v] of Object.entries(prev.habitLogs)) {
          if (!k.startsWith(prefix)) cleanedLogs[k] = v;
        }
        return {
          ...prev,
          habits: prev.habits.filter((h) => h.id !== habitToDelete.id),
          habitLogs: cleanedLogs,
        };
      });
      pushToast('Habit deleted', habitToDelete.title, 'info');
    } else if (pendingConfirm.kind === 'import-backup') {
      void idbCreateSnapshot('before-import', state);
      setState(pendingConfirm.importedState);
      pushToast(
        'Backup restored',
        `Loaded ${pendingConfirm.summary.taskCount} tasks and ${pendingConfirm.summary.habitCount} habits.`,
        'success'
      );
    } else if (pendingConfirm.kind === 'reset-demo') {
      void idbCreateSnapshot('before-reset-demo', state);
      setState(
        createInitialSeedState(
          todayStr,
          state.settings.userName,
          Boolean(state.settings.nameConfigured),
          Boolean(state.settings.onboardingSkipped)
        )
      );
      pushToast('Starter data restored', 'Sample tasks and habits have been reset.', 'info');
    } else if (pendingConfirm.kind === 'clear-all') {
      void idbCreateSnapshot('before-clear-all', state);
      setState(
        createEmptyState(
          state.settings.userName,
          Boolean(state.settings.nameConfigured),
          Boolean(state.settings.onboardingSkipped)
        )
      );
      pushToast('All data cleared', 'Started with a clean workspace.', 'info');
    }
    setPendingConfirm(null);
  };

  const confirmDialogCopy = useMemo(() => {
    if (!pendingConfirm) {
      return { title: '', message: '', label: 'Confirm', tone: 'danger' as const };
    }
    if (pendingConfirm.kind === 'delete-task') {
      return {
        title: 'Delete Task',
        message: `Are you sure you want to delete "${pendingConfirm.task.title}"? This removes its schedule rule and completion logs.`,
        label: 'Delete Task',
        tone: 'danger' as const,
      };
    }
    if (pendingConfirm.kind === 'delete-habit') {
      return {
        title: 'Delete Habit',
        message: `Are you sure you want to delete "${pendingConfirm.habit.title}" and its streak history?`,
        label: 'Delete Habit',
        tone: 'danger' as const,
      };
    }
    if (pendingConfirm.kind === 'import-backup') {
      const { summary } = pendingConfirm;
      return {
        title: 'Replace Workspace with Backup?',
        message: `This backup contains ${summary.taskCount} tasks (${summary.completionCount} completion logs) and ${summary.habitCount} habits (${summary.habitLogCount} check-ins). Applying it will replace your current workspace (an automatic safety snapshot is saved first).`,
        label: 'Restore Backup',
        tone: 'primary' as const,
      };
    }
    if (pendingConfirm.kind === 'reset-demo') {
      return {
        title: 'Restore Starter Data',
        message:
          'This will replace your current tasks and habits with the starter sample dataset. Export a backup first if you want to keep current records.',
        label: 'Restore Data',
        tone: 'danger' as const,
      };
    }
    return {
      title: 'Clear All Workspace Data',
      message:
        'This will permanently remove all tasks, habits, and completion history from local storage.',
      label: 'Clear Everything',
      tone: 'danger' as const,
    };
  }, [pendingConfirm]);

  return (
    <div className="df-canvas min-h-screen text-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar & Mobile Bottom Navigation */}
      <SidebarNav
        activeSection={activeSection}
        onSelectSection={navigateToSection}
        onOpenNewTask={() => openNewTaskModal(todayStr)}
        pendingTodayCount={pendingTodayCount}
        userName={state.settings.userName}
        isOnline={isOnline}
      />

      {/* Main Viewport */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-8">
        {/* Non-sticky Compact Mobile Header */}
        <header className="lg:hidden flex items-center justify-between gap-2 px-4 pt-4 pb-2">
          <button
            type="button"
            onClick={() => navigateToSection('dashboard')}
            className="flex items-center gap-2 text-left shrink-0"
          >
            <img
              src={`${import.meta.env.BASE_URL}icon.svg`}
              alt=""
              aria-hidden="true"
              className="w-7 h-7 rounded-lg shrink-0"
            />
            <span className="font-display font-bold tracking-tight text-base text-white">
              DAILYFLOW
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {!isOnline && (
              <span
                title="Offline mode"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-400/25 text-[11px] text-amber-200"
              >
                <WifiOff className="w-3 h-3" />
                <span>Offline</span>
              </span>
            )}
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={() => openNewTaskModal(todayStr)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl df-accent-gradient text-xs font-medium text-white whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Task</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 lg:pt-7">
          {activeSection === 'dashboard' && (
            <DashboardView
              userName={state.settings.userName}
              todayStr={todayStr}
              todayOccurrences={todayOccurrences}
              upcomingGroups={upcomingGroups}
              habits={state.habits}
              habitLogs={state.habitLogs}
              onToggleTask={handleToggleTask}
              onEditTask={openEditTaskModal}
              onDeleteTask={(task) => setPendingConfirm({ kind: 'delete-task', task })}
              onOpenNewTask={() => openNewTaskModal(todayStr)}
              onQuickAddTask={(title) =>
                handleQuickCreateTask({
                  title,
                  category: 'Personal',
                  priority: 'medium',
                  scheduledDate: todayStr,
                })
              }
              onToggleHabit={handleToggleHabit}
              onNavigate={navigateToSection}
            />
          )}

          {activeSection === 'tasks' && (
            <TasksView
              tasks={state.tasks}
              taskCompletions={state.taskCompletions}
              todayStr={todayStr}
              categories={categories}
              onAddCategory={handleAddCategory}
              onToggleTask={handleToggleTask}
              onEditTask={openEditTaskModal}
              onDeleteTask={(task) => setPendingConfirm({ kind: 'delete-task', task })}
              onOpenNewTask={(date) => openNewTaskModal(date)}
              onQuickCreateTask={handleQuickCreateTask}
            />
          )}

          {activeSection === 'habits' && (
            <HabitsView
              habits={state.habits}
              habitLogs={state.habitLogs}
              todayStr={todayStr}
              onToggleHabit={handleToggleHabit}
              onOpenNewHabit={() => {
                setEditingHabit(null);
                setHabitModalOpen(true);
              }}
              onEditHabit={(habit) => {
                setEditingHabit(habit);
                setHabitModalOpen(true);
              }}
              onDeleteHabit={(habit) => setPendingConfirm({ kind: 'delete-habit', habit })}
            />
          )}

          {activeSection === 'calendar' && (
            <CalendarView
              tasks={state.tasks}
              taskCompletions={state.taskCompletions}
              todayStr={todayStr}
              weekStartsOn={state.settings.weekStartsOn}
              onToggleTask={handleToggleTask}
              onEditTask={openEditTaskModal}
              onDeleteTask={(task) => setPendingConfirm({ kind: 'delete-task', task })}
              onOpenNewTaskForDate={(dateStr) => openNewTaskModal(dateStr)}
            />
          )}

          {activeSection === 'analytics' && <AnalyticsView state={state} todayStr={todayStr} />}

          {activeSection === 'guide' && (
            <GuideView
              onBackToDashboard={() => navigateToSection('dashboard')}
              onNavigate={navigateToSection}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              state={state}
              isOnline={isOnline}
              swStatus={swStatus}
              onUpdateSettings={handleUpdateSettings}
              onAddCategory={handleAddCategory}
              onRemoveCategory={handleRemoveCategory}
              onExportData={handleExportData}
              onImportData={handleImportData}
              onRequestResetDemo={() => setPendingConfirm({ kind: 'reset-demo' })}
              onRequestStartBlank={() => setPendingConfirm({ kind: 'clear-all' })}
            />
          )}
        </main>

        <FaiknexusBranding variant="footer" />
      </div>

      {/* Modals & Toasts */}
      <TaskModal
        isOpen={taskModalOpen}
        editingTask={editingTask}
        defaultDate={taskDefaultDate}
        categories={categories}
        onAddCategory={handleAddCategory}
        onSave={handleSaveTask}
        onClose={() => setTaskModalOpen(false)}
      />

      <HabitModal
        isOpen={habitModalOpen}
        editingHabit={editingHabit}
        categories={categories}
        onSave={handleSaveHabit}
        onClose={() => setHabitModalOpen(false)}
      />

      <ConfirmDialog
        isOpen={Boolean(pendingConfirm)}
        title={confirmDialogCopy.title}
        message={confirmDialogCopy.message}
        confirmLabel={confirmDialogCopy.label}
        tone={confirmDialogCopy.tone}
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingConfirm(null)}
      />

      <WelcomeModal
        isOpen={needsNameSetup}
        onComplete={handleCompleteOnboarding}
        onSkip={handleSkipOnboarding}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
