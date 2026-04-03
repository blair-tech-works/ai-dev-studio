import { Agent, AgentRole } from '@/types';

export const AGENT_CONFIGS: Record<AgentRole, Omit<Agent, 'id' | 'status' | 'lastActive' | 'messagesProcessed' | 'tasksCompleted'>> = {
  pm: {
    role: 'pm',
    name: 'Project Manager',
    description: 'Coordinates work across all agents, assigns tickets, tracks progress, and ensures alignment with project goals.',
  },
  architect: {
    role: 'architect',
    name: 'Architect',
    description: 'Designs system architecture, reviews technical decisions, ensures patterns and standards are followed.',
  },
  frontend: {
    role: 'frontend',
    name: 'Front-end Developer',
    description: 'Builds UI components, handles client-side logic, ensures responsive design and accessibility.',
  },
  backend: {
    role: 'backend',
    name: 'Back-end Developer',
    description: 'Implements APIs, database logic, server-side processing, and business rules.',
  },
  fullstack: {
    role: 'fullstack',
    name: 'Full-stack Developer',
    description: 'Handles cross-cutting concerns that span front-end and back-end, integration work.',
  },
  devops: {
    role: 'devops',
    name: 'DevOps Engineer',
    description: 'Manages deployment pipelines, infrastructure, monitoring, and CI/CD.',
  },
  qa: {
    role: 'qa',
    name: 'QA Engineer',
    description: 'Tests features, reports bugs, validates fixes, ensures quality gates are met.',
  },
  security: {
    role: 'security',
    name: 'Security Engineer',
    description: 'Reviews code for vulnerabilities, manages access controls, audits dependencies.',
  },
  design: {
    role: 'design',
    name: 'Designer',
    description: 'Creates UI/UX designs, maintains design system, reviews visual implementation.',
  },
  docs: {
    role: 'docs',
    name: 'Documentation Lead',
    description: 'Writes and maintains documentation, API docs, user guides, and knowledge base articles.',
  },
  analytics: {
    role: 'analytics',
    name: 'Analytics Engineer',
    description: 'Implements tracking, analyzes usage data, provides insights for product decisions.',
  },
  growth: {
    role: 'growth',
    name: 'Growth & Marketing',
    description: 'Focuses on user acquisition, conversion optimization, and market positioning.',
  },
  evo: {
    role: 'evo',
    name: 'Process Evolution (EVO)',
    description: 'Reviews all project artifacts, identifies workflow improvements, and evolves team processes. Can self-modify within constraints.',
  },
};
