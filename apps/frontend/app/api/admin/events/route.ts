import { NextRequest, NextResponse } from 'next/server';
import { listResource, createResource } from '@/lib/admin-data-store';
import { requireAdmin } from '../utils';

export async function GET(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  const events = listResource('events');
  return NextResponse.json(events);
}

export async function POST(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  try {
    const body = await request.json();
    const event = createResource('events', body);
    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
