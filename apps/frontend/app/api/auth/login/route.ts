import { NextResponse } from 'next/server';

const MOCK_USER = {
  id: 'admin-1',
  email: 'admin@aces-platform.org',
  role: 'admin',
  name: 'ACES Administrator',
  password: 'admin123',
};

export async function POST(request: Request) {
  const { email, password } = await request.json();

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
  }

  if (email !== MOCK_USER.email || password !== MOCK_USER.password) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  const response = NextResponse.json({
    user: {
      id: MOCK_USER.id,
      email: MOCK_USER.email,
      role: MOCK_USER.role,
      name: MOCK_USER.name,
    },
  });

  response.cookies.set('session', 'mock-session-token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 8,
  });

  response.cookies.set('user_role', MOCK_USER.role, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 8,
  });

  return response;
}
