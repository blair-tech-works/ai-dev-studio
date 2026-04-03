import { Agent, AgentRole, Ticket, EvoRecommendation } from '@/types';
import {
  getState,
  getAgents,
  updateAgentStatus,
  addMessage,
} from '@/lib/orchestrator/store';
import { sendMessage } from '@/lib/message-bus';

export function initializeStudio(): { agents: Agent[]; ticketCount: number } {
  const state = getState();
  return { agents: state.agents, ticketCount: state.tickets.length };
}

export function assignTicket(ticketId: string, assignee: AgentRole): Ticket | null {
  const state = getState();
  const ticket = state.tickets.find((t) => t.id === ticketId);
  if (!ticket) return null;

  ticket.assignedTo = assignee;
  ticket.status = 'in-progress';
  ticket.updatedAt = new Date();

  updateAgentStatus(`agent-${assignee}`, {
    status: 'working',
    currentTask: ticket.title,
  });

  sendMessage('pm', assignee, `Assigned: ${ticket.title}`, `You have been assigned ticket ${ticketId}: ${ticket.title}. Priority: ${ticket.priority}.`, {
    type: 'task-assignment',
    priority: ticket.priority as Agent['status'] extends never ? never : 'medium',
    relatedTicket: ticketId,
  });

  return ticket;
}

export function processAgentAction(
  agentRole: AgentRole,
  action: 'start' | 'complete' | 'block',
  taskDescription: string,
  relatedTicket?: string
): void {
  switch (action) {
    case 'start':
      updateAgentStatus(`agent-${agentRole}`, {
        status: 'working',
        currentTask: taskDescription,
      });
      break;

    case 'complete': {
      const state = getState();
      updateAgentStatus(`agent-${agentRole}`, {
        status: 'idle',
        currentTask: undefined,
      });
      const agent = state.agents.find((a) => a.role === agentRole);
      if (agent) {
        const idx = state.agents.indexOf(agent);
        state.agents[idx].tasksCompleted += 1;
      }
      sendMessage(agentRole, 'pm', `Completed: ${taskDescription}`, `Task finished: ${taskDescription}.`, {
        type: 'completion',
        priority: 'medium',
        relatedTicket,
      });
      if (relatedTicket) {
        const ticket = state.tickets.find((t) => t.id === relatedTicket);
        if (ticket) {
          ticket.status = 'review';
          ticket.updatedAt = new Date();
        }
      }
      break;
    }

    case 'block':
      updateAgentStatus(`agent-${agentRole}`, {
        status: 'waiting',
        currentTask: taskDescription,
      });
      sendMessage(agentRole, 'pm', `Blocked on: ${taskDescription}`, `I am blocked on: ${taskDescription}. Need assistance.`, {
        type: 'issue',
        priority: 'high',
        relatedTicket,
      });
      break;
  }
}

export function runEvoAnalysis(): EvoRecommendation[] {
  const state = getState();
  const proposed = state.evoRecommendations.filter((r) => r.status === 'proposed');

  // Surface a new recommendation if there are blocked agents
  const blockedAgents = state.agents.filter((a) => a.status === 'waiting');
  if (blockedAgents.length > 0) {
    const existing = state.evoRecommendations.find((r) =>
      r.title.includes('blocked')
    );
    if (!existing) {
      const newRec: EvoRecommendation = {
        id: `EVO-${Date.now()}`,
        title: `Resolve blockers: ${blockedAgents.map((a) => a.role).join(', ')}`,
        description: `${blockedAgents.length} agent(s) are currently waiting. Consider unblocking ${blockedAgents[0].role} first to unblock downstream work.`,
        impact: 'high',
        requiresHumanApproval: true,
        status: 'proposed',
        createdAt: new Date(),
      };
      state.evoRecommendations.push(newRec);

      addMessage({
        from: 'evo',
        to: 'pm',
        type: 'evo-recommendation',
        subject: newRec.title,
        body: newRec.description,
        priority: 'high',
        kbRefs: [],
      });
    }
  }

  return proposed;
}
