import { NextRequest, NextResponse } from 'next/server';
import { updateModerationEntry, ModerationStatus } from '@/lib/admin-data-store';
import { requireAdmin } from '../../../utils';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { queue: string; id: string } }
) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  try {
    const { status } = await request.json();
    const validQueues = ['contactMessages', 'volunteerApplications', 'routeSubmissions'];
    
    if (!validQueues.includes(params.queue)) {
      return NextResponse.json({ error: 'Invalid queue' }, { status: 400 });
    }

    const updated = updateModerationEntry(
      params.queue as 'contactMessages' | 'volunteerApplications' | 'routeSubmissions',
      params.id,
      status as ModerationStatus
    );
    
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
