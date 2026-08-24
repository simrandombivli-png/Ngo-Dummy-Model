import { useMemo, useState } from 'react';
import { CalendarDays, Edit3, FolderKanban, Lock, MapPin, MoreHorizontal, Plus, Search, Trash2, X } from 'lucide-react';
import type { Project } from '@/types';
import { useApp } from '@/context/AppContext';
import { Avatar, Modal, PageHeader, StatusBadge } from '@/components/ui';
import { users } from '@/data/mockData';
import { canCreateProject, canDeleteProject, canEditProject } from '@/lib/permissions';

const emptyProject: Omit<Project, 'id'> = {
  name: '',
  description: '',
  coordinator: 'Priya Nair',
  startDate: '2026-05-01',
  endDate: '2026-12-31',
  budget: 100000,
  location: '',
  status: 'planning',
};

export default function Projects() {
  const { projects, addProject, updateProject, deleteProject, user } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);
  const [form, setForm] = useState<Omit<Project, 'id'>>(emptyProject);

  const allowCreate = canCreateProject(user);
  const allowEdit = canEditProject(user);
  const allowDelete = canDeleteProject(user);

  const visible = useMemo(
    () =>
      projects.filter((project) => {
        const matchesQuery = `${project.name} ${project.location} ${project.coordinator}`
          .toLowerCase()
          .includes(query.toLowerCase());
        return matchesQuery && (filter === 'all' || project.status === filter);
      }),
    [projects, query, filter],
  );

  const openAdd = () => {
    if (!allowCreate) return;
    setForm(emptyProject);
    setSelected(null);
    setModal('add');
  };
  const openEdit = (project: Project) => {
    if (!allowEdit) return;
    setForm({ ...project });
    setSelected(project);
    setModal('edit');
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    if (modal === 'edit' && selected) updateProject(selected.id, form);
    else addProject(form);
    setModal(null);
  };
  const setField = (key: keyof Omit<Project, 'id'>, value: string | number) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <>
      <PageHeader
        eyebrow="Program portfolio"
        title="Projects"
        description="Keep every initiative moving with a shared view of scope, owners, and deadlines."
        action={
          allowCreate ? (
            <button onClick={openAdd} className="button-primary">
              <Plus size={17} /> New project
            </button>
          ) : !allowEdit ? (
            <span className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-400">
              <Lock size={14} /> Read-only access
            </span>
          ) : null
        }
      />

      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, locations, coordinators..."
            className="input pl-10"
          />
        </div>
        <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-0">
          {['all', 'active', 'planning', 'completed', 'on-hold'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold capitalize transition ${
                filter === status ? 'bg-slate-950 text-white' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {status.replace('-', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-2">
        {visible.map((project) => {
          const coordinator = users.find((u) => u.name === project.coordinator);
          return (
            <article
              key={project.id}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="rounded-xl bg-sky-50 p-2.5 text-sky-600">
                    <FolderKanban size={20} />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-950">{project.name}</h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin size={13} /> {project.location}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={project.status} />
                  <button
                    aria-label="Project actions"
                    className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-100 hover:text-slate-600"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                </div>
              </div>

              <p className="mt-5 line-clamp-2 text-sm leading-6 text-slate-500">{project.description}</p>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
                <div>
                  <p className="mb-1 text-slate-400">Coordinator</p>
                  <div className="flex items-center gap-2 font-semibold text-slate-700">
                    <Avatar name={project.coordinator} color={coordinator?.avatarColor} size="sm" />
                    {project.coordinator}
                  </div>
                </div>
                <div>
                  <p className="mb-1 text-slate-400">Timeline</p>
                  <p className="flex items-center gap-1.5 font-semibold text-slate-700">
                    <CalendarDays size={14} className="text-sky-500" />
                    {new Date(project.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} —{' '}
                    {new Date(project.endDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">
                  ${project.budget.toLocaleString()} <span className="font-normal text-slate-400">budget</span>
                </span>
                <div className="flex gap-1">
                  {allowEdit && (
                    <button
                      onClick={() => openEdit(project)}
                      className="icon-button text-slate-400 hover:text-sky-600"
                      aria-label={`Edit ${project.name}`}
                    >
                      <Edit3 size={15} />
                    </button>
                  )}
                  {allowDelete && (
                    <button
                      onClick={() => deleteProject(project.id)}
                      className="icon-button text-slate-400 hover:text-rose-600"
                      aria-label={`Delete ${project.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {visible.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-16 text-center text-sm text-slate-500">
          No projects match that search.
        </div>
      )}

      <Modal
        open={modal !== null}
        title={modal === 'edit' ? 'Edit project' : 'Create a project'}
        description="Set the essentials so your team knows what good looks like."
        onClose={() => setModal(null)}
      >
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Project name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              className="input"
              placeholder="e.g. Community Garden"
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              required
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              className="input min-h-24 resize-none"
              placeholder="What will this project achieve?"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Coordinator</label>
              <select
                value={form.coordinator}
                onChange={(e) => setField('coordinator', e.target.value)}
                className="input"
              >
                {users.filter((u) => u.role !== 'Admin').map((u) => (
                  <option key={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Location</label>
              <input
                required
                value={form.location}
                onChange={(e) => setField('location', e.target.value)}
                className="input"
                placeholder="Region or city"
              />
            </div>
            <div>
              <label className="label">Start date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setField('startDate', e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="label">End date</label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setField('endDate', e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="label">Budget</label>
              <input
                type="number"
                min="0"
                value={form.budget}
                onChange={(e) => setField('budget', Number(e.target.value))}
                className="input"
              />
            </div>
            <div>
              <label className="label">Status</label>
              <select
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
                className="input"
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="on-hold">On hold</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button type="button" onClick={() => setModal(null)} className="button-secondary">
              <X size={15} /> Cancel
            </button>
            <button className="button-primary">{modal === 'edit' ? 'Save changes' : 'Create project'}</button>
          </div>
        </form>
      </Modal>
    </>
  );
}
