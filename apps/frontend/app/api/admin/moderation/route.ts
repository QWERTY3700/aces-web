import { NextRequest, NextResponse } from 'next/server';
import { getModerationQueue } from '@/lib/admin-data-store';
import { requireAdmin } from '../utils';

export async function GET(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  const queues = getModerationQueue();
  return NextResponse.json(queues);
}
