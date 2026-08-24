import { X } from 'lucide-react';
import type { ReactNode } from 'react';

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  width = 'max-w-xl',
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  width?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
      <div className={cn('animate-scale-in w-full rounded-2xl bg-white shadow-2xl', width)}>
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-950">{title}</h2>
            {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
          </div>
          <button onClick={onClose} aria-label="Close dialog" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[calc(100vh-180px)] overflow-y-auto px-6 py-6">{children}</div>
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-sky-600">{eyebrow}</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = 'sky',
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof import('lucide-react').Activity;
  tone?: 'sky' | 'emerald' | 'amber' | 'rose';
}) {
  const tones = {
    sky: 'bg-sky-50 text-sky-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className={cn('rounded-xl p-2.5', tones[tone])}><Icon size={18} /></span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-2">
        <strong className="font-display text-3xl font-bold tracking-tight text-slate-950">{value}</strong>
        <span className="mb-1 text-xs font-medium text-emerald-600">{detail}</span>
      </div>
    </div>
  );
}

export function ProgressBar({ value, color = 'bg-sky-500' }: { value: number; color?: string }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
      <div className={cn('h-full rounded-full transition-all duration-700', color)} style={{ width: `${value}%` }} />
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    completed: 'bg-sky-50 text-sky-700 ring-sky-600/20',
    planning: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    'on-hold': 'bg-slate-100 text-slate-600 ring-slate-500/20',
    done: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    'in-progress': 'bg-amber-50 text-amber-700 ring-amber-600/20',
    todo: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  };
  return <span className={cn('inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ring-1 ring-inset', map[status] || map.todo)}>{status.replace('-', ' ')}</span>;
}

export function Avatar({ name, color = '#0ea5e9', size = 'md' }: { name: string; color?: string; size?: 'sm' | 'md' | 'lg' }) {
  const initials = name.split(' ').map((part) => part[0]).join('').slice(0, 2);
  const sizes = { sm: 'h-7 w-7 text-[10px]', md: 'h-9 w-9 text-xs', lg: 'h-12 w-12 text-sm' };
  return <span style={{ backgroundColor: `${color}20`, color }} className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-bold', sizes[size])}>{initials}</span>;
}

export function EmptyState({ icon: Icon, title, message }: { icon: typeof import('lucide-react').Inbox; title: string; message: string }) {
  return <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 py-16 text-center"><span className="mb-4 rounded-2xl bg-white p-4 text-slate-300 shadow-sm"><Icon size={28} /></span><h3 className="font-display text-lg font-bold text-slate-800">{title}</h3><p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p></div>;
}
