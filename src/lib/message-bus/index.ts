// KB-REF: KB-001 — Message-Bus Architecture Decisions
import { AgentRole, Message } from '@/types';
import { addMessage, getMessages } from '@/lib/orchestrator/store';

export function sendMessage(
  from: AgentRole,
  to: AgentRole | 'human' | 'all',
  type: Message['type'],
  subject: string,
  body: string,
  priority: Message['priority'] = 'medium',
  relatedTicket?: string,
  kbRefs?: string[],
): Message {
  return addMessage({ from, to, type, subject, body, priority, relatedTicket, kbRefs });
}

export function broadcastMessage(
  from: AgentRole,
  type: Message['type'],
  subject: string,
  body: string,
  priority: Message['priority'] = 'medium',
): Message {
  return addMessage({ from, to: 'all', type, subject, body, priority });
}

/** Returns all messages sent to, from, or broadcast to the given agent role. */
export function getMessagesForAgent(role: AgentRole): Message[] {
  return getMessages().filter(
    (m) => m.to === role || m.to === 'all' || m.from === role,
  );
}

/** Returns all messages related to a ticket, ordered oldest-first. */
export function getConversationThread(ticketId: string): Message[] {
  return getMessages()
    .filter((m) => m.relatedTicket === ticketId)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}
