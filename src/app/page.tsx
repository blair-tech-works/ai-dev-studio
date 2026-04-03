import Link from 'next/link';

const AGENTS = [
  { role: 'pm',        label: 'PM',        color: 'bg-violet-700' },
  { role: 'architect', label: 'Architect',  color: 'bg-blue-700' },
  { role: 'frontend',  label: 'Frontend',   color: 'bg-cyan-700' },
  { role: 'backend',   label: 'Backend',    color: 'bg-teal-700' },
  { role: 'fullstack', label: 'Fullstack',  color: 'bg-emerald-700' },
  { role: 'devops',    label: 'DevOps',     color: 'bg-orange-700' },
  { role: 'qa',        label: 'QA',         color: 'bg-yellow-700' },
  { role: 'security',  label: 'Security',   color: 'bg-red-700' },
  { role: 'design',    label: 'Design',     color: 'bg-pink-700' },
  { role: 'docs',      label: 'Docs',       color: 'bg-slate-600' },
  { role: 'analytics', label: 'Analytics',  color: 'bg-indigo-700' },
  { role: 'growth',    label: 'Growth',     color: 'bg-lime-700' },
  { role: 'evo',       label: 'EVO',        color: 'bg-fuchsia-700' },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Nav */}
      <header className="border-b border-zinc-800 px-8 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded bg-violet-600 flex items-center justify-center text-sm font-bold">A</div>
          <span className="font-semibold text-sm tracking-tight">AI Dev Studio</span>
          <span className="text-zinc-600 text-xs font-mono">v0.1</span>
        </div>
        <Link
          href="/dashboard"
          className="text-xs font-semibold text-zinc-300 hover:text-zinc-100 transition-colors"
        >
          Dashboard →
        </Link>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="space-y-3">
            <p className="text-xs font-mono uppercase tracking-widest text-violet-400">Multi-agent orchestration</p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-100 leading-tight">
              Your entire dev team,<br />running as agents
            </h1>
            <p className="text-zinc-400 text-lg leading-relaxed max-w-xl mx-auto">
              AI Dev Studio orchestrates 13 specialised agents — from PM to security to process evolution —
              coordinating work through a shared message bus, knowledge base, and ticket board.
            </p>
          </div>

          {/* Agent pill grid */}
          <div className="flex flex-wrap gap-2 justify-center">
            {AGENTS.map((a) => (
              <span
                key={a.role}
                className={`${a.color} text-white text-xs font-semibold px-3 py-1 rounded-full`}
              >
                {a.label}
              </span>
            ))}
          </div>

          {/* Feature list */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            {[
              { title: 'Message Bus', desc: 'Agents communicate via typed messages with priorities, KB refs, and ticket links.' },
              { title: 'Knowledge Base', desc: 'KB-REF annotations link code directly to SOPs, best practices, and architecture decisions.' },
              { title: 'Process Evolution', desc: 'The EVO agent reviews all artifacts and proposes workflow improvements for human approval.' },
            ].map((f) => (
              <div key={f.title} className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 space-y-1.5">
                <div className="text-sm font-semibold text-zinc-100">{f.title}</div>
                <p className="text-xs text-zinc-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          <Link
            href="/dashboard"
            className="inline-block bg-violet-600 hover:bg-violet-500 text-white font-semibold px-8 py-3 rounded-lg transition-colors text-sm"
          >
            Open Dashboard
          </Link>
        </div>
      </main>

      <footer className="border-t border-zinc-800 px-8 h-12 flex items-center justify-center text-xs text-zinc-600">
        AI Dev Studio — multi-agent orchestration platform
      </footer>
    </div>
  );
}
