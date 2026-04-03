'use client';

import { useEffect, useState, useCallback } from 'react';
import { Agent, Message, Ticket, KBArticle, EvoRecommendation, AgentRole } from '@/types';

// ── Role → accent color mapping ──────────────────────────────────────────────
const ROLE_COLORS: Record<AgentRole, { bg: string; border: string; badge: string; dot: string }> = {
  pm:         { bg: 'bg-violet-950', border: 'border-violet-700', badge: 'bg-violet-700 text-violet-100', dot: 'bg-violet-400' },
  architect:  { bg: 'bg-blue-950',   border: 'border-blue-700',   badge: 'bg-blue-700 text-blue-100',     dot: 'bg-blue-400' },
  frontend:   { bg: 'bg-cyan-950',   border: 'border-cyan-700',   badge: 'bg-cyan-700 text-cyan-100',     dot: 'bg-cyan-400' },
  backend:    { bg: 'bg-teal-950',   border: 'border-teal-700',   badge: 'bg-teal-700 text-teal-100',     dot: 'bg-teal-400' },
  fullstack:  { bg: 'bg-emerald-950',border: 'border-emerald-700',badge: 'bg-emerald-700 text-emerald-100', dot: 'bg-emerald-400' },
  devops:     { bg: 'bg-orange-950', border: 'border-orange-700', badge: 'bg-orange-700 text-orange-100', dot: 'bg-orange-400' },
  qa:         { bg: 'bg-yellow-950', border: 'border-yellow-700', badge: 'bg-yellow-700 text-yellow-100', dot: 'bg-yellow-400' },
  security:   { bg: 'bg-red-950',    border: 'border-red-700',    badge: 'bg-red-700 text-red-100',       dot: 'bg-red-400' },
  design:     { bg: 'bg-pink-950',   border: 'border-pink-700',   badge: 'bg-pink-700 text-pink-100',     dot: 'bg-pink-400' },
  docs:       { bg: 'bg-slate-800',  border: 'border-slate-600',  badge: 'bg-slate-600 text-slate-100',   dot: 'bg-slate-400' },
  analytics:  { bg: 'bg-indigo-950', border: 'border-indigo-700', badge: 'bg-indigo-700 text-indigo-100', dot: 'bg-indigo-400' },
  growth:     { bg: 'bg-lime-950',   border: 'border-lime-700',   badge: 'bg-lime-700 text-lime-100',     dot: 'bg-lime-400' },
  evo:        { bg: 'bg-fuchsia-950',border: 'border-fuchsia-600',badge: 'bg-fuchsia-700 text-fuchsia-100', dot: 'bg-fuchsia-400' },
};

const STATUS_CONFIG = {
  idle:    { label: 'Idle',    color: 'text-zinc-400', ring: 'bg-zinc-500' },
  working: { label: 'Working', color: 'text-emerald-400', ring: 'bg-emerald-400' },
  waiting: { label: 'Waiting', color: 'text-yellow-400', ring: 'bg-yellow-400' },
  error:   { label: 'Error',   color: 'text-red-400',  ring: 'bg-red-500' },
};

const PRIORITY_COLORS = {
  low:      'text-zinc-400',
  medium:   'text-blue-400',
  high:     'text-orange-400',
  critical: 'text-red-400',
};

const TICKET_COLS: { key: Ticket['status']; label: string }[] = [
  { key: 'backlog',     label: 'Backlog' },
  { key: 'in-progress', label: 'In Progress' },
  { key: 'review',      label: 'Review' },
  { key: 'testing',     label: 'Testing' },
  { key: 'done',        label: 'Done' },
];

function relativeTime(date: Date | string): string {
  const ms = Date.now() - new Date(date).getTime();
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}

// ── Agent Card ────────────────────────────────────────────────────────────────
function AgentCard({ agent }: { agent: Agent }) {
  const c = ROLE_COLORS[agent.role];
  const s = STATUS_CONFIG[agent.status];
  return (
    <div className={`rounded-lg border ${c.bg} ${c.border} p-3 flex flex-col gap-2 min-h-[120px]`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${c.badge}`}>
          {agent.role}
        </span>
        <span className="flex items-center gap-1.5">
          <span className={`inline-block w-2 h-2 rounded-full ${s.ring} ${agent.status === 'working' ? 'animate-pulse' : ''}`} />
          <span className={`text-xs ${s.color}`}>{s.label}</span>
        </span>
      </div>
      <div className="text-sm font-semibold text-zinc-100 leading-tight">{agent.name}</div>
      {agent.currentTask && (
        <div className="text-xs text-zinc-400 truncate" title={agent.currentTask}>
          ↳ {agent.currentTask}
        </div>
      )}
      <div className="mt-auto flex items-center justify-between text-[10px] text-zinc-500 pt-1 border-t border-zinc-800">
        <span>{agent.messagesProcessed} msgs</span>
        <span>{agent.tasksCompleted} done</span>
        <span>{relativeTime(agent.lastActive)}</span>
      </div>
    </div>
  );
}

// ── Message Row ───────────────────────────────────────────────────────────────
const TYPE_ICONS: Record<Message['type'], string> = {
  'task-assignment':    '📋',
  'status-update':      '📡',
  'question':           '❓',
  'issue':              '⚠️',
  'completion':         '✅',
  'evo-recommendation': '🔄',
};

function MessageRow({ msg }: { msg: Message }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div
      className="border-b border-zinc-800 py-2 px-3 cursor-pointer hover:bg-zinc-800/50 transition-colors"
      onClick={() => setExpanded((x) => !x)}
    >
      <div className="flex items-center gap-2 text-xs">
        <span className="font-mono">{TYPE_ICONS[msg.type]}</span>
        <span className={`font-mono font-semibold ${ROLE_COLORS[msg.from].dot.replace('bg-', 'text-')}`}>
          {msg.from}
        </span>
        <span className="text-zinc-500">→</span>
        <span className={`font-mono font-semibold ${msg.to !== 'human' && msg.to !== 'all' ? ROLE_COLORS[msg.to as AgentRole]?.dot.replace('bg-', 'text-') : 'text-zinc-300'}`}>
          {msg.to}
        </span>
        <span className="flex-1 truncate text-zinc-200 ml-1">{msg.subject}</span>
        <span className={`shrink-0 uppercase text-[10px] font-bold ${PRIORITY_COLORS[msg.priority]}`}>
          {msg.priority}
        </span>
        <span className="shrink-0 text-zinc-500">{relativeTime(msg.timestamp)}</span>
      </div>
      {expanded && (
        <div className="mt-2 text-xs text-zinc-400 leading-relaxed pl-6 pr-2">
          {msg.body}
          {msg.kbRefs && msg.kbRefs.length > 0 && (
            <div className="mt-1 flex gap-1">
              {msg.kbRefs.map((r) => (
                <span key={r} className="bg-zinc-700 text-zinc-300 px-1.5 py-0.5 rounded font-mono text-[10px]">{r}</span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Ticket Card ───────────────────────────────────────────────────────────────
function TicketCard({ ticket }: { ticket: Ticket }) {
  const c = ROLE_COLORS[ticket.assignedTo];
  return (
    <div className="bg-zinc-800 border border-zinc-700 rounded p-2.5 text-xs space-y-1.5">
      <div className="flex items-center justify-between gap-1">
        <span className="font-mono text-zinc-500 text-[10px]">{ticket.id}</span>
        <span className={`uppercase text-[10px] font-bold ${PRIORITY_COLORS[ticket.priority]}`}>
          {ticket.priority}
        </span>
      </div>
      <div className="text-zinc-100 font-medium leading-tight">{ticket.title}</div>
      <div className="flex items-center gap-1">
        <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${c.badge}`}>{ticket.assignedTo}</span>
        <span className="text-zinc-500 text-[10px]">{relativeTime(ticket.updatedAt)}</span>
      </div>
    </div>
  );
}

// ── EVO Panel ─────────────────────────────────────────────────────────────────
function EvoPanel({
  recs,
  onAction,
}: {
  recs: EvoRecommendation[];
  onAction: (id: string, status: 'approved' | 'rejected') => void;
}) {
  return (
    <div className="space-y-2">
      {recs.length === 0 && (
        <p className="text-xs text-zinc-500 px-1">No pending recommendations.</p>
      )}
      {recs.map((r) => (
        <div key={r.id} className="bg-fuchsia-950 border border-fuchsia-700 rounded-lg p-3 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[10px] font-mono text-fuchsia-400">{r.id}</span>
              <div className="text-xs font-semibold text-zinc-100 leading-tight mt-0.5">{r.title}</div>
            </div>
            <span className={`shrink-0 text-[10px] font-bold uppercase ${r.impact === 'high' ? 'text-orange-400' : r.impact === 'medium' ? 'text-blue-400' : 'text-zinc-400'}`}>
              {r.impact}
            </span>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">{r.description}</p>
          {r.status === 'proposed' && (
            <div className="flex gap-2 pt-1">
              <button
                className="flex-1 text-xs bg-emerald-700 hover:bg-emerald-600 text-emerald-100 py-1 rounded transition-colors"
                onClick={() => onAction(r.id, 'approved')}
              >
                Approve
              </button>
              <button
                className="flex-1 text-xs bg-red-900 hover:bg-red-800 text-red-200 py-1 rounded transition-colors"
                onClick={() => onAction(r.id, 'rejected')}
              >
                Reject
              </button>
            </div>
          )}
          {r.status !== 'proposed' && (
            <div className={`text-[10px] font-bold uppercase ${r.status === 'approved' ? 'text-emerald-400' : 'text-red-400'}`}>
              {r.status}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ── Dashboard Page ────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [kbArticles, setKBArticles] = useState<KBArticle[]>([]);
  const [evoRecs, setEvoRecs] = useState<EvoRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [simRunning, setSimRunning] = useState(false);
  const [simToggling, setSimToggling] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [a, m, kb, e, sim] = await Promise.all([
        fetch('/api/agents').then((r) => r.json()),
        fetch('/api/messages').then((r) => r.json()),
        fetch('/api/knowledge-base').then((r) => r.json()),
        fetch('/api/evo').then((r) => r.json()),
        fetch('/api/simulator').then((r) => r.json()),
      ]);
      setAgents(a);
      setMessages(m);
      setKBArticles(kb);
      setEvoRecs(e);
      setSimRunning(sim.running);
      setLastRefresh(new Date());
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleSimulator = useCallback(async () => {
    setSimToggling(true);
    try {
      const res = await fetch('/api/simulator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: simRunning ? 'stop' : 'start' }),
      });
      const data = await res.json();
      setSimRunning(data.running);
    } finally {
      setSimToggling(false);
    }
  }, [simRunning]);

  // Fetch tickets separately (no route yet — derive from messages for now)
  const fetchTickets = useCallback(async () => {
    // Tickets are seeded server-side; expose via a simple route if needed.
    // For now we approximate from the store via a dedicated endpoint.
    try {
      const res = await fetch('/api/tickets').then((r) => (r.ok ? r.json() : []));
      setTickets(res);
    } catch {
      // Tickets route not yet wired — use empty
    }
  }, []);

  useEffect(() => {
    fetchAll();
    fetchTickets();
    const interval = setInterval(() => {
      fetchAll();
      fetchTickets();
    }, 10_000);
    return () => clearInterval(interval);
  }, [fetchAll, fetchTickets]);

  const handleEvoAction = async (id: string, status: 'approved' | 'rejected') => {
    await fetch('/api/evo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    setEvoRecs((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  const workingCount = agents.filter((a) => a.status === 'working').length;
  const idleCount = agents.filter((a) => a.status === 'idle').length;
  const errorCount = agents.filter((a) => a.status === 'error').length;
  const proposedEvo = evoRecs.filter((r) => r.status === 'proposed').length;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-screen-2xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded bg-violet-600 flex items-center justify-center text-sm font-bold">A</div>
            <span className="font-semibold text-sm tracking-tight">AI Dev Studio</span>
            <span className="text-zinc-600 text-xs font-mono">v0.1</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-zinc-400">
            <span className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full bg-emerald-400 ${workingCount > 0 ? 'animate-pulse' : ''}`} />
              {workingCount} working
            </span>
            <span>{idleCount} idle</span>
            {errorCount > 0 && <span className="text-red-400">{errorCount} error</span>}
            {proposedEvo > 0 && (
              <span className="text-fuchsia-400 font-semibold">{proposedEvo} EVO pending</span>
            )}
            <span className="text-zinc-600">↻ {relativeTime(lastRefresh)}</span>
            <button
              onClick={toggleSimulator}
              disabled={simToggling}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors disabled:opacity-50 ${
                simRunning
                  ? 'bg-red-900 hover:bg-red-800 text-red-200 border border-red-700'
                  : 'bg-emerald-800 hover:bg-emerald-700 text-emerald-100 border border-emerald-600'
              }`}
            >
              {simToggling ? '...' : simRunning ? 'Stop Simulation' : 'Start Simulation'}
            </button>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-zinc-500 text-sm animate-pulse">Connecting to studio...</div>
        </div>
      ) : (
        <main className="max-w-screen-2xl mx-auto px-6 py-6 space-y-8">

          {/* ── Agent Grid ───────────────────────────────────────────────── */}
          <section>
            <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3">
              Agents — {agents.length}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-3">
              {agents.map((a) => (
                <AgentCard key={a.id} agent={a} />
              ))}
            </div>
          </section>

          {/* ── Main 3-column layout ─────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Message Feed — 2 cols */}
            <section className="lg:col-span-2">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                  Message Feed — {messages.length}
                </h2>
                <span className="text-[10px] text-zinc-600">click to expand</span>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden max-h-[420px] overflow-y-auto">
                {messages.length === 0 && (
                  <p className="text-zinc-500 text-xs p-4">No messages yet.</p>
                )}
                {messages.map((m) => (
                  <MessageRow key={m.id} msg={m} />
                ))}
              </div>
            </section>

            {/* Right column: KB + EVO */}
            <section className="space-y-6">
              {/* KB Articles */}
              <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3">
                  Knowledge Base — {kbArticles.length} articles
                </h2>
                <div className="space-y-2">
                  {kbArticles.map((kb) => (
                    <div
                      key={kb.id}
                      className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-zinc-500">{kb.id}</span>
                        <span className="text-[10px] bg-zinc-700 text-zinc-300 px-1.5 py-0.5 rounded uppercase">
                          {kb.category}
                        </span>
                      </div>
                      <div className="text-xs font-medium text-zinc-200 leading-tight">{kb.title}</div>
                      <div className="text-[10px] text-zinc-500">by {kb.createdBy} · {relativeTime(kb.createdAt)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* EVO Recommendations */}
              <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3">
                  EVO Recommendations
                </h2>
                <EvoPanel recs={evoRecs} onAction={handleEvoAction} />
              </div>
            </section>
          </div>

          {/* ── Ticket Board ─────────────────────────────────────────────── */}
          {tickets.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-3">
                Ticket Board — {tickets.length} tickets
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {TICKET_COLS.map(({ key, label }) => {
                  const col = tickets.filter((t) => t.status === key);
                  return (
                    <div key={key} className="bg-zinc-900 border border-zinc-800 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-zinc-300">{label}</span>
                        <span className="text-[10px] text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded-full">
                          {col.length}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {col.map((t) => (
                          <TicketCard key={t.id} ticket={t} />
                        ))}
                        {col.length === 0 && (
                          <p className="text-[10px] text-zinc-700 text-center py-4">—</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      )}
    </div>
  );
}
