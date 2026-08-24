import { useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  FileText,
  Filter,
  HeartHandshake,
  MapPin,
  Printer,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { BarChart, Bar, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '@/context/AppContext';
import { PageHeader, ProgressBar, StatusBadge, cn } from '@/components/ui';
import { canViewEnhancedReports } from '@/lib/permissions';

type ReportTab = 'impact' | 'financial' | 'progress' | 'volunteer';

const tabs: Array<{ id: ReportTab; label: string; icon: typeof HeartHandshake }> = [
  { id: 'impact', label: 'Impact & Reach', icon: HeartHandshake },
  { id: 'financial', label: 'Financial & Budget', icon: Wallet },
  { id: 'progress', label: 'Project Progress', icon: TrendingUp },
  { id: 'volunteer', label: 'Volunteer & Resources', icon: Users },
];

const chartColors = ['#0ea5e9', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#14b8a6'];

// Deterministic mock data derived from project id so values are stable across renders
function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export default function Reports() {
  const { projects, tasks, user } = useApp();
  const enhanced = canViewEnhancedReports(user);
  const [tab, setTab] = useState<ReportTab>('impact');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const [domainFilter, setDomainFilter] = useState('all');

  const domains = useMemo(() => {
    const set = new Set(projects.map((p) => p.location));
    return ['all', ...Array.from(set)];
  }, [projects]);

  const filteredProjects = useMemo(
    () =>
      projects.filter((p) => {
        const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
        const matchesDomain = domainFilter === 'all' || p.location === domainFilter;
        const pStart = new Date(p.startDate).getTime();
        const pEnd = new Date(p.endDate).getTime();
        const fromOk = !dateRange.from || pEnd >= new Date(dateRange.from).getTime();
        const toOk = !dateRange.to || pStart <= new Date(dateRange.to).getTime();
        return matchesStatus && matchesDomain && fromOk && toOk;
      }),
    [projects, statusFilter, domainFilter, dateRange],
  );

  const projectTasks = (pid: string) => tasks.filter((t) => t.projectId === pid);

  // Impact & Reach data
  const impactData = useMemo(
    () =>
      filteredProjects.map((p) => {
        const h = hashStr(p.id);
        const target = 500 + (h % 3000);
        const achieved = Math.round(target * (0.55 + (h % 40) / 100));
        const villages = 3 + (h % 18);
        return {
          name: p.name.split(' ').slice(0, 2).join(' '),
          target,
          achieved,
          villages,
          location: p.location,
        };
      }),
    [filteredProjects],
  );

  const totalTarget = impactData.reduce((s, d) => s + d.target, 0);
  const totalAchieved = impactData.reduce((s, d) => s + d.achieved, 0);
  const totalVillages = impactData.reduce((s, d) => s + d.villages, 0);

  // Financial data
  const financialData = useMemo(
    () =>
      filteredProjects.map((p) => {
        const h = hashStr(p.id + 'fin');
        const spent = Math.round(p.budget * (0.3 + (h % 60) / 100));
        return {
          name: p.name.split(' ').slice(0, 2).join(' '),
          allocated: p.budget,
          spent,
          remaining: p.budget - spent,
        };
      }),
    [filteredProjects],
  );

  const totalAllocated = financialData.reduce((s, d) => s + d.allocated, 0);
  const totalSpent = financialData.reduce((s, d) => s + d.spent, 0);
  const totalRemaining = totalAllocated - totalSpent;

  // Progress data
  const progressData = useMemo(
    () =>
      filteredProjects.map((p) => {
        const related = projectTasks(p.id);
        const complete = related.filter((t) => t.status === 'done').length;
        const inProgress = related.filter((t) => t.status === 'in-progress').length;
        const todo = related.filter((t) => t.status === 'todo').length;
        const progress = related.length ? Math.round((complete / related.length) * 100) : 0;
        const delayed = related.some((t) => t.status !== 'done' && new Date(t.dueDate) < new Date('2026-08-24'));
        return {
          project: p,
          total: related.length,
          complete,
          inProgress,
          todo,
          progress,
          delayed,
        };
      }),
    [filteredProjects, tasks],
  );

  const milestoneSummary = useMemo(() => {
    const onTrack = progressData.filter((d) => !d.delayed && d.progress < 100).length;
    const delayed = progressData.filter((d) => d.delayed).length;
    const completed = progressData.filter((d) => d.progress === 100).length;
    return [
      { name: 'On track', value: onTrack, color: '#10b981' },
      { name: 'Delayed', value: delayed, color: '#f43f5e' },
      { name: 'Completed', value: completed, color: '#0ea5e9' },
    ];
  }, [progressData]);

  // Volunteer & resource data
  const volunteerData = useMemo(
    () =>
      filteredProjects.map((p) => {
        const h = hashStr(p.id + 'vol');
        const volunteers = 4 + (h % 25);
        const hours = 120 + (h % 800);
        return {
          name: p.name.split(' ').slice(0, 2).join(' '),
          volunteers,
          hours,
        };
      }),
    [filteredProjects],
  );

  const totalVolunteers = volunteerData.reduce((s, d) => s + d.volunteers, 0);
  const totalHours = volunteerData.reduce((s, d) => s + d.hours, 0);

  const handleExport = (format: 'pdf' | 'csv') => {
    const label = tabs.find((t) => t.id === tab)?.label ?? 'Report';
    window.alert(`Exporting ${label} as ${format.toUpperCase()}... (demo)`);
  };

  const resetFilters = () => {
    setStatusFilter('all');
    setDomainFilter('all');
    setDateRange({ from: '', to: '' });
  };

  const activeTab = tabs.find((t) => t.id === tab) ?? tabs[0];
  const TabIcon = activeTab.icon;

  return (
    <div id="printable-report">
      <PageHeader
        eyebrow="Knowledge & accountability"
        title="Reports & Analytics"
        description={
          enhanced
            ? 'Multi-category insight across impact, finances, delivery, and resources — ready to share with partners and supporters.'
            : 'A progress snapshot of the projects you manage.'
        }
        action={
          <button onClick={() => window.print()} className="button-secondary">
            <Printer size={16} /> Print summary
          </button>
        }
      />

      {/* Report category tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {tabs.map(({ id, label, icon: Icon }) => {
          const disabled = !enhanced && id !== 'progress';
          return (
            <button
              key={id}
              onClick={() => !disabled && setTab(id)}
              disabled={disabled}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition',
                tab === id
                  ? 'bg-slate-950 text-white shadow-sm'
                  : disabled
                    ? 'cursor-not-allowed bg-slate-100 text-slate-300'
                    : 'bg-white text-slate-500 hover:bg-slate-100',
              )}
            >
              <Icon size={15} /> {label}
            </button>
          );
        })}
      </div>

      {/* Shared filters */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-400">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input max-w-[160px]"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="planning">Planning</option>
              <option value="completed">Completed</option>
              <option value="on-hold">On hold</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-400">Domain / Region</label>
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="input max-w-[180px]"
            >
              {domains.map((d) => (
                <option key={d} value={d}>
                  {d === 'all' ? 'All regions' : d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-400">From</label>
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) => setDateRange((prev) => ({ ...prev, from: e.target.value }))}
              className="input max-w-[160px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-slate-400">To</label>
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) => setDateRange((prev) => ({ ...prev, to: e.target.value }))}
              className="input max-w-[160px]"
            />
          </div>
          <button onClick={resetFilters} className="button-secondary h-[42px]">
            <Filter size={14} /> Reset
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => handleExport('pdf')} className="button-secondary">
            <FileText size={15} /> Export PDF
          </button>
          <button onClick={() => handleExport('csv')} className="button-secondary">
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      {/* Summary stat bar */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tab === 'impact' && (
          <>
            <SummaryCard label="Beneficiaries reached" value={totalAchieved.toLocaleString()} sub={`of ${totalTarget.toLocaleString()} target`} tone="sky" icon={HeartHandshake} />
            <SummaryCard label="Geographic outreach" value={`${totalVillages} villages`} sub={`${new Set(impactData.map((d) => d.location)).size} regions`} tone="emerald" icon={MapPin} />
            <SummaryCard label="Target achievement" value={`${totalTarget ? Math.round((totalAchieved / totalTarget) * 100) : 0}%`} sub="Across filtered projects" tone="amber" icon={TrendingUp} />
            <SummaryCard label="Active initiatives" value={String(filteredProjects.length)} sub="In current view" tone="rose" icon={BarChart3} />
          </>
        )}
        {tab === 'financial' && (
          <>
            <SummaryCard label="Total allocated" value={`$${(totalAllocated / 1000).toFixed(0)}k`} sub={`${filteredProjects.length} projects`} tone="sky" icon={Wallet} />
            <SummaryCard label="Total spent" value={`$${(totalSpent / 1000).toFixed(0)}k`} sub={`${totalAllocated ? Math.round((totalSpent / totalAllocated) * 100) : 0}% of allocated`} tone="amber" icon={TrendingUp} />
            <SummaryCard label="Remaining" value={`$${(totalRemaining / 1000).toFixed(0)}k`} sub="Available funds" tone="emerald" icon={CheckCircle2} />
            <SummaryCard label="Avg. burn rate" value={`${filteredProjects.length ? Math.round(totalSpent / filteredProjects.length / 1000) : 0}k`} sub="Per project" tone="rose" icon={BarChart3} />
          </>
        )}
        {tab === 'progress' && (
          <>
            <SummaryCard label="On track" value={String(milestoneSummary[0].value)} sub="Not delayed" tone="emerald" icon={CheckCircle2} />
            <SummaryCard label="Delayed" value={String(milestoneSummary[1].value)} sub="Past due tasks" tone="rose" icon={Clock3} />
            <SummaryCard label="Completed" value={String(milestoneSummary[2].value)} sub="Fully delivered" tone="sky" icon={TrendingUp} />
            <SummaryCard label="Avg. completion" value={`${progressData.length ? Math.round(progressData.reduce((s, d) => s + d.progress, 0) / progressData.length) : 0}%`} sub="Across portfolio" tone="amber" icon={BarChart3} />
          </>
        )}
        {tab === 'volunteer' && (
          <>
            <SummaryCard label="Active volunteers" value={String(totalVolunteers)} sub="Across projects" tone="sky" icon={Users} />
            <SummaryCard label="Hours logged" value={totalHours.toLocaleString()} sub="Total contributed" tone="emerald" icon={Clock3} />
            <SummaryCard label="Avg. per volunteer" value={`${totalVolunteers ? Math.round(totalHours / totalVolunteers) : 0}h`} sub="Per person" tone="amber" icon={TrendingUp} />
            <SummaryCard label="Projects staffed" value={String(filteredProjects.length)} sub="With volunteers" tone="rose" icon={BarChart3} />
          </>
        )}
      </div>

      {/* Report body */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-sky-50 p-2 text-sky-600">
              <TabIcon size={18} />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-950">{activeTab.label} Report</h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {filteredProjects.length} projects · Generated August 24, 2026
              </p>
            </div>
          </div>
        </div>

        {tab === 'impact' && (
          <div className="space-y-6">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={impactData} barGap={5}>
                  <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="4 4" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 12 }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 11, color: '#64748b' }} />
                  <Bar dataKey="target" name="Target" fill="#e2e8f0" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="achieved" name="Achieved" fill="#0ea5e9" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="py-3">Project</th>
                    <th className="py-3">Region</th>
                    <th className="py-3">Target</th>
                    <th className="py-3">Achieved</th>
                    <th className="py-3">Villages</th>
                    <th className="py-3">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {impactData.map((d, i) => {
                    const p = filteredProjects[i];
                    const pct = d.target ? Math.round((d.achieved / d.target) * 100) : 0;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="py-3 font-semibold text-slate-800">{p.name}</td>
                        <td className="py-3 text-xs text-slate-500">{d.location}</td>
                        <td className="py-3 text-xs text-slate-600">{d.target.toLocaleString()}</td>
                        <td className="py-3 text-xs font-bold text-slate-800">{d.achieved.toLocaleString()}</td>
                        <td className="py-3 text-xs text-slate-600">{d.villages}</td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <ProgressBar value={pct} />
                            <span className="text-xs font-bold text-slate-700">{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'financial' && (
          <div className="space-y-6">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financialData} barGap={5}>
                  <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="4 4" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 12 }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 11, color: '#64748b' }} />
                  <Bar dataKey="allocated" name="Allocated" fill="#0ea5e9" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="spent" name="Spent" fill="#f59e0b" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="remaining" name="Remaining" fill="#10b981" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="py-3">Project</th>
                    <th className="py-3">Allocated</th>
                    <th className="py-3">Spent</th>
                    <th className="py-3">Remaining</th>
                    <th className="py-3">Utilization</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {financialData.map((d, i) => {
                    const p = filteredProjects[i];
                    const pct = d.allocated ? Math.round((d.spent / d.allocated) * 100) : 0;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="py-3 font-semibold text-slate-800">{p.name}</td>
                        <td className="py-3 text-xs text-slate-600">${d.allocated.toLocaleString()}</td>
                        <td className="py-3 text-xs font-bold text-amber-600">${d.spent.toLocaleString()}</td>
                        <td className="py-3 text-xs font-bold text-emerald-600">${d.remaining.toLocaleString()}</td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <ProgressBar value={pct} color="bg-amber-500" />
                            <span className="text-xs font-bold text-slate-700">{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'progress' && (
          <div className="space-y-6">
            <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={progressData.map((d, i) => ({ name: `P${i + 1}`, progress: d.progress, complete: d.complete, remaining: d.total - d.complete }))}>
                    <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="4 4" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 12 }} />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 11, color: '#64748b' }} />
                    <Line type="monotone" dataKey="progress" name="Completion %" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="complete" name="Tasks done" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="relative h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={milestoneSummary} innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none">
                      {milestoneSummary.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <strong className="font-display text-2xl text-slate-950">{filteredProjects.length}</strong>
                  <span className="text-[11px] text-slate-400">projects</span>
                </div>
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {progressData.map(({ project, total, complete, inProgress, todo, progress, delayed }) => (
                <div key={project.id} className="p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-slate-900">{project.name}</h3>
                      <StatusBadge status={project.status} />
                      {delayed && (
                        <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600 ring-1 ring-inset ring-rose-600/20">
                          DELAYED
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-700">{progress}% complete</span>
                  </div>
                  <div className="mt-3">
                    <ProgressBar value={progress} color={progress === 100 ? 'bg-emerald-500' : delayed ? 'bg-rose-500' : 'bg-sky-500'} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-slate-400">
                    <span>Done: <strong className="text-emerald-600">{complete}</strong></span>
                    <span>In progress: <strong className="text-amber-600">{inProgress}</strong></span>
                    <span>To do: <strong className="text-slate-600">{todo}</strong></span>
                    <span>Total: <strong className="text-slate-600">{total}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'volunteer' && (
          <div className="space-y-6">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={volunteerData} barGap={5}>
                  <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="4 4" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 12, fontSize: 12 }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 11, color: '#64748b' }} />
                  <Bar dataKey="volunteers" name="Volunteers" fill="#0ea5e9" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="hours" name="Hours logged" fill="#10b981" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="py-3">Project</th>
                    <th className="py-3">Volunteers</th>
                    <th className="py-3">Hours logged</th>
                    <th className="py-3">Avg hours / volunteer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {volunteerData.map((d, i) => {
                    const p = filteredProjects[i];
                    const avg = d.volunteers ? Math.round(d.hours / d.volunteers) : 0;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="py-3 font-semibold text-slate-800">{p.name}</td>
                        <td className="py-3 text-xs font-bold text-sky-600">{d.volunteers}</td>
                        <td className="py-3 text-xs font-bold text-emerald-600">{d.hours.toLocaleString()}</td>
                        <td className="py-3 text-xs text-slate-600">{avg}h</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {filteredProjects.length === 0 && (
          <div className="py-12 text-center text-sm text-slate-400">No projects match the selected filters.</div>
        )}
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  sub,
  tone,
  icon: Icon,
}: {
  label: string;
  value: string;
  sub: string;
  tone: 'sky' | 'emerald' | 'amber' | 'rose';
  icon: typeof HeartHandshake;
}) {
  const tones = {
    sky: 'bg-sky-50 text-sky-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className={cn('rounded-xl p-2.5', tones[tone])}>
          <Icon size={18} />
        </span>
      </div>
      <strong className="mt-3 block font-display text-3xl font-bold tracking-tight text-slate-950">{value}</strong>
      <p className="mt-1 text-xs text-slate-400">{sub}</p>
    </div>
  );
}
