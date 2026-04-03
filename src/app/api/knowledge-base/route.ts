import { NextResponse } from 'next/server';
import { getKBArticles } from '@/lib/orchestrator/store';

export async function GET() {
  const articles = getKBArticles();
  return NextResponse.json(articles);
}
