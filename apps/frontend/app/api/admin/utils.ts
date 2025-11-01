import { NextRequest, NextResponse } from 'next/server';

export function requireAdmin(request: NextRequest) {
  const role = request.cookies.get('user_role')?.value;
  if (role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

export function parseJson<T>(value: unknown) {
  return value as T;
}
