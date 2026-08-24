import type { Role, Task, User, ViewKey } from '@/types';

export type NavView = Exclude<ViewKey, 'auth'>;

export const ALL_NAV: Array<{ id: NavView; label: string; icon: string; hint: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', hint: 'Overview' },
  { id: 'projects', label: 'Projects', icon: 'FolderKanban', hint: 'Program portfolio' },
  { id: 'tasks', label: 'Tasks', icon: 'ClipboardList', hint: 'Execution board' },
  { id: 'progress', label: 'Progress', icon: 'TrendingUp', hint: 'Delivery health' },
  { id: 'reports', label: 'Reports', icon: 'BarChart3', hint: 'Knowledge & accountability' },
];

export function navForRole(role: Role): NavView[] {
  if (role === 'Coordinator') {
    return ['dashboard', 'tasks', 'progress'];
  }
  return ['dashboard', 'projects', 'tasks', 'progress', 'reports'];
}

// Admin is read-only oversight; PM has full operational control.
export function canCreateProject(user: User | null): boolean {
  return user?.role === 'PM';
}

export function canEditProject(user: User | null): boolean {
  return user?.role === 'PM';
}

export function canDeleteProject(user: User | null): boolean {
  return user?.role === 'PM';
}

export function canCreateTask(user: User | null): boolean {
  return user?.role === 'PM';
}

export function canEditTask(user: User | null): boolean {
  return user?.role === 'PM';
}

export function canDeleteTask(user: User | null): boolean {
  return user?.role === 'PM';
}

export function canUpdateTaskStatus(user: User | null, task: Task): boolean {
  if (!user) return false;
  if (user.role === 'PM') return true;
  return user.role === 'Coordinator' && task.assignee === user.name;
}

// Admin: full enhanced reports. PM: basic progress reports. Coordinator: none.
export function canViewReports(user: User | null): boolean {
  return user?.role === 'Admin' || user?.role === 'PM';
}

export function canViewEnhancedReports(user: User | null): boolean {
  return user?.role === 'Admin';
}

export function isReadOnlyRole(user: User | null): boolean {
  return user?.role === 'Admin';
}
