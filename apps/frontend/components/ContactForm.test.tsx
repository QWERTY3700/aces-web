import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactForm } from './ContactForm';

describe('ContactForm', () => {
  it('should render form fields', () => {
    render(<ContactForm />);

    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Message')).toBeInTheDocument();
  });

  it('should validate required fields', async () => {
    render(<ContactForm />);

    await userEvent.click(screen.getByRole('button', { name: /send message/i }));

    expect(screen.getByText('Name is required')).toBeInTheDocument();
    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Message is required')).toBeInTheDocument();
  });

  it('should show success message on successful submission', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn().mockResolvedValue(undefined);

    render(<ContactForm onSubmit={handleSubmit} />);

    await user.type(screen.getByLabelText('Name'), 'John Doe');
    await user.type(screen.getByLabelText('Email'), 'john@example.com');
    await user.type(screen.getByLabelText('Message'), 'Hello there!');

    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(handleSubmit).toHaveBeenCalledWith({
      name: 'John Doe',
      email: 'john@example.com',
      message: 'Hello there!',
    });

    expect(screen.getByText('Thank you! Your message has been sent.')).toBeInTheDocument();
  });

  it('should display error message when onSubmit throws', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn().mockRejectedValue(new Error('Failed'));

    render(<ContactForm onSubmit={handleSubmit} />);

    await user.type(screen.getByLabelText('Name'), 'John Doe');
    await user.type(screen.getByLabelText('Email'), 'john@example.com');
    await user.type(screen.getByLabelText('Message'), 'Hello there!');

    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(screen.getByText('Failed to send message. Please try again.')).toBeInTheDocument();
  });

  it('should show invalid email message', async () => {
    const user = userEvent.setup();

    render(<ContactForm />);

    await user.type(screen.getByLabelText('Name'), 'John Doe');
    await user.type(screen.getByLabelText('Email'), 'invalid-email');
    await user.type(screen.getByLabelText('Message'), 'Hello there!');

    await user.click(screen.getByRole('button', { name: /send message/i }));

    expect(screen.getByText('Invalid email format')).toBeInTheDocument();
  });
});
