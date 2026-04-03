import { Message, AgentRole } from '@/types';
import { addMessage, getMessages } from '@/lib/orchestrator/store';

export function sendMessage(
  from: AgentRole,
  to: AgentRole | 'human' | 'all',
  subject: string,
  body: string,
  opts: {
    type?: Message['type'];
    priority?: Message['priority'];
    relatedTicket?: string;
    kbRefs?: string[];
  } = {}
): Message {
  return addMessage({
    from,
    to,
    type: opts.type ?? 'status-update',
    subject,
    body,
    priority: opts.priority ?? 'medium',
    relatedTicket: opts.relatedTicket,
    kbRefs: opts.kbRefs ?? [],
  });
}

export function broadcastMessage(
  from: AgentRole,
  subject: string,
  body: string,
  opts: { priority?: Message['priority']; kbRefs?: string[] } = {}
): Message {
  return sendMessage(from, 'all', subject, body, {
    type: 'status-update',
    priority: opts.priority ?? 'medium',
    kbRefs: opts.kbRefs,
  });
}

export function getMessagesForAgent(role: AgentRole): Message[] {
  return getMessages().filter((m) => m.to === role || m.to === 'all' || m.from === role);
}

export function getConversationThread(ticketId: string): Message[] {
  return getMessages()
    .filter((m) => m.relatedTicket === ticketId)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}
