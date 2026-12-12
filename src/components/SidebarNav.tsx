import {
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Flame,
  LayoutDashboard,
  Plus,
  Settings,
  WifiOff,
} from 'lucide-react';
import { NavSection } from '../types/dailyflow';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarNavProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onOpenNewTask: () => void;
  pendingTodayCount: number;
  userName: string;
  isOnline: boolean;
}

const NAV_ITEMS: { id: NavSection; label: string; shortLabel: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'tasks', label: 'My Tasks', shortLabel: 'Tasks', icon: CheckSquare },
  { id: 'habits', label: 'Daily Habits', shortLabel: 'Habits', icon: Flame },
  { id: 'calendar', label: 'Calendar', shortLabel: 'Calendar', icon: CalendarDays },
  { id: 'analytics', label: 'Analytics', shortLabel: 'Stats', icon: BarChart3 },
  { id: 'guide', label: 'How to Use', shortLabel: 'Guide', icon: BookOpen },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

export function SidebarNav({
  activeSection,
  onSelectSection,
  onOpenNewTask,
  pendingTodayCount,
  userName,
  isOnline,
}: SidebarNavProps) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen p-4">
        <div className="df-glass rounded-2xl flex flex-col h-full p-4">
          {/* Brand Wordmark */}
          <div className="px-2 pt-1 pb-5 border-b border-white/[0.07]">
            <button
              type="button"
              onClick={() => onSelectSection('dashboard')}
              className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded-lg"
            >
              <img
                src={`${import.meta.env.BASE_URL}icon.svg`}
                alt=""
                aria-hidden="true"
                className="w-8 h-8 rounded-xl df-accent-glow shrink-0"
              />
              <span className="font-display font-bold tracking-tight text-lg text-white whitespace-nowrap">
                DAILYFLOW
              </span>
            </button>
          </div>

          {/* Primary CTA */}
          <div className="pt-4 pb-3">
            <button
              type="button"
              onClick={onOpenNewTask}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl df-accent-gradient df-accent-glow text-white text-sm font-medium hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>New Task</span>
            </button>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Primary Navigation" className="flex-1 space-y-1 py-2 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 whitespace-nowrap ${
                    isActive
                      ? 'bg-white/[0.1] text-white border border-white/[0.1]'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-indigo-300' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'tasks' && pendingTodayCount > 0 && (
                    <span className="font-mono-num text-xs text-indigo-300">
                      {pendingTodayCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Install Button & Offline Status */}
          <div className="space-y-2.5 pt-3 border-t border-white/[0.07]">
            <PWAInstallButton />

            {!isOnline && (
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-400/20 text-xs text-amber-200">
                <WifiOff className="w-3.5 h-3.5 shrink-0" />
                <span>Offline · Saved locally</span>
              </div>
            )}

            <div className="px-2 flex items-center justify-between text-xs text-slate-400">
              <span className="truncate max-w-[130px]">{userName.trim() || 'Personal'}</span>
              <span className="font-mono-num text-slate-500">Press N</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Compact Bottom Bar (<= 60px, under 15% mobile height cap) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#070b17]/92 backdrop-blur-xl border-t border-white/[0.09] px-2 py-1.5"
      >
        <div className="grid grid-cols-7 gap-0.5 max-w-xl mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl text-[10px] sm:text-[11px] font-medium transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  isActive
                    ? 'text-white bg-white/[0.09]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-4 h-4 mb-0.5 ${isActive ? 'text-indigo-300' : ''}`} />
                <span className="whitespace-nowrap truncate max-w-full">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
