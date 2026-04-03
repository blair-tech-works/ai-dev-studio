import { NextRequest, NextResponse } from 'next/server';
import { startSimulator, stopSimulator, isSimulatorRunning } from '@/lib/orchestrator/simulator';

export async function GET() {
  return NextResponse.json({ running: isSimulatorRunning() });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { action } = body as { action: 'start' | 'stop' };

  if (action === 'start') {
    startSimulator();
    return NextResponse.json({ running: true });
  }

  if (action === 'stop') {
    stopSimulator();
    return NextResponse.json({ running: false });
  }

  return NextResponse.json({ error: 'action must be "start" or "stop"' }, { status: 400 });
}
