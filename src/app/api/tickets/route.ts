import { NextResponse } from 'next/server';
import { getTickets } from '@/lib/orchestrator/store';

export async function GET() {
  return NextResponse.json(getTickets());
}
