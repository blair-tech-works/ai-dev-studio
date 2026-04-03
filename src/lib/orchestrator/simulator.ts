import { AgentRole } from '@/types';
import { getState, updateAgentStatus, addMessage } from '@/lib/orchestrator/store';

let simulatorInterval: ReturnType<typeof setInterval> | null = null;
let running = false;

const ROLES: AgentRole[] = [
  'pm', 'architect', 'frontend', 'backend', 'fullstack',
  'devops', 'qa', 'security', 'design', 'docs', 'analytics', 'growth', 'evo',
];

const TASKS: Record<AgentRole, string[]> = {
  pm:         ['Updating sprint board', 'Writing standup notes', 'Reviewing ticket priorities'],
  architect:  ['Drafting ADR-002', 'Reviewing system diagram', 'Evaluating DB schema options'],
  frontend:   ['Building agent card component', 'Fixing mobile layout', 'Reviewing Storybook'],
  backend:    ['Implementing message-bus', 'Writing DB migrations', 'Optimizing query planner'],
  fullstack:  ['Wiring auth middleware', 'Integrating API with UI', 'Debugging session handling'],
  devops:     ['Updating CI pipeline', 'Configuring staging env', 'Setting up log aggregation'],
  qa:         ['Writing integration tests', 'Running regression suite', 'Documenting test cases'],
  security:   ['Auditing API routes', 'Scanning dependencies', 'Reviewing IAM policies'],
  design:     ['Updating design tokens', 'Reviewing component accessibility', 'Iterating on layout'],
  docs:       ['Writing KB article', 'Updating API docs', 'Reviewing onboarding guide'],
  analytics:  ['Configuring event tracking', 'Building usage dashboard', 'Analyzing funnel data'],
  growth:     ['Drafting release notes', 'Updating landing page copy', 'Analyzing acquisition metrics'],
  evo:        ['Analyzing workflow bottlenecks', 'Proposing process improvements', 'Reviewing team metrics'],
};

const MESSAGE_TEMPLATES: { from: AgentRole; to: AgentRole | 'all'; subject: string; body: string; type: 'status-update' | 'task-assignment' | 'question' | 'completion' }[] = [
  { from: 'architect', to: 'backend', subject: 'ADR-002 ready for review', body: 'I\'ve finished the architecture decision record for the message transport layer. Please review and share feedback before we start implementation.', type: 'status-update' },
  { from: 'qa', to: 'backend', subject: 'Bug: message ordering inconsistent', body: 'Found a race condition in the message-bus where concurrent sends result in out-of-order delivery. Reproducible under load. Opening a ticket.', type: 'status-update' },
  { from: 'frontend', to: 'design', subject: 'Design token clarification needed', body: 'The Figma spec uses `--surface-2` but it\'s not in our token file. Can you clarify which value to use for the card background?', type: 'question' },
  { from: 'devops', to: 'pm', subject: 'Staging deploy complete', body: 'v0.1.3 is live on staging. All health checks passing. Ready for QA sign-off.', type: 'status-update' },
  { from: 'security', to: 'pm', subject: 'Dependency audit results', body: '3 moderate vulnerabilities in transitive deps. None exploitable in our attack surface. Will patch in next sprint unless you want to prioritize.', type: 'status-update' },
  { from: 'evo', to: 'all', subject: 'Process improvement: async standup', body: 'Observing that our sync standups have 15% no-show rate. Recommend switching to async video updates in Slack. Low friction, higher engagement. Flagging for team vote.', type: 'status-update' },
  { from: 'backend', to: 'architect', subject: 'Redis adapter spike done', body: 'Completed the Redis adapter for the message-bus. Throughput is 12k msgs/sec vs 28k for in-memory, which aligns with the ADR expectations. PR ready.', type: 'completion' },
  { from: 'docs', to: 'pm', subject: 'KB article: API authentication', body: 'Published KB-004 covering our API auth patterns. Referenced in the security ticket. Let me know if you need any sections expanded.', type: 'completion' },
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function simulateTick() {
  const state = getState();

  // Randomly update 1-3 agent statuses
  const shuffled = [...ROLES].sort(() => Math.random() - 0.5).slice(0, Math.ceil(Math.random() * 3));
  for (const role of shuffled) {
    const rand = Math.random();
    if (rand < 0.5) {
      updateAgentStatus(`agent-${role}`, {
        status: 'working',
        currentTask: pick(TASKS[role]),
      });
    } else if (rand < 0.75) {
      const agent = state.agents.find((a) => a.role === role);
      if (agent) {
        updateAgentStatus(`agent-${role}`, {
          status: 'idle',
          currentTask: undefined,
          tasksCompleted: agent.tasksCompleted + 1,
        });
      }
    } else {
      updateAgentStatus(`agent-${role}`, { status: 'waiting' });
    }
  }

  // Send a random message ~60% of ticks
  if (Math.random() < 0.6) {
    const template = pick(MESSAGE_TEMPLATES);
    addMessage({
      from: template.from,
      to: template.to,
      type: template.type,
      subject: template.subject,
      body: template.body,
      priority: pick(['low', 'medium', 'high']),
      kbRefs: [],
    });
  }

  // Occasionally move a ticket forward
  if (Math.random() < 0.3) {
    const progressable = state.tickets.filter(
      (t) => t.status !== 'done' && t.status !== 'review'
    );
    if (progressable.length > 0) {
      const ticket = pick(progressable);
      const flow: Record<string, string> = {
        backlog: 'in-progress',
        'in-progress': 'review',
        review: 'testing',
        testing: 'done',
      };
      const next = flow[ticket.status];
      if (next) {
        ticket.status = next as typeof ticket.status;
        ticket.updatedAt = new Date();
      }
    }
  }
}

export function startSimulator(intervalMs = 4000): void {
  if (running) return;
  running = true;
  simulatorInterval = setInterval(simulateTick, intervalMs);
}

export function stopSimulator(): void {
  if (simulatorInterval) {
    clearInterval(simulatorInterval);
    simulatorInterval = null;
  }
  running = false;
}

export function isRunning(): boolean {
  return running;
}
