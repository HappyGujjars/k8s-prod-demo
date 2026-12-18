import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { UserTable } from './UserTable';

describe('UserTable', () => {
  it('renders formatted user row with date-fns timestamp', () => {
    render(
      <UserTable
        users={[
          {
            userId: 5,
            name: 'Neha Rao',
            email: 'neha@example.com',
            role: 'user',
            isActive: true,
            createdAt: '2026-12-08T10:00:00.000Z',
            updatedAt: '2026-12-08T10:00:00.000Z',
          },
        ]}
        meta={{ page: 1, limit: 10, total: 1, totalPages: 1 }}
        loading={false}
        deletingId={null}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onPageChange={vi.fn()}
      />,
    );

    expect(screen.getByText('Neha Rao')).toBeInTheDocument();
    expect(screen.getByText('neha@example.com')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument();
  });
});
