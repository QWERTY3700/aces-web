'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '../../components/Button';
import { TextInput } from '../../components/TextInput';

export default function AuthPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !password) {
      setError('Email and password are required');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess('You are now logged in!');
    }, 500);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-100 p-8">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="mb-2 text-center text-3xl font-bold text-gray-900">ACES Platform Login</h1>
        <p className="mb-6 text-center text-gray-600">Access your admin dashboard and manage engagement campaigns.</p>

        <form onSubmit={handleSubmit} className="space-y-6" data-testid="login-form">
          <TextInput
            id="email"
            name="email"
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <TextInput
            id="password"
            name="password"
            label="Password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" isLoading={isSubmitting} data-testid="login-submit">
            Sign In
          </Button>
        </form>

        {success && (
          <div
            className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-center text-sm text-green-700"
            role="status"
          >
            {success}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2 text-center text-sm text-gray-500">
          <Link className="text-blue-600 hover:text-blue-700" href="/events/register">
            Register for an event
          </Link>
          <Link className="text-blue-600 hover:text-blue-700" href="/volunteer">
            Become a volunteer
          </Link>
          <Link className="text-blue-600 hover:text-blue-700" href="/contact">
            Contact support
          </Link>
        </div>
      </div>
    </main>
  );
}
