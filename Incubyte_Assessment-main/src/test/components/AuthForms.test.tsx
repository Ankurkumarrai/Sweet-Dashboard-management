import { render, screen, fireEvent, waitFor } from '../utils/test-utils';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AuthForms } from '../../components/AuthForms';

// Mock useAuth hook
const mockSignUp = vi.fn();
const mockSignIn = vi.fn();

vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({
    signUp: mockSignUp,
    signIn: mockSignIn,
  }),
}));

describe('AuthForms', () => {
  const mockOnSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders login form by default', () => {
    render(<AuthForms onSuccess={mockOnSuccess} />);

    expect(screen.getByText('Welcome back!')).toBeInTheDocument();
    expect(screen.getByText('Sign In')).toBeInTheDocument();
    expect(screen.queryByLabelText('Full Name')).not.toBeInTheDocument();
  });

  it('switches to signup form when clicking signup link', () => {
    render(<AuthForms onSuccess={mockOnSuccess} />);

    fireEvent.click(screen.getByText("Don't have an account? Sign up"));

    expect(screen.getByText('Create your account')).toBeInTheDocument();
    expect(screen.getByText('Create Account')).toBeInTheDocument();
    expect(screen.getByLabelText('Full Name')).toBeInTheDocument();
  });

  it('handles successful login', async () => {
    mockSignIn.mockResolvedValue({ data: { user: {} }, error: null });

    render(<AuthForms onSuccess={mockOnSuccess} />);

    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });

    fireEvent.click(screen.getByText('Sign In'));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith('test@example.com', 'password123');
      expect(mockOnSuccess).toHaveBeenCalled();
    });
  });

  it('handles successful signup', async () => {
    mockSignUp.mockResolvedValue({ data: { user: {} }, error: null });

    render(<AuthForms onSuccess={mockOnSuccess} />);

    // Switch to signup form
    fireEvent.click(screen.getByText("Don't have an account? Sign up"));

    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'Test User' },
    });
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });

    fireEvent.click(screen.getByText('Create Account'));

    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith('test@example.com', 'password123', 'Test User');
      expect(mockOnSuccess).toHaveBeenCalled();
    });
  });

  it('displays error message on auth failure', async () => {
    const errorMessage = 'Invalid credentials';
    mockSignIn.mockResolvedValue({ data: null, error: { message: errorMessage } });

    render(<AuthForms onSuccess={mockOnSuccess} />);

    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'wrongpassword' },
    });

    fireEvent.click(screen.getByText('Sign In'));

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  it('toggles password visibility', () => {
    render(<AuthForms onSuccess={mockOnSuccess} />);

    const passwordInput = screen.getByLabelText('Password');
    const toggleButton = screen.getByRole('button', { name: /toggle password/i });

    expect(passwordInput).toHaveAttribute('type', 'password');

    fireEvent.click(toggleButton);

    expect(passwordInput).toHaveAttribute('type', 'text');
  });

  it('validates required fields', () => {
    render(<AuthForms onSuccess={mockOnSuccess} />);

    const emailInput = screen.getByLabelText('Email Address');
    const passwordInput = screen.getByLabelText('Password');

    expect(emailInput).toHaveAttribute('required');
    expect(passwordInput).toHaveAttribute('required');
    expect(passwordInput).toHaveAttribute('minLength', '6');
  });
});