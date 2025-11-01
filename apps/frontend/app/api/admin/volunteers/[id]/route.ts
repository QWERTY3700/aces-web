import { NextRequest, NextResponse } from 'next/server';
import { deleteResource, updateResource } from '@/lib/admin-data-store';
import { requireAdmin } from '../../utils';

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  try {
    const body = await request.json();
    const updated = updateResource('volunteers', params.id, body);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  const removed = deleteResource('volunteers', params.id);
  if (!removed) {
    return NextResponse.json({ error: 'Volunteer not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
