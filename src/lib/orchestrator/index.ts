// KB-REF: KB-001 — Message-Bus Architecture Decisions
// KB-REF: KB-005 — Code Review Best Practices
import { AgentRole } from '@/types';
import {
  getState,
  getAgents,
  getTickets,
  updateAgentStatus,
  addEvoRecommendation,
} from '@/lib/orchestrator/store';
import { updateTicketStatus } from '@/lib/orchestrator/store';
import { sendMessage } from '@/lib/message-bus';

/** Boot all agents to idle state. */
export function initializeStudio(): void {
  for (const agent of getAgents()) {
    updateAgentStatus(agent.id, { status: 'idle', currentTask: undefined });
  }
}

/**
 * Assign a backlog ticket to an agent: moves ticket to in-progress,
 * sets agent to working, and sends a task-assignment message.
 */
export function assignTicket(ticketId: string, agentRole: AgentRole): boolean {
  const ticket = getTickets().find((t) => t.id === ticketId);
  if (!ticket) return false;

  const agent = getAgents().find((a) => a.role === agentRole);
  if (!agent) return false;

  updateTicketStatus(ticketId, 'in-progress');
  updateAgentStatus(agent.id, { status: 'working', currentTask: ticket.title });

  sendMessage(
    'pm',
    agentRole,
    'task-assignment',
    `Assigned: ${ticket.title}`,
    `Please pick up ${ticketId}: ${ticket.description}`,
    ticket.priority,
    ticketId,
    ticket.kbRefs,
  );

  return true;
}

/**
 * Handle an agent completing work, flagging an issue, or going into a waiting state.
 * Completion triggers a downstream QA notification.
 */
export function processAgentAction(
  agentRole: AgentRole,
  action: 'complete' | 'issue' | 'waiting',
  ticketId?: string,
): void {
  const agent = getAgents().find((a) => a.role === agentRole);
  if (!agent) return;

  if (action === 'complete' && ticketId) {
    const nextStatus = agentRole === 'qa' ? 'done' : 'review';
    updateTicketStatus(ticketId, nextStatus);
    updateAgentStatus(agent.id, {
      status: 'idle',
      currentTask: undefined,
      tasksCompleted: agent.tasksCompleted + 1,
    });
    sendMessage(
      agentRole,
      'pm',
      'completion',
      `Completed: ${ticketId}`,
      `Work on ${ticketId} is done and ready for ${nextStatus === 'done' ? 'release' : 'review'}.`,
      'medium',
      ticketId,
    );
    if (agentRole !== 'qa') {
      const ticket = getTickets().find((t) => t.id === ticketId);
      if (ticket) {
        sendMessage(
          'pm',
          'qa',
          'task-assignment',
          `Review needed: ${ticket.title}`,
          `${ticketId} has been completed by ${agentRole} and is ready for QA review.`,
          'medium',
          ticketId,
        );
      }
    }
  } else if (action === 'issue' && ticketId) {
    updateTicketStatus(ticketId, 'in-progress');
    updateAgentStatus(agent.id, { status: 'idle', currentTask: undefined });
    sendMessage(
      agentRole,
      'pm',
      'issue',
      `Issue found: ${ticketId}`,
      `Found a blocker on ${ticketId} that needs attention before it can proceed.`,
      'high',
      ticketId,
    );
  } else if (action === 'waiting') {
    updateAgentStatus(agent.id, { status: 'waiting' });
  }
}

const EVO_RECOMMENDATIONS = [
  {
    title: 'Introduce automated PR review checklist',
    description:
      'Patterns suggest code review consistency could improve. A standardized checklist in PR templates reduces back-and-forth and missed issues.',
    impact: 'medium' as const,
  },
  {
    title: 'Set up per-agent throughput metrics',
    description:
      'Tracking messages processed and cycle time per agent role would surface bottlenecks early and make sprint forecasting more accurate.',
    impact: 'high' as const,
  },
  {
    title: 'Add async retry queue for failed messages',
    description:
      'The current message bus has no retry logic. A dead-letter queue with exponential backoff would improve reliability under load.',
    impact: 'medium' as const,
  },
  {
    title: 'Integrate SAST into CI pipeline',
    description:
      'No automated vulnerability scanning in CI. Adding a SAST step (e.g. CodeQL) would catch security issues before they reach review.',
    impact: 'high' as const,
  },
  {
    title: 'Standardize ticket priority escalation SOP',
    description:
      'Several critical tickets sat in backlog longer than acceptable. A formal escalation SOP would ensure high-priority work is unblocked quickly.',
    impact: 'medium' as const,
  },
  {
    title: 'Enable KB-REF validation in pre-commit hook',
    description:
      'Code changes that remove or rename files can silently break KB-REF annotations. A pre-commit validation step would catch stale refs before commit.',
    impact: 'low' as const,
  },
];

let evoRecIdx = 0;

/** Trigger EVO agent to analyze the studio and produce a recommendation. */
export function runEvoAnalysis(): void {
  const rec = EVO_RECOMMENDATIONS[evoRecIdx % EVO_RECOMMENDATIONS.length];
  evoRecIdx++;

  addEvoRecommendation({
    title: rec.title,
    description: rec.description,
    impact: rec.impact,
    requiresHumanApproval: true,
    status: 'proposed',
  });

  sendMessage(
    'evo',
    'pm',
    'evo-recommendation',
    `EVO: ${rec.title}`,
    rec.description,
    'medium',
  );
}

/** Returns the full current studio state. */
export function getStudioStatus() {
  return getState();
}
