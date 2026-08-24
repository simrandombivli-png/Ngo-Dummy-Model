import { useMemo, useState } from 'react';
import { CalendarDays, Check, Circle, Filter, List, Lock, Plus, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import type { Priority, TaskStatus } from '@/types';
import { useApp } from '@/context/AppContext';
import { Avatar, Modal, PageHeader, StatusBadge, cn } from '@/components/ui';
import { users } from '@/data/mockData';
import { canCreateTask, canDeleteTask, canUpdateTaskStatus } from '@/lib/permissions';

const columns: Array<{ id: TaskStatus; label: string; color: string }> = [
  { id: 'todo', label: 'To do', color: 'bg-slate-400' },
  { id: 'in-progress', label: 'In progress', color: 'bg-amber-500' },
  { id: 'done', label: 'Completed', color: 'bg-emerald-500' },
];
const priorityStyles: Record<Priority, string> = {
  High: 'text-rose-600 bg-rose-50',
  Medium: 'text-amber-600 bg-amber-50',
  Low: 'text-slate-500 bg-slate-100',
};

export default function Tasks() {
  const { tasks, projects, updateTask, deleteTask, addTask, user } = useApp();
  const [view, setView] = useState<'board' | 'list'>('board');
  const [query, setQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    projectId: 'p1',
    title: '',
    description: '',
    priority: 'Medium' as Priority,
    status: 'todo' as TaskStatus,
    assignee: 'Priya Nair',
    dueDate: '2026-08-30',
  });

  const allowCreate = canCreateTask(user);
  const allowDelete = canDeleteTask(user);
  const isCoordinator = user?.role === 'Coordinator';

  const visible = useMemo(
    () =>
      tasks.filter((task) => {
        const matchesQuery = `${task.title} ${task.description} ${task.assignee}`
          .toLowerCase()
          .includes(query.toLowerCase());
        const matchesProject = projectFilter === 'all' || task.projectId === projectFilter;
        const matchesCoordinator = !isCoordinator || task.assignee === user?.name;
        return matchesQuery && matchesProject && matchesCoordinator;
      }),
    [tasks, query, projectFilter, isCoordinator, user],
  );

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.title.trim()) return;
    addTask(form);
    setModal(false);
    setForm({ ...form, title: '', description: '' });
  };

  const nextStatus = (status: TaskStatus): TaskStatus =>
    status === 'todo' ? 'in-progress' : status === 'in-progress' ? 'done' : 'todo';

  return (
    <>
      <PageHeader
        eyebrow="Execution board"
        title="Tasks"
        description={
          isCoordinator
            ? 'Your assigned tasks. Update status to keep delivery moving.'
            : 'Turn plans into progress. Keep priorities clear and make the next action obvious.'
        }
        action={
          allowCreate ? (
            <button onClick={() => setModal(true)} className="button-primary">
              <Plus size={17} /> Add task
            </button>
          ) : isCoordinator ? (
            <span className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-400">
              <Lock size={14} /> Status updates only
            </span>
          ) : (
            <span className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-400">
              <Lock size={14} /> Read-only access
            </span>
          )
        }
      />

      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks..."
            className="input pl-10"
          />
        </div>
        {!isCoordinator && (
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="input max-w-xs"
          >
            <option value="all">All projects</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        )}
        <div className="flex rounded-lg bg-slate-100 p-1">
          <button
            onClick={() => setView('board')}
            className={cn('rounded-md p-2 text-slate-400', view === 'board' && 'bg-white text-slate-900 shadow-sm')}
            aria-label="Board view"
          >
            <SlidersHorizontal size={16} />
          </button>
          <button
            onClick={() => setView('list')}
            className={cn('rounded-md p-2 text-slate-400', view === 'list' && 'bg-white text-slate-900 shadow-sm')}
            aria-label="List view"
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {view === 'board' ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {columns.map((column) => (
            <section key={column.id} className="min-h-[400px] rounded-2xl bg-slate-100/70 p-3">
              <div className="mb-4 flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <span className={cn('h-2 w-2 rounded-full', column.color)} />
                  <h2 className="font-display text-sm font-bold text-slate-800">{column.label}</h2>
                  <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-slate-400">
                    {visible.filter((task) => task.status === column.id).length}
                  </span>
                </div>
                <Filter size={15} className="text-slate-400" />
              </div>
              <div className="space-y-3">
                {visible
                  .filter((task) => task.status === column.id)
                  .map((task) => {
                    const canToggle = canUpdateTaskStatus(user, task);
                    return (
                      <article
                        key={task.id}
                        className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={cn(
                              'rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wide',
                              priorityStyles[task.priority],
                            )}
                          >
                            {task.priority}
                          </span>
                          {allowDelete && (
                            <button
                              onClick={() => deleteTask(task.id)}
                              aria-label={`Delete ${task.title}`}
                              className="text-slate-300 transition hover:text-rose-500"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                        <h3 className="mt-3 font-display text-sm font-bold leading-5 text-slate-900">{task.title}</h3>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-500">{task.description}</p>
                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                            <CalendarDays size={13} />
                            {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </div>
                          <button
                            onClick={() => canToggle && updateTask(task.id, { status: nextStatus(task.status) })}
                            disabled={!canToggle}
                            className={cn(
                              'flex items-center gap-1.5 text-[11px] font-bold',
                              canToggle
                                ? 'text-slate-500 hover:text-sky-600'
                                : 'cursor-not-allowed text-slate-300',
                            )}
                          >
                            <Avatar
                              name={task.assignee}
                              color={users.find((u) => u.name === task.assignee)?.avatarColor}
                              size="sm"
                            />
                            {task.assignee.split(' ')[0]}
                          </button>
                        </div>
                      </article>
                    );
                  })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-4">Task</th>
                  <th className="px-5 py-4">Project</th>
                  <th className="px-5 py-4">Priority</th>
                  <th className="px-5 py-4">Assignee</th>
                  <th className="px-5 py-4">Due date</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((task) => {
                  const canToggle = canUpdateTaskStatus(user, task);
                  return (
                    <tr key={task.id} className="text-sm hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() =>
                              canToggle &&
                              updateTask(task.id, { status: task.status === 'done' ? 'todo' : 'done' })
                            }
                            disabled={!canToggle}
                            className={cn(
                              'rounded-full',
                              canToggle
                                ? task.status === 'done'
                                  ? 'text-emerald-500'
                                  : 'text-slate-300 hover:text-sky-500'
                                : 'cursor-not-allowed text-slate-200',
                            )}
                          >
                            {task.status === 'done' ? <Check size={18} /> : <Circle size={18} />}
                          </button>
                          <span
                            className={cn(
                              'font-semibold text-slate-800',
                              task.status === 'done' && 'text-slate-400 line-through',
                            )}
                          >
                            {task.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {projects.find((p) => p.id === task.projectId)?.name}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            'rounded-md px-2 py-1 text-[10px] font-bold uppercase',
                            priorityStyles[task.priority],
                          )}
                        >
                          {task.priority}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <Avatar
                            name={task.assignee}
                            color={users.find((u) => u.name === task.assignee)?.avatarColor}
                            size="sm"
                          />
                          {task.assignee}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {new Date(task.dueDate).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={task.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {visible.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-16 text-center text-sm text-slate-500">
          {isCoordinator ? 'No tasks are assigned to you right now.' : 'No tasks match that search.'}
        </div>
      )}

      <Modal
        open={modal}
        title="Add a task"
        description="Give your team a clear, actionable next step."
        onClose={() => setModal(false)}
      >
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Task title</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input"
              placeholder="What needs to happen?"
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input min-h-20 resize-none"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Project</label>
              <select
                value={form.projectId}
                onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                className="input"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Assignee</label>
              <select
                value={form.assignee}
                onChange={(e) => setForm({ ...form, assignee: e.target.value })}
                className="input"
              >
                {users.filter((u) => u.role !== 'Admin').map((u) => (
                  <option key={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
                className="input"
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
            <div>
              <label className="label">Due date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="input"
              />
            </div>
          </div>
          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button className="button-primary">Add task</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
