import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RedisCountCard } from './RedisCountCard';

describe('RedisCountCard', () => {
  it('renders Redis count metadata', () => {
    render(
      <RedisCountCard
        countData={{ count: 12, key: 'users:total_count', source: 'redis' }}
        loading={false}
        onRefresh={vi.fn()}
      />,
    );

    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('users:total_count')).toBeInTheDocument();
  });
});
