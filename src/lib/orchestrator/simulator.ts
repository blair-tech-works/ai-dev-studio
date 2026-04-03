/**
 * Agent Activity Simulator
 *
 * Generates realistic inter-agent activity by updating the in-memory store
 * on a timer. No real Claude Code sessions — pure simulation for the MVP.
 *
 * KB-REF: KB-001 — Message-Bus Architecture Decisions
 * KB-REF: KB-002 — Testing Standards for Agent Orchestration
 */
import { AgentRole } from '@/types';
import {
  getAgents,
  getTickets,
  updateAgentStatus,
  addTicket,
  updateTicketStatus,
} from '@/lib/orchestrator/store';
import { sendMessage } from '@/lib/message-bus';
import { processAgentAction, runEvoAnalysis } from '@/lib/orchestrator/index';

// ── Task templates per role ────────────────────────────────────────────────────
const TASK_TEMPLATES: Partial<Record<AgentRole, string[]>> = {
  frontend:  ['Building agent status grid', 'Styling message feed', 'Adding responsive layout', 'Implementing dark theme tokens', 'Refactoring component tree'],
  backend:   ['Implementing message-bus', 'Adding DB persistence layer', 'Writing API middleware', 'Optimising query performance', 'Adding request validation'],
  fullstack: ['Wiring auth flow', 'Integrating real-time updates', 'Building webhook handler', 'Connecting frontend to API', 'Fixing cross-origin config'],
  devops:    ['Setting up CI pipeline', 'Configuring Docker deploy', 'Writing Terraform modules', 'Setting up monitoring', 'Rotating secrets in vault'],
  qa:        ['Testing ticket flow', 'Writing integration tests', 'Validating API contracts', 'Running regression suite', 'Checking accessibility'],
  security:  ['Auditing API routes', 'Reviewing auth tokens', 'Scanning dependencies', 'Writing threat model', 'Patching CVE in dependency'],
  design:    ['Updating design system', 'Creating agent card specs', 'Reviewing colour contrast', 'Building icon set', 'Spec-ing dashboard layout'],
  docs:      ['Updating API docs', 'Writing KB articles', 'Creating onboarding guide', 'Documenting message types', 'Reviewing README'],
  analytics: ['Building usage dashboards', 'Tracking agent metrics', 'Analysing ticket cycle time', 'Instrumenting events', 'Reporting sprint velocity'],
  growth:    ['A/B testing landing copy', 'Optimising conversion flow', 'Analysing activation funnel', 'Creating demo flow', 'Writing case study'],
  architect: ['Reviewing system design', 'Writing ADR for message bus', 'Auditing service boundaries', 'Planning v2 architecture', 'Reviewing DB schema'],
};

// ── New tickets the PM drip-creates during simulation ─────────────────────────
const DRIP_TICKETS: Array<{
  title: string;
  description: string;
  assignedTo: AgentRole;
  priority: 'low' | 'medium' | 'high' | 'critical';
}> = [
  { title: 'Add real-time WebSocket updates', description: 'Replace 10s polling with WebSocket for live agent state.', assignedTo: 'backend', priority: 'high' },
  { title: 'Implement agent persistence layer', description: 'Persist agent state to a DB between server restarts.', assignedTo: 'backend', priority: 'medium' },
  { title: 'Build agent detail modal', description: 'Click an agent card to see its full message history and task log.', assignedTo: 'frontend', priority: 'medium' },
  { title: 'Set up GitHub Actions CI', description: 'Automated test and build pipeline on every PR.', assignedTo: 'devops', priority: 'high' },
  { title: 'Add API rate limiting', description: 'Protect /api/* routes with token-bucket rate limiting middleware.', assignedTo: 'security', priority: 'high' },
  { title: 'Write E2E tests for ticket flow', description: 'Playwright tests covering PM→Dev→QA→Done.', assignedTo: 'qa', priority: 'medium' },
  { title: 'Design system audit', description: 'Ensure all components follow design system tokens.', assignedTo: 'design', priority: 'low' },
  { title: 'OpenAPI documentation', description: 'Document all API routes with OpenAPI 3.1 spec.', assignedTo: 'docs', priority: 'medium' },
  { title: 'Analytics instrumentation', description: 'Track key user actions and agent interactions with an event schema.', assignedTo: 'analytics', priority: 'low' },
  { title: 'Performance optimisation pass', description: 'Profile and optimise the slowest rendering paths in the dashboard.', assignedTo: 'frontend', priority: 'medium' },
  { title: 'Migrate to PostgreSQL', description: 'Replace in-memory store with a real PostgreSQL database.', assignedTo: 'fullstack', priority: 'high' },
  { title: 'Set up error monitoring', description: 'Integrate Sentry for server-side and client-side error tracking.', assignedTo: 'devops', priority: 'medium' },
];

// ── Simulator state ───────────────────────────────────────────────────────────
let intervalId: ReturnType<typeof setInterval> | null = null;
let tickCount = 0;
let dripIdx = 0;

// ── Tick logic ────────────────────────────────────────────────────────────────
function tick(): void {
  tickCount++;

  const agents = getAgents();
  const tickets = getTickets();

  const idleWorkers = agents.filter(
    (a) => a.role !== 'pm' && a.role !== 'evo' && a.status === 'idle',
  );
  const workingWorkers = agents.filter(
    (a) => a.role !== 'pm' && a.role !== 'evo' && a.status === 'working',
  );

  // ── Every tick: assign one backlog ticket to a matching idle agent ──────────
  const backlog = tickets.filter((t) => t.status === 'backlog');
  for (const ticket of backlog) {
    const match = idleWorkers.find((a) => a.role === ticket.assignedTo);
    if (match) {
      updateTicketStatus(ticket.id, 'in-progress');
      updateAgentStatus(match.id, { status: 'working', currentTask: ticket.title });
      sendMessage(
        'pm',
        ticket.assignedTo,
        'task-assignment',
        `Pick up: ${ticket.title}`,
        `${ticket.id} is now in-progress. ${ticket.description}`,
        ticket.priority,
        ticket.id,
      );
      break; // one assignment per tick to keep the feed readable
    }
  }

  // ── Every tick: give a random idle agent a synthetic task ──────────────────
  const stillIdle = agents.filter(
    (a) => a.role !== 'pm' && a.role !== 'evo' && a.status === 'idle',
  );
  if (stillIdle.length > 0 && Math.random() > 0.45) {
    const agent = stillIdle[Math.floor(Math.random() * stillIdle.length)];
    const tasks = TASK_TEMPLATES[agent.role] ?? ['Working on assigned tasks'];
    const task = tasks[Math.floor(Math.random() * tasks.length)];
    updateAgentStatus(agent.id, { status: 'working', currentTask: task });
  }

  // ── Every 2 ticks: complete a working agent ────────────────────────────────
  if (tickCount % 2 === 0 && workingWorkers.length > 0 && Math.random() > 0.35) {
    const agent = workingWorkers[Math.floor(Math.random() * workingWorkers.length)];
    const ownTicket = tickets.find(
      (t) => t.assignedTo === agent.role && t.status === 'in-progress',
    );

    if (ownTicket) {
      processAgentAction(agent.role, 'complete', ownTicket.id);
    } else {
      // Synthetic task completion — no ticket
      updateAgentStatus(agent.id, {
        status: 'idle',
        currentTask: undefined,
        tasksCompleted: agent.tasksCompleted + 1,
      });
      sendMessage(
        agent.role,
        'pm',
        'completion',
        `Done: ${agent.currentTask ?? 'current task'}`,
        `Finished "${agent.currentTask ?? 'the assigned task'}". Ready for next assignment.`,
        'low',
      );
    }
  }

  // ── Every 3 ticks: QA picks up review tickets ──────────────────────────────
  if (tickCount % 3 === 0) {
    const reviewTickets = tickets.filter((t) => t.status === 'review');
    const qaAgent = agents.find((a) => a.role === 'qa');

    if (reviewTickets.length > 0 && qaAgent) {
      const ticket = reviewTickets[Math.floor(Math.random() * reviewTickets.length)];

      if (Math.random() > 0.25) {
        // QA passes → testing
        updateTicketStatus(ticket.id, 'testing');
        updateAgentStatus(qaAgent.id, { status: 'working', currentTask: `Testing: ${ticket.title}` });
        sendMessage(
          'qa',
          'pm',
          'status-update',
          `QA started: ${ticket.title}`,
          `${ticket.id} cleared initial review and moved to testing.`,
          'medium',
          ticket.id,
        );
      } else {
        // QA rejects → back to in-progress
        updateTicketStatus(ticket.id, 'in-progress');
        sendMessage(
          'qa',
          ticket.assignedTo,
          'issue',
          `Review failed: ${ticket.title}`,
          `Found issues in ${ticket.id} during review. Please address and resubmit.`,
          'high',
          ticket.id,
        );
      }
    }

    // Promote testing tickets to done
    const testingTickets = tickets.filter((t) => t.status === 'testing');
    if (testingTickets.length > 0 && Math.random() > 0.45) {
      const ticket = testingTickets[Math.floor(Math.random() * testingTickets.length)];
      updateTicketStatus(ticket.id, 'done');
      const qaAgent2 = agents.find((a) => a.role === 'qa');
      if (qaAgent2 && qaAgent2.status === 'working') {
        updateAgentStatus(qaAgent2.id, {
          status: 'idle',
          currentTask: undefined,
          tasksCompleted: qaAgent2.tasksCompleted + 1,
        });
      }
      sendMessage(
        'qa',
        'all',
        'completion',
        `Shipped: ${ticket.title}`,
        `${ticket.id} passed all tests and is marked done. Shipping it!`,
        'medium',
        ticket.id,
      );
    }
  }

  // ── Every 4 ticks: PM status check + drip a new ticket ────────────────────
  if (tickCount % 4 === 0) {
    const pmAgent = agents.find((a) => a.role === 'pm');
    const working = agents.filter((a) => a.status === 'working').length;

    if (pmAgent) {
      updateAgentStatus(pmAgent.id, {
        status: 'working',
        currentTask: `Coordinating ${working} active agents`,
      });
      // PM goes back to idle after a short "meeting"
      setTimeout(() => {
        updateAgentStatus(pmAgent.id, { status: 'idle', currentTask: undefined });
      }, 2000);
    }

    // Drip-create a new ticket from the template list
    const existingTitles = new Set(tickets.map((t) => t.title));
    const template = DRIP_TICKETS.find((t) => !existingTitles.has(t.title));
    if (template && dripIdx < DRIP_TICKETS.length) {
      dripIdx++;
      addTicket({
        title: template.title,
        description: template.description,
        assignedTo: template.assignedTo,
        createdBy: 'pm',
        status: 'backlog',
        priority: template.priority,
        kbRefs: [],
      });
      sendMessage(
        'pm',
        'all',
        'status-update',
        `New ticket: ${template.title}`,
        `Added to backlog and assigned to ${template.assignedTo}: ${template.description}`,
        'low',
      );
    }
  }

  // ── Every 8 ticks: EVO analysis ───────────────────────────────────────────
  if (tickCount % 8 === 0) {
    const evoAgent = agents.find((a) => a.role === 'evo');
    if (evoAgent) {
      updateAgentStatus(evoAgent.id, { status: 'working', currentTask: 'Running process analysis' });
      runEvoAnalysis();
      setTimeout(() => {
        updateAgentStatus(evoAgent.id, { status: 'idle', currentTask: undefined });
      }, 3000);
    }
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

export function startSimulator(intervalMs = 4000): void {
  if (intervalId !== null) return; // already running
  tickCount = 0;
  dripIdx = 0;
  intervalId = setInterval(tick, intervalMs);
}

export function stopSimulator(): void {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

export function isSimulatorRunning(): boolean {
  return intervalId !== null;
}
