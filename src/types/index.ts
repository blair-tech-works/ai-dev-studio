// Agent roles based on the 13-agent architecture
export type AgentRole =
  | 'pm'           // Project Management
  | 'architect'    // Architecture
  | 'frontend'     // Front-end Development
  | 'backend'      // Back-end Development
  | 'fullstack'    // Full-stack Development
  | 'devops'       // DevOps & Infrastructure
  | 'qa'           // Quality Assurance
  | 'security'     // Security
  | 'design'       // Design
  | 'docs'         // Documentation
  | 'analytics'    // Analytics
  | 'growth'       // Growth & Marketing
  | 'evo';         // Process Evolution

export interface Agent {
  id: string;
  role: AgentRole;
  name: string;
  description: string;
  status: 'idle' | 'working' | 'waiting' | 'error';
  currentTask?: string;
  lastActive: Date;
  messagesProcessed: number;
  tasksCompleted: number;
}

export interface Message {
  id: string;
  from: AgentRole;
  to: AgentRole | 'human' | 'all';
  type: 'task-assignment' | 'status-update' | 'question' | 'issue' | 'completion' | 'evo-recommendation';
  subject: string;
  body: string;
  timestamp: Date;
  priority: 'low' | 'medium' | 'high' | 'critical';
  relatedTicket?: string;
  kbRefs?: string[];  // KB-REF references
}

export interface KBArticle {
  id: string;
  title: string;
  category: 'sop' | 'best-practice' | 'incident' | 'architecture' | 'process';
  content: string;
  refs: string[];  // Code locations that reference this article
  createdBy: AgentRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  assignedTo: AgentRole;
  createdBy: AgentRole;
  status: 'backlog' | 'in-progress' | 'review' | 'testing' | 'done';
  priority: 'low' | 'medium' | 'high' | 'critical';
  kbRefs?: string[];
  messages: string[];  // Message IDs
  createdAt: Date;
  updatedAt: Date;
}

export interface EvoRecommendation {
  id: string;
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  requiresHumanApproval: boolean;
  status: 'proposed' | 'approved' | 'applied' | 'rejected';
  createdAt: Date;
}

export interface StudioState {
  agents: Agent[];
  messages: Message[];
  tickets: Ticket[];
  kbArticles: KBArticle[];
  evoRecommendations: EvoRecommendation[];
}
