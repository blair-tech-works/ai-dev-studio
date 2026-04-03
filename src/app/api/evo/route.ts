import { NextRequest, NextResponse } from 'next/server';
import { getEvoRecommendations, updateEvoStatus } from '@/lib/orchestrator/store';

export async function GET() {
  return NextResponse.json(getEvoRecommendations());
}

export async function POST(req: NextRequest) {
  const { id, status } = await req.json();
  if (!id || !status) {
    return NextResponse.json({ error: 'id and status required' }, { status: 400 });
  }
  const updated = updateEvoStatus(id, status);
  if (!updated) {
    return NextResponse.json({ error: 'Recommendation not found' }, { status: 404 });
  }
  return NextResponse.json(updated);
}
