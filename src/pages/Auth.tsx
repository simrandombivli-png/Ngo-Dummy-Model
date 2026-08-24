import { HeartHandshake, ShieldCheck, Users, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Avatar } from '@/components/ui';
import { useApp, users } from '@/context/AppContext';

export default function Auth() {
  const { login } = useApp();
  return (
    <main className="relative flex min-h-screen overflow-hidden bg-[#f7fbfd]">
      <div className="hidden w-[47%] flex-col justify-between bg-slate-950 p-10 text-white lg:flex xl:p-14">
        <div className="relative z-10 flex items-center gap-3"><span className="rounded-xl bg-sky-500 p-2.5"><HeartHandshake size={22} /></span><span className="font-display text-lg font-bold tracking-tight">SEVAVARDHINI <span className="font-normal text-slate-500">/ NGO</span></span></div>
        <div className="relative z-10 max-w-md">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.22em] text-sky-400">Impact, organized</p>
          <h1 className="font-display text-5xl font-bold leading-[1.08] tracking-tight xl:text-6xl">Make every effort count.</h1>
          <p className="mt-6 text-base leading-7 text-slate-400">A clear, shared workspace for the people turning good intentions into measurable change.</p>
          <div className="mt-10 grid grid-cols-3 gap-5 border-t border-white/10 pt-6">
            {[['24', 'Active programs'], ['18.4k', 'People reached'], ['92%', 'On track']].map(([value, label]) => <div key={label}><p className="font-display text-2xl font-bold">{value}</p><p className="mt-1 text-xs text-slate-500">{label}</p></div>)}
          </div>
        </div>
        <div className="relative z-10 flex items-center gap-2 text-xs text-slate-500"><ShieldCheck size={15} className="text-emerald-400" /> Built for teams that care about outcomes.</div>
        <div className="absolute bottom-[-140px] left-[-100px] h-[420px] w-[420px] rounded-full border border-sky-400/10" /><div className="absolute right-[-180px] top-[20%] h-[480px] w-[480px] rounded-full border border-sky-400/10" />
      </div>
      <div className="flex flex-1 items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden"><span className="rounded-xl bg-sky-500 p-2.5 text-white"><HeartHandshake size={22} /></span><span className="font-display text-lg font-bold tracking-tight text-slate-950">SEVAVARDHINI <span className="font-normal text-slate-400">/ NGO</span></span></div>
          <div className="mb-9"><p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-sky-600">Welcome back</p><h2 className="font-display text-4xl font-bold tracking-tight text-slate-950">Choose your workspace</h2><p className="mt-3 text-sm leading-6 text-slate-500">Select a demo profile to explore the platform. No password required.</p></div>
          <div className="space-y-3">{users.map((user) => <button key={user.id} onClick={() => login(user)} className="group flex w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-lg"><Avatar name={user.name} color={user.avatarColor} size="lg" /><span className="flex-1"><strong className="block font-display text-base font-bold text-slate-900">{user.name}</strong><span className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500"><Users size={13} /> {user.role}</span></span><ArrowRight size={18} className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-sky-500" /></button>)}</div>
          <p className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-400"><CheckCircle2 size={14} className="text-emerald-500" /> Demo environment · Your data stays local</p>
        </div>
      </div>
    </main>
  );
}
