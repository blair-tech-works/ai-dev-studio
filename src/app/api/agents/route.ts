import { NextRequest, NextResponse } from 'next/server';
import { getAgents, updateAgentStatus } from '@/lib/orchestrator/store';

export async function GET() {
  const agents = getAgents();
  return NextResponse.json(agents);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { agentId, ...update } = body;
  if (!agentId) {
    return NextResponse.json({ error: 'agentId required' }, { status: 400 });
  }
  const updated = updateAgentStatus(agentId, update);
  if (!updated) {
    return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
  }
  return NextResponse.json(updated);
}
