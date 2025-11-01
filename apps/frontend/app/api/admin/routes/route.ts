import { NextRequest, NextResponse } from 'next/server';
import { createResource, listResource } from '@/lib/admin-data-store';
import { requireAdmin } from '../utils';

export async function GET(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  const routes = listResource('routes');
  return NextResponse.json(routes);
}

export async function POST(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  try {
    const body = await request.json();
    const record = createResource('routes', body);
    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
