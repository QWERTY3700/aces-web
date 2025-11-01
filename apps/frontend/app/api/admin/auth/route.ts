import { NextRequest, NextResponse } from 'next/server';

const MOCK_ADMIN_USER = {
  id: 'admin-1',
  email: 'admin@aces-platform.org',
  password: 'admin123',
  role: 'admin',
  name: 'System Administrator',
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    if (email === MOCK_ADMIN_USER.email && password === MOCK_ADMIN_USER.password) {
      return NextResponse.json({
        user: {
          id: MOCK_ADMIN_USER.id,
          email: MOCK_ADMIN_USER.email,
          role: MOCK_ADMIN_USER.role,
          name: MOCK_ADMIN_USER.name,
        },
        token: 'mock-jwt-token-' + Date.now(),
      });
    }

    return NextResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
