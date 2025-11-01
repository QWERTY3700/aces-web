'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export default function AuthPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Email and password are required');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError((err as Error).message || 'Unable to log in');
      setIsSubmitting(false);
    }
  };

  return (
    <main className={cn('flex min-h-screen flex-col items-center justify-center bg-muted p-8')}>
      <div className="w-full max-w-md rounded-xl border bg-card p-8 shadow-sm">
        <div className="text-center">
          <h1 className="text-3xl font-semibold tracking-tight">Sign in to ACES Admin</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Use the administrator credentials provided to you to access the console.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6" data-testid="login-form">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="admin@aces-platform.org"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          {error && (
            <div className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting} data-testid="login-submit">
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <div className="mt-8 space-y-2 text-center text-sm text-muted-foreground">
          <p>Need help? Reach out to the platform team.</p>
          <div className="flex justify-center gap-4">
            <Link className="font-medium text-primary hover:underline" href="/events/register">
              Register for an event
            </Link>
            <Link className="font-medium text-primary hover:underline" href="/volunteer">
              Become a volunteer
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
