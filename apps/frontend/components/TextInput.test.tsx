import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TextInput } from './TextInput';

describe('TextInput', () => {
  it('should render label and input', () => {
    render(<TextInput label="Email" id="email" name="email" />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('should display error message when provided', () => {
    render(<TextInput label="Email" id="email" error="Invalid email" />);
    expect(screen.getByText('Invalid email')).toBeInTheDocument();
  });

  it('should call onChange handler when typing', async () => {
    const handleChange = vi.fn();
    render(<TextInput label="Name" id="name" onChange={handleChange} />);

    const input = screen.getByLabelText('Name');
    await userEvent.type(input, 'John Doe');

    expect(handleChange).toHaveBeenCalled();
  });

  it('should apply custom className', () => {
    render(<TextInput label="Custom" id="custom" className="custom-class" />);
    expect(screen.getByLabelText('Custom').parentElement).toHaveClass('custom-class');
  });
});
