import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AuthPanel } from './AuthPanel';

describe('AuthPanel', () => {
  it('shows Zod validation messages when submitting empty login form', async () => {
    const onLogin = vi.fn().mockResolvedValue(undefined);
    render(
      <AuthPanel
        currentUser={null}
        hasToken={false}
        submitting={false}
        errorMessage={null}
        onLogin={onLogin}
        onRegister={vi.fn().mockResolvedValue(undefined)}
        onLogout={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Login & Get JWT/i }));

    await waitFor(() => {
      expect(screen.getAllByRole('alert').length).toBeGreaterThan(0);
    });
    expect(onLogin).not.toHaveBeenCalled();
  });

  it('renders authenticated session view when token is active', () => {
    render(
      <AuthPanel
        currentUser={{
          userId: 1,
          name: 'Aarav Admin',
          email: 'admin@example.com',
          role: 'admin',
          isActive: true,
          createdAt: '2026-12-08T10:00:00.000Z',
          updatedAt: '2026-12-08T10:00:00.000Z',
        }}
        hasToken={true}
        submitting={false}
        errorMessage={null}
        onLogin={vi.fn()}
        onRegister={vi.fn()}
        onLogout={vi.fn()}
      />,
    );

    expect(screen.getByText('Bearer JWT Active')).toBeInTheDocument();
    expect(screen.getByText('Aarav Admin')).toBeInTheDocument();
  });
});
