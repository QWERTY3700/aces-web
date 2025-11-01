import { NextRequest, NextResponse } from 'next/server';
import { bulkUpdateStatus } from '@/lib/admin-data-store';
import { requireAdmin } from '../utils';

export async function POST(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  try {
    const { resource, ids, status } = await request.json();
    const updated = bulkUpdateStatus(resource, ids, status);
    return NextResponse.json({ updated });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
