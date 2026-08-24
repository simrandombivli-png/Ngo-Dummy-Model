import { useMemo, useState } from 'react';
import {
  BarChart3,
  ClipboardList,
  FolderKanban,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  TrendingUp,
  X,
} from 'lucide-react';
import { AppProvider, useApp } from '@/context/AppContext';
import type { ViewKey } from '@/types';
import Auth from '@/pages/Auth';
import Dashboard from '@/pages/Dashboard';
import Projects from '@/pages/Projects';
import Tasks from '@/pages/Tasks';
import Progress from '@/pages/Progress';
import Reports from '@/pages/Reports';
import { Avatar, cn } from '@/components/ui';
import { navForRole, type NavView } from '@/lib/permissions';

const iconMap = {
  LayoutDashboard,
  FolderKanban,
  ClipboardList,
  TrendingUp,
  BarChart3,
} as const;

type IconKey = keyof typeof iconMap;

function Shell() {
  const { user, logout } = useApp();
  const [view, setView] = useState<NavView>('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const allowedNav = useMemo<NavView[]>(
    () => (user ? navForRole(user.role) : ['dashboard']),
    [user],
  );

  const navItems = useMemo(
    () =>
      allowedNav.map((id) => {
        const meta: Record<NavView, { label: string; icon: IconKey; hint: string }> = {
          dashboard: { label: 'Dashboard', icon: 'LayoutDashboard', hint: 'Overview' },
          projects: { label: 'Projects', icon: 'FolderKanban', hint: 'Program portfolio' },
          tasks: { label: 'Tasks', icon: 'ClipboardList', hint: 'Execution board' },
          progress: { label: 'Progress', icon: 'TrendingUp', hint: 'Delivery health' },
          reports: { label: 'Reports', icon: 'BarChart3', hint: 'Knowledge & accountability' },
        };
        return { id, ...meta[id] };
      }),
    [allowedNav],
  );

  const content: Record<NavView, JSX.Element> = {
    dashboard: <Dashboard />,
    projects: <Projects />,
    tasks: <Tasks />,
    progress: <Progress />,
    reports: <Reports />,
  };

  const navigate = (next: NavView) => {
    setView(next);
    setMobileOpen(false);
  };

  if (!user) return null;

  const handleLogout = () => {
    setView('dashboard');
    setMobileOpen(false);
    setCollapsed(false);
    logout();
  };

  const safeView = allowedNav.includes(view) ? view : allowedNav[0];
  const activeLabel = navItems.find((item) => item.id === safeView)?.label ?? '';

  return (
    <div className="min-h-screen bg-[#f7fbfd] text-slate-900">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800 bg-slate-950 text-white transition-transform duration-300 lg:translate-x-0',
          collapsed && 'lg:w-[84px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
          <span className="rounded-xl bg-sky-500 p-2.5">
            <HeartHandshake size={20} />
          </span>
          <span className={cn('font-display text-base font-bold tracking-tight', collapsed && 'lg:hidden')}>
            SEVAVARDHINI <span className="font-normal text-slate-500">/ NGO</span>
          </span>
          <button
            onClick={() => setMobileOpen(false)}
            className="ml-auto rounded-lg p-1.5 text-slate-500 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>
        <nav className="flex-1 space-y-1 p-3 pt-7">
          {navItems.map(({ id, label, icon: IconKey, hint }) => {
            const Icon = iconMap[IconKey];
            return (
              <button
                key={id}
                onClick={() => navigate(id)}
                className={cn(
                  'group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition',
                  safeView === id
                    ? 'bg-sky-500 text-white shadow-lg shadow-sky-950/20'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white',
                )}
              >
                <Icon size={19} className="shrink-0" />
                <span className={cn('min-w-0 lg:block', collapsed && 'lg:hidden')}>
                  <strong className="block text-sm font-semibold">{label}</strong>
                  <span className={cn('block truncate text-[10px]', safeView === id ? 'text-sky-100' : 'text-slate-600')}>
                    {hint}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>
        <div className={cn('border-t border-white/10 p-3', collapsed && 'lg:p-2')}>
          <div className={cn('mb-3 flex items-center gap-3 rounded-xl bg-white/5 p-3', collapsed && 'lg:justify-center lg:bg-transparent lg:p-1')}>
            <Avatar name={user.name} color={user.avatarColor} />
            <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
              <p className="truncate text-xs font-bold text-white">{user.name}</p>
              <p className="mt-0.5 text-[10px] text-slate-500">{user.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300',
              collapsed && 'lg:justify-center',
            )}
          >
            <LogOut size={16} />
            <span className={cn(collapsed && 'lg:hidden')}>Sign out</span>
          </button>
        </div>
      </aside>

      <div className={cn('transition-[padding] duration-300 lg:pl-64', collapsed && 'lg:pl-[84px]')}>
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-[#f7fbfd]/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden rounded-lg p-2 text-slate-400 hover:bg-white hover:text-slate-700 lg:block"
              aria-label="Toggle sidebar"
            >
              {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
            </button>
            <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex">
              <span>Workspace</span>
              <span>/</span>
              <strong className="text-slate-700">{activeLabel}</strong>
            </div>
            <nav className="ml-auto hidden items-center gap-1 xl:flex" aria-label="Primary navigation">
              {navItems.map(({ id, label, icon: IconKey }) => {
                const Icon = iconMap[IconKey];
                return (
                  <button
                    key={id}
                    onClick={() => navigate(id)}
                    className={cn(
                      'flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition',
                      safeView === id ? 'bg-sky-50 text-sky-700' : 'text-slate-400 hover:bg-white hover:text-slate-700',
                    )}
                  >
                    <Icon size={14} />
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="hidden text-xs text-slate-400 md:block">Sunday, August 24, 2026</span>
            <div className="hidden h-5 w-px bg-slate-200 md:block" />
            <div className="flex items-center gap-2">
              <Avatar name={user.name} color={user.avatarColor} size="sm" />
              <span className="hidden text-xs font-semibold text-slate-700 sm:block">{user.name}</span>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">{content[safeView]}</main>
      </div>

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

function AppContent() {
  const { user } = useApp();
  return user ? <Shell /> : <Auth />;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
