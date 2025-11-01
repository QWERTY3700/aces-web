'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '../../../components/Button';
import { TextInput } from '../../../components/TextInput';

interface RegistrationFormData {
  name: string;
  email: string;
  event: string;
  sessions: string[];
}

const EVENTS = [
  { id: 'digital-strategy-bootcamp', name: 'Digital Strategy Bootcamp' },
  { id: 'customer-success-masterclass', name: 'Customer Success Masterclass' },
  { id: 'automation-workshop', name: 'Automation Workshop' },
];

export default function EventRegistrationPage() {
  const [formData, setFormData] = useState<RegistrationFormData>({
    name: '',
    email: '',
    event: '',
    sessions: [],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccessMessage('');
    setErrorMessage('');

    if (!formData.name || !formData.email || !formData.event) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setSuccessMessage('You are registered! Check your email for confirmation.');
    }, 500);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-700 to-indigo-900 p-8 text-white">
      <div className="mx-auto max-w-4xl rounded-3xl bg-white/10 p-8 backdrop-blur-lg">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Event Registration</h1>
            <p className="text-blue-100">Secure your seat for upcoming ACES experiences.</p>
          </div>
          <Link href="/" className="text-sm text-blue-100 underline hover:text-white">
            Back to homepage
          </Link>
        </div>

        <form className="grid gap-6 md:grid-cols-2" onSubmit={handleSubmit} data-testid="event-registration-form">
          <TextInput
            id="name"
            name="name"
            label="Full Name"
            placeholder="Your name"
            value={formData.name}
            onChange={(event) => setFormData({ ...formData, name: event.target.value })}
          />

          <TextInput
            id="email"
            name="email"
            label="Professional Email"
            type="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={(event) => setFormData({ ...formData, email: event.target.value })}
          />

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-blue-100" htmlFor="event">
              Select Event
            </label>
            <select
              id="event"
              name="event"
              value={formData.event}
              onChange={(event) => setFormData({ ...formData, event: event.target.value })}
              className="w-full rounded-md border border-blue-400/60 bg-white/10 p-3 text-white focus:border-white focus:outline-none"
              data-testid="event-select"
            >
              <option value="">Choose an event</option>
              {EVENTS.map((eventOption) => (
                <option key={eventOption.id} value={eventOption.id} className="text-black">
                  {eventOption.name}
                </option>
              ))}
            </select>
          </div>

          <fieldset className="md:col-span-2">
            <legend className="mb-2 text-sm font-medium text-blue-100">Select Sessions</legend>
            <div className="grid gap-4 md:grid-cols-3">
              {['Morning Keynote', 'Hands-on Labs', 'Networking Session'].map((session) => (
                <label key={session} className="flex items-center gap-3 rounded-xl bg-white/10 p-4">
                  <input
                    type="checkbox"
                    value={session}
                    checked={formData.sessions.includes(session)}
                    onChange={(event) => {
                      const { checked, value } = event.target;
                      setFormData((prev) => ({
                        ...prev,
                        sessions: checked
                          ? [...prev.sessions, value]
                          : prev.sessions.filter((selected) => selected !== value),
                      }));
                    }}
                  />
                  <span>{session}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {errorMessage && (
            <div className="md:col-span-2 rounded-lg border border-red-200 bg-red-100/20 p-3 text-red-100" role="alert">
              {errorMessage}
            </div>
          )}

          <div className="md:col-span-2">
            <Button type="submit" className="w-full" isLoading={isSubmitting} data-testid="event-registration-submit">
              Complete Registration
            </Button>
          </div>
        </form>

        {successMessage && (
          <div
            className="mt-6 rounded-lg border border-green-200/40 bg-green-100/20 p-4 text-green-100"
            role="status"
          >
            {successMessage}
          </div>
        )}
      </div>
    </main>
  );
}
