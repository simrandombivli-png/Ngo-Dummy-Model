import { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CircleDollarSign,
  ClipboardList,
  FolderKanban,
  ListTodo,
  Users,
} from 'lucide-react';
import { BarChart, Bar, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '@/context/AppContext';
import { Avatar, PageHeader, ProgressBar, StatCard, StatusBadge } from '@/components/ui';
import { users } from '@/data/mockData';
import { canViewReports } from '@/lib/permissions';

const chartColors = ['#0ea5e9', '#10b981', '#f59e0b', '#f43f5e'];

export default function Dashboard() {
  const { projects, tasks, user } = useApp();
  const isCoordinator = user?.role === 'Coordinator';
  const showAnalytics = canViewReports(user);

  const stats = useMemo(() => {
    const complete = tasks.filter((t) => t.status === 'done').length;
    const active = projects.filter((p) => p.status === 'active').length;
    const budget = projects.reduce((sum, p) => sum + p.budget, 0);
    const myTasks = isCoordinator ? tasks.filter((t) => t.assignee === user?.name) : tasks;
    return { complete, active, budget, myTasks };
  }, [projects, tasks, isCoordinator, user]);

  const barData = useMemo(
    () =>
      projects.map((p) => ({
        name: p.name.split(' ').slice(0, 2).join(' '),
        complete: tasks.filter((t) => t.projectId === p.id && t.status === 'done').length,
        remaining: tasks.filter((t) => t.projectId === p.id && t.status !== 'done').length,
      })),
    [projects, tasks],
  );

  const pieData = useMemo(
    () => [
      { name: 'Completed', value: tasks.filter((t) => t.status === 'done').length },
      { name: 'In progress', value: tasks.filter((t) => t.status === 'in-progress').length },
      { name: 'To do', value: tasks.filter((t) => t.status === 'todo').length },
    ],
    [tasks],
  );

  const recent = useMemo(() => {
    const pool = isCoordinator ? stats.myTasks : tasks;
    return pool.slice(0, 5);
  }, [tasks, isCoordinator, stats.myTasks]);

  return (
    <>
      <PageHeader
        eyebrow={`Good morning, ${user?.name.split(' ')[0]}`}
        title={isCoordinator ? 'Your tasks, in view.' : 'Your impact, in view.'}
        description={
          isCoordinator
            ? 'A quick read on the work assigned to you and what to update next.'
            : 'A quick read on the work your team is moving forward today.'
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isCoordinator ? (
          <StatCard label="My tasks" value={String(stats.myTasks.length)} detail="Assigned to you" icon={ClipboardList} tone="sky" />
        ) : (
          <StatCard label="Active projects" value={String(stats.active)} detail="+2 this month" icon={FolderKanban} tone="sky" />
        )}
        <StatCard
          label="Tasks completed"
          value={`${stats.complete}/${tasks.length}`}
          detail="+12% vs last month"
          icon={CheckCircle2}
          tone="emerald"
        />
        {showAnalytics && (
          <StatCard
            label="Portfolio budget"
            value={`$${(stats.budget / 1000).toFixed(0)}k`}
            detail="On plan"
            icon={CircleDollarSign}
            tone="amber"
          />
        )}
        {showAnalytics && <StatCard label="People reached" value="18.4k" detail="+8.6% this quarter" icon={Users} tone="rose" />}
      </div>

      {showAnalytics && (
        <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-950">Task completion</h2>
                <p className="mt-1 text-xs text-slate-400">Completed vs. remaining by project</p>
              </div>
              <span className="rounded-lg bg-sky-50 p-2 text-sky-600">
                <BarChart3 size={18} />
              </span>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} barGap={5}>
                  <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="4 4" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 12 }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 11, color: '#64748b' }} />
                  <Bar dataKey="complete" name="Completed" fill="#0ea5e9" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="remaining" name="Remaining" fill="#e2e8f0" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-950">Workload overview</h2>
                <p className="mt-1 text-xs text-slate-400">All tasks across the portfolio</p>
              </div>
              <ListTodo size={18} className="text-slate-400" />
            </div>
            <div className="relative h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} innerRadius={58} outerRadius={82} paddingAngle={4} dataKey="value" stroke="none">
                    {pieData.map((entry, index) => (
                      <Cell key={entry.name} fill={chartColors[index]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <strong className="font-display text-3xl text-slate-950">{tasks.length}</strong>
                <span className="text-[11px] text-slate-400">total tasks</span>
              </div>
            </div>
            <div className="mt-1 space-y-2">
              {pieData.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-500">
                    <span style={{ backgroundColor: chartColors[index] }} className="h-2 w-2 rounded-full" />
                    {item.name}
                  </span>
                  <strong className="text-slate-800">{item.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        {!isCoordinator && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-950">Project pulse</h2>
                <p className="mt-1 text-xs text-slate-400">Current delivery health</p>
              </div>
              <Activity size={18} className="text-slate-400" />
            </div>
            <div className="space-y-4">
              {projects.slice(0, 4).map((p) => {
                const value =
                  (tasks.filter((t) => t.projectId === p.id && t.status === 'done').length /
                    Math.max(tasks.filter((t) => t.projectId === p.id).length, 1)) *
                  100;
                return (
                  <div key={p.id}>
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">{p.name}</span>
                      <span className="font-bold text-slate-900">{Math.round(value)}%</span>
                    </div>
                    <ProgressBar value={value} color={p.status === 'completed' ? 'bg-emerald-500' : 'bg-sky-500'} />
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-950">
                {isCoordinator ? 'My recent activity' : 'Recent activity'}
              </h2>
              <p className="mt-1 text-xs text-slate-400">Latest task updates</p>
            </div>
            <ArrowRight size={17} className="text-slate-300" />
          </div>
          <div className="space-y-3">
            {recent.map((task) => (
              <div key={task.id} className="flex items-center gap-3">
                <Avatar
                  name={task.assignee}
                  color={users.find((u) => u.name === task.assignee)?.avatarColor}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-700">{task.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{task.assignee}</p>
                </div>
                <StatusBadge status={task.status} />
              </div>
            ))}
            {recent.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-400">No recent activity.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
