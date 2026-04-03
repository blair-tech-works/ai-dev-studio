import { StudioState, Agent, Message, Ticket, KBArticle, EvoRecommendation, AgentRole } from '@/types';
import { AGENT_CONFIGS } from '@/lib/agents/config';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function seedAgents(): Agent[] {
  return (Object.keys(AGENT_CONFIGS) as AgentRole[]).map((role, i) => ({
    id: `agent-${role}`,
    ...AGENT_CONFIGS[role],
    status: 'idle' as const,
    lastActive: new Date(Date.now() - i * 60_000),
    messagesProcessed: Math.floor(Math.random() * 20),
    tasksCompleted: Math.floor(Math.random() * 8),
  }));
}

function seedMessages(): Message[] {
  const now = Date.now();
  return [
    {
      id: 'msg-001',
      from: 'pm',
      to: 'architect',
      type: 'task-assignment',
      subject: 'Design the message-bus module',
      body: 'We need a reliable async message-bus for inter-agent communication. Please draft an ADR covering transport options (in-memory, Redis, NATS) and recommend one. Target: EOD today.',
      timestamp: new Date(now - 18 * 60_000),
      priority: 'high',
      relatedTicket: 'TICKET-001',
      kbRefs: ['KB-001'],
    },
    {
      id: 'msg-002',
      from: 'pm',
      to: 'frontend',
      type: 'task-assignment',
      subject: 'Build dashboard agent-status grid',
      body: 'Create the 13-agent status grid component per the Figma spec. Each card should show: role badge, status indicator, current task, and message count. Use the design system tokens.',
      timestamp: new Date(now - 15 * 60_000),
      priority: 'high',
      relatedTicket: 'TICKET-002',
      kbRefs: [],
    },
    {
      id: 'msg-003',
      from: 'architect',
      to: 'pm',
      type: 'status-update',
      subject: 'Re: Design the message-bus module',
      body: 'Starting the ADR now. Initial lean is toward an in-memory event emitter for MVP (zero infra overhead), with a Redis adapter interface for prod scale. Will share draft in ~2h.',
      timestamp: new Date(now - 14 * 60_000),
      priority: 'medium',
      relatedTicket: 'TICKET-001',
      kbRefs: [],
    },
    {
      id: 'msg-004',
      from: 'pm',
      to: 'qa',
      type: 'task-assignment',
      subject: 'Define test strategy for agent orchestration',
      body: 'We need unit tests for the message-bus and integration tests that simulate a full PM→Dev→QA ticket flow. Please scope out a test plan and open sub-tickets.',
      timestamp: new Date(now - 12 * 60_000),
      priority: 'medium',
      relatedTicket: 'TICKET-003',
      kbRefs: ['KB-002'],
    },
    {
      id: 'msg-005',
      from: 'evo',
      to: 'pm',
      type: 'evo-recommendation',
      subject: 'Recommendation: Add structured logging to all API routes',
      body: 'Observed that current API routes lack structured logging. Recommend adding a pino logger middleware to all /api/* routes. Low-effort, high-impact for observability. Flagging for your approval before I draft the implementation ticket.',
      timestamp: new Date(now - 8 * 60_000),
      priority: 'medium',
      kbRefs: ['KB-003'],
    },
    {
      id: 'msg-006',
      from: 'security',
      to: 'pm',
      type: 'issue',
      subject: 'API routes missing auth — needs immediate attention',
      body: 'Current /api/* routes have no authentication layer. Before we wire up the actual Claude orchestration, we need to add at minimum an API key check or session guard. I can implement this — assigning myself a spike ticket.',
      timestamp: new Date(now - 5 * 60_000),
      priority: 'critical',
      kbRefs: [],
    },
    {
      id: 'msg-007',
      from: 'pm',
      to: 'all',
      type: 'status-update',
      subject: 'Sprint kickoff — AI Dev Studio v0.1',
      body: 'Welcome to Sprint 1. Our goal this sprint: functional message-bus, agent state management, and a live dashboard. Tickets are in the backlog — each agent pick up your assigned items. EVO will monitor and suggest process improvements as we go. Let\'s build.',
      timestamp: new Date(now - 2 * 60_000),
      priority: 'high',
      kbRefs: [],
    },
  ];
}

function seedTickets(): Ticket[] {
  const now = Date.now();
  return [
    {
      id: 'TICKET-001',
      title: 'Design message-bus ADR',
      description: 'Architectural Decision Record for the inter-agent message transport layer.',
      assignedTo: 'architect',
      createdBy: 'pm',
      status: 'in-progress',
      priority: 'high',
      kbRefs: ['KB-001'],
      messages: ['msg-001', 'msg-003'],
      createdAt: new Date(now - 20 * 60_000),
      updatedAt: new Date(now - 14 * 60_000),
    },
    {
      id: 'TICKET-002',
      title: 'Dashboard agent-status grid component',
      description: 'Build the 13-agent status grid for the monitoring dashboard.',
      assignedTo: 'frontend',
      createdBy: 'pm',
      status: 'in-progress',
      priority: 'high',
      kbRefs: [],
      messages: ['msg-002'],
      createdAt: new Date(now - 20 * 60_000),
      updatedAt: new Date(now - 15 * 60_000),
    },
    {
      id: 'TICKET-003',
      title: 'Test plan: agent orchestration',
      description: 'Define unit + integration test strategy for message-bus and ticket flows.',
      assignedTo: 'qa',
      createdBy: 'pm',
      status: 'backlog',
      priority: 'medium',
      kbRefs: ['KB-002'],
      messages: ['msg-004'],
      createdAt: new Date(now - 18 * 60_000),
      updatedAt: new Date(now - 12 * 60_000),
    },
    {
      id: 'TICKET-004',
      title: 'API auth layer spike',
      description: 'Add API key or session authentication to all /api/* routes.',
      assignedTo: 'security',
      createdBy: 'security',
      status: 'backlog',
      priority: 'critical',
      kbRefs: [],
      messages: ['msg-006'],
      createdAt: new Date(now - 5 * 60_000),
      updatedAt: new Date(now - 5 * 60_000),
    },
    {
      id: 'TICKET-005',
      title: 'Implement in-memory message-bus',
      description: 'Build the event-emitter based message-bus following the ADR decision.',
      assignedTo: 'backend',
      createdBy: 'architect',
      status: 'backlog',
      priority: 'high',
      kbRefs: ['KB-001'],
      messages: [],
      createdAt: new Date(now - 10 * 60_000),
      updatedAt: new Date(now - 10 * 60_000),
    },
    {
      id: 'TICKET-006',
      title: 'KB-REF annotation system',
      description: 'Implement the KB-REF comment system for linking code to knowledge base articles.',
      assignedTo: 'docs',
      createdBy: 'pm',
      status: 'backlog',
      priority: 'medium',
      kbRefs: ['KB-003'],
      messages: [],
      createdAt: new Date(now - 8 * 60_000),
      updatedAt: new Date(now - 8 * 60_000),
    },
  ];
}

function seedKBArticles(): KBArticle[] {
  const now = Date.now();
  return [
    {
      id: 'KB-001',
      title: 'Message-Bus Architecture Decisions',
      category: 'architecture',
      content: 'This article documents the decision to use an in-memory EventEmitter for the MVP message-bus, with a pluggable adapter interface for Redis/NATS in production. See ADR-001.',
      refs: ['src/lib/message-bus/index.ts'],
      createdBy: 'architect',
      createdAt: new Date(now - 16 * 60_000),
      updatedAt: new Date(now - 16 * 60_000),
    },
    {
      id: 'KB-002',
      title: 'Testing Standards for Agent Orchestration',
      category: 'sop',
      content: 'All agent interactions must be covered by integration tests that simulate real message flows. Unit tests cover individual agent logic in isolation. Use vitest for both.',
      refs: ['src/tests/'],
      createdBy: 'qa',
      createdAt: new Date(now - 11 * 60_000),
      updatedAt: new Date(now - 11 * 60_000),
    },
    {
      id: 'KB-003',
      title: 'Observability & Logging Best Practices',
      category: 'best-practice',
      content: 'Use structured JSON logging (pino) on all server-side paths. Include: timestamp, agent_id, message_id, ticket_id, and duration_ms on every log entry. Ship logs to your configured sink.',
      refs: [],
      createdBy: 'evo',
      createdAt: new Date(now - 7 * 60_000),
      updatedAt: new Date(now - 7 * 60_000),
    },
    {
      id: 'KB-004',
      title: 'Deployment SOP — Production Releases',
      category: 'sop',
      content: 'Production deploys require: (1) all CI checks green, (2) QA sign-off on staging, (3) security review if auth or data-access changed, (4) rollback plan documented, (5) devops on-call notified. Blue-green deploys preferred; canary for high-risk changes.',
      refs: ['src/app/api/', '.github/workflows/'],
      createdBy: 'devops',
      createdAt: new Date(now - 30 * 60_000),
      updatedAt: new Date(now - 30 * 60_000),
    },
    {
      id: 'KB-005',
      title: 'Code Review Best Practices',
      category: 'best-practice',
      content: 'All PRs require at least one approving review. Reviewers check: correctness, test coverage, security implications, and adherence to architecture patterns. PRs should be scoped to a single concern. Link the relevant ticket. Tag architect for API contract changes.',
      refs: [],
      createdBy: 'architect',
      createdAt: new Date(now - 25 * 60_000),
      updatedAt: new Date(now - 25 * 60_000),
    },
    {
      id: 'KB-006',
      title: 'Security Guidelines — API & Auth',
      category: 'sop',
      content: 'All /api/* routes must authenticate via API key (header: X-API-Key) or session cookie. Never log secrets or PII. Validate and sanitize all user input at the boundary. Use parameterized queries. Run dependency audits weekly. OWASP Top 10 checklist required before any auth-touching PR.',
      refs: ['src/app/api/'],
      createdBy: 'security',
      createdAt: new Date(now - 20 * 60_000),
      updatedAt: new Date(now - 20 * 60_000),
    },
    {
      id: 'KB-007',
      title: 'Incident Response Process',
      category: 'incident',
      content: 'P0/P1 incidents: page on-call immediately, open a war-room channel, assign incident commander. Within 1h: root cause hypothesis. Within 4h: mitigation or rollback. Post-mortem required within 48h. Document timeline, impact, root cause, and action items in this KB.',
      refs: [],
      createdBy: 'devops',
      createdAt: new Date(now - 45 * 60_000),
      updatedAt: new Date(now - 45 * 60_000),
    },
  ];
}

function seedEvoRecommendations(): EvoRecommendation[] {
  const now = Date.now();
  return [
    {
      id: 'EVO-001',
      title: 'Add structured logging to all API routes',
      description: 'Current API routes lack structured logging. Adding pino middleware would enable real-time observability, error tracing, and performance monitoring with minimal code changes.',
      impact: 'high',
      requiresHumanApproval: true,
      status: 'proposed',
      createdAt: new Date(now - 8 * 60_000),
    },
    {
      id: 'EVO-002',
      title: 'Automate KB-REF validation in CI',
      description: 'Add a CI step that scans code for KB-REF comments and validates they reference existing KB articles. Prevents stale references from accumulating.',
      impact: 'medium',
      requiresHumanApproval: true,
      status: 'proposed',
      createdAt: new Date(now - 3 * 60_000),
    },
  ];
}

// Singleton state (in-memory for MVP)
let state: StudioState = {
  agents: seedAgents(),
  messages: seedMessages(),
  tickets: seedTickets(),
  kbArticles: seedKBArticles(),
  evoRecommendations: seedEvoRecommendations(),
};

export function getState(): StudioState {
  return state;
}

export function getAgents(): Agent[] {
  return state.agents;
}

export function getMessages(): Message[] {
  return state.messages;
}

export function getTickets(): Ticket[] {
  return state.tickets;
}

export function getKBArticles(): KBArticle[] {
  return state.kbArticles;
}

export function getEvoRecommendations(): EvoRecommendation[] {
  return state.evoRecommendations;
}

export function updateAgentStatus(
  agentId: string,
  update: Partial<Pick<Agent, 'status' | 'currentTask' | 'messagesProcessed' | 'tasksCompleted'>>
): Agent | null {
  const idx = state.agents.findIndex((a) => a.id === agentId);
  if (idx === -1) return null;
  state.agents[idx] = { ...state.agents[idx], ...update, lastActive: new Date() };
  return state.agents[idx];
}

export function addMessage(msg: Omit<Message, 'id' | 'timestamp'>): Message {
  const newMsg: Message = { ...msg, id: makeId('msg'), timestamp: new Date() };
  state.messages.unshift(newMsg);
  // bump sender's messagesProcessed
  const agentIdx = state.agents.findIndex((a) => a.role === msg.from);
  if (agentIdx !== -1) state.agents[agentIdx].messagesProcessed += 1;
  return newMsg;
}

export function updateEvoStatus(
  evoId: string,
  status: EvoRecommendation['status']
): EvoRecommendation | null {
  const idx = state.evoRecommendations.findIndex((e) => e.id === evoId);
  if (idx === -1) return null;
  state.evoRecommendations[idx] = { ...state.evoRecommendations[idx], status };
  return state.evoRecommendations[idx];
}

export function addTicket(
  ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'messages'>
): Ticket {
  const newTicket: Ticket = {
    ...ticket,
    id: makeId('TICKET'),
    messages: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  state.tickets.push(newTicket);
  return newTicket;
}

export function updateTicketStatus(
  ticketId: string,
  status: Ticket['status']
): Ticket | null {
  const idx = state.tickets.findIndex((t) => t.id === ticketId);
  if (idx === -1) return null;
  state.tickets[idx] = { ...state.tickets[idx], status, updatedAt: new Date() };
  return state.tickets[idx];
}

export function addKBArticle(
  article: Omit<KBArticle, 'id' | 'createdAt' | 'updatedAt' | 'refs'>
): KBArticle {
  const newArticle: KBArticle = {
    ...article,
    id: makeId('KB'),
    refs: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  state.kbArticles.push(newArticle);
  return newArticle;
}

export function addEvoRecommendation(
  rec: Omit<EvoRecommendation, 'id' | 'createdAt'>
): EvoRecommendation {
  const newRec: EvoRecommendation = {
    ...rec,
    id: makeId('EVO'),
    createdAt: new Date(),
  };
  state.evoRecommendations.push(newRec);
  return newRec;
}
