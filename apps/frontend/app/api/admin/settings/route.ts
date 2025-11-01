import { NextRequest, NextResponse } from 'next/server';
import { getSettings, updateSettings } from '@/lib/admin-data-store';
import { requireAdmin } from '../utils';

export async function GET(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  const settings = getSettings();
  return NextResponse.json(settings);
}

export async function PATCH(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  try {
    const payload = await request.json();
    const updated = updateSettings(payload);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }
}
