import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { UserFormModal } from './UserFormModal';

describe('UserFormModal', () => {
  it('validates create user inputs using CreateUserSchema', async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined);
    render(
      <UserFormModal
        isOpen={true}
        editingUser={null}
        submitting={false}
        errorMessage={null}
        onClose={vi.fn()}
        onCreate={onCreate}
        onUpdate={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Create User' }));

    await waitFor(() => {
      expect(screen.getAllByRole('alert').length).toBeGreaterThan(0);
    });
    expect(onCreate).not.toHaveBeenCalled();
  });
});
