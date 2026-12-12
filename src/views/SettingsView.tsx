import { Download, Plus, RotateCcw, ShieldCheck, Trash2, Upload, Wifi, WifiOff } from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { FaiknexusBranding } from '../components/FaiknexusBranding';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { DailyFlowState, DEFAULT_CATEGORIES, UserSettings } from '../types/dailyflow';

interface SettingsViewProps {
  state: DailyFlowState;
  isOnline: boolean;
  swStatus: 'active' | 'unsupported' | 'checking';
  onUpdateSettings: (next: Partial<UserSettings>) => void;
  onAddCategory: (name: string) => void;
  onRemoveCategory: (name: string) => void;
  onExportData: () => void;
  onImportData: (rawJson: string) => void;
  onRequestResetDemo: () => void;
  onRequestStartBlank: () => void;
}

export function SettingsView({
  state,
  isOnline,
  swStatus,
  onUpdateSettings,
  onAddCategory,
  onRemoveCategory,
  onExportData,
  onImportData,
  onRequestResetDemo,
  onRequestStartBlank,
}: SettingsViewProps) {
  const [nameInput, setNameInput] = useState(state.settings.userName);
  const [nameError, setNameError] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [notifPermission, setNotifPermission] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { isInstalled } = usePWAInstall();

  useEffect(() => {
    setNameInput(state.settings.userName);
    setNameError('');
  }, [state.settings.userName]);

  const handleSaveName = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameError('Display name cannot be empty.');
      return;
    }
    setNameError('');
    onUpdateSettings({ userName: trimmed, nameConfigured: true, onboardingSkipped: false });
  };

  const handleAddCat = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    onAddCategory(trimmed);
    setNewCategory('');
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportData(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleToggleReminders = async () => {
    const nextEnabled = !state.settings.enableReminders;
    if (
      nextEnabled &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      try {
        const perm = await Notification.requestPermission();
        setNotifPermission(perm);
      } catch {
        // Browser blocked or unsupported; in-app reminders still work
      }
    }
    onUpdateSettings({ enableReminders: nextEnabled });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">Settings</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Personalize your workspace, categories, reminders, offline app status, and local backups.
        </p>
      </div>

      {/* Profile & Preferences */}
      <section className="df-glass rounded-2xl p-5 sm:p-6 space-y-5">
        <h2 className="text-base font-display font-semibold text-white">Profile &amp; Preferences</h2>

        <form onSubmit={handleSaveName} className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1 max-w-sm">
              <label htmlFor="settings-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                Display Name
              </label>
              <input
                id="settings-name"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (nameError) setNameError('');
                }}
                placeholder="Enter a display name (optional)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-white/[0.1] hover:bg-white/[0.16] border border-white/[0.1] text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Save Name
            </button>
          </div>
          {nameError && <p className="text-xs text-rose-300">{nameError}</p>}
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/[0.07]">
          <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.07]">
            <div>
              <p className="text-sm font-medium text-white">Week Starts On</p>
              <p className="text-xs text-slate-400 mt-0.5">Calendar grid alignment</p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-white/[0.04] border border-white/[0.08]">
              {(['monday', 'sunday'] as const).map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => onUpdateSettings({ weekStartsOn: day })}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize cursor-pointer ${
                    state.settings.weekStartsOn === day
                      ? 'bg-white/[0.15] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.07]">
            <div className="min-w-0">
              <p className="text-sm font-medium text-white">Task Reminders</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {notifPermission === 'denied'
                  ? 'Browser notifications blocked; in-app alerts active'
                  : 'In-app and OS alerts at reminder time'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="Toggle task reminders"
              aria-checked={state.settings.enableReminders}
              onClick={handleToggleReminders}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                state.settings.enableReminders ? 'df-accent-gradient' : 'bg-white/[0.14]'
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                  state.settings.enableReminders ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* PWA & Offline Readiness */}
      <section className="df-glass rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-semibold text-white">
              App Installation &amp; Offline Support
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              DAILYFLOW saves locally and runs offline after your first online visit caches app
              assets.
            </p>
          </div>
          <div className="shrink-0">
            <PWAInstallButton compact />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.07] flex items-center gap-2.5">
            {isOnline ? (
              <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <WifiOff className="w-4 h-4 text-amber-300 shrink-0" />
            )}
            <div>
              <p className="text-slate-400">Connection</p>
              <p className="text-white font-medium mt-0.5">{isOnline ? 'Online' : 'Offline Mode'}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.07] flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-indigo-300 shrink-0" />
            <div>
              <p className="text-slate-400">Offline Cache</p>
              <p className="text-white font-medium mt-0.5">
                {swStatus === 'active'
                  ? 'Service Worker Ready'
                  : swStatus === 'unsupported'
                    ? 'Browser Not Supported'
                    : 'Initializing...'}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.07] flex items-center gap-2.5">
            <Download className="w-4 h-4 text-purple-300 shrink-0" />
            <div>
              <p className="text-slate-400">Launch Mode</p>
              <p className="text-white font-medium mt-0.5">
                {isInstalled ? 'Installed Standalone App' : 'Browser Tab'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Custom Categories */}
      <section className="df-glass rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-display font-semibold text-white">Task Categories</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Default categories are built in. Add or remove custom categories below.
          </p>
        </div>

        <form onSubmit={handleAddCat} className="flex gap-2.5 max-w-md">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="Add custom category (e.g. Finance)"
            className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/[0.1] hover:bg-white/[0.16] border border-white/[0.1] text-sm font-medium text-white cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </form>

        <div className="space-y-3 pt-2">
          <div>
            <p className="text-xs text-slate-400 mb-2">Built-in Categories</p>
            <p className="text-sm text-slate-300">{DEFAULT_CATEGORIES.join(' · ')}</p>
          </div>

          <div>
            <p className="text-xs text-slate-400 mb-2">Custom Categories</p>
            {state.customCategories.length === 0 ? (
              <p className="text-xs text-slate-500">No custom categories created yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {state.customCategories.map((cat) => (
                  <div
                    key={cat}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/[0.09] text-xs text-slate-200"
                  >
                    <span>{cat}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveCategory(cat)}
                      aria-label={`Remove category ${cat}`}
                      className="text-slate-400 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Local Data & Backup */}
      <section className="df-glass rounded-2xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base font-display font-semibold text-white">
            Data &amp; Local Backup
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Tasks, habits, and completion history are stored immediately in localStorage with an
            automatic IndexedDB mirror. Export and import work offline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onExportData}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.1] text-sm font-medium text-white transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-indigo-300" />
            <span>Export JSON Backup</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.1] text-sm font-medium text-white transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4 text-purple-300" />
            <span>Import Backup</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={onRequestResetDemo}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-sm font-medium text-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-slate-400" />
            <span>Restore Starter Data</span>
          </button>

          <button
            type="button"
            onClick={onRequestStartBlank}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/25 text-sm font-medium text-rose-200 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All Data</span>
          </button>
        </div>
      </section>

      {/* Brand Attribution */}
      <FaiknexusBranding variant="about" />
    </div>
  );
}
