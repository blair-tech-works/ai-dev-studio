import { NextRequest, NextResponse } from 'next/server';
import { getMessages, addMessage } from '@/lib/orchestrator/store';

export async function GET() {
  const messages = getMessages();
  return NextResponse.json(messages);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { from, to, type, subject, body: msgBody, priority, relatedTicket, kbRefs } = body;
  if (!from || !to || !type || !subject || !msgBody) {
    return NextResponse.json({ error: 'from, to, type, subject, body required' }, { status: 400 });
  }
  const msg = addMessage({ from, to, type, subject, body: msgBody, priority: priority ?? 'medium', relatedTicket, kbRefs });
  return NextResponse.json(msg, { status: 201 });
}
