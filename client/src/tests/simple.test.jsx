import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';

// Simple test component
function TestComponent() {
  return <div data-testid="test">Test Component</div>;
}

describe('Simple Test', () => {
  it('can render React components', () => {
    const { getByTestId } = render(<TestComponent />);
    expect(getByTestId('test')).toBeInTheDocument();
  });

  it('can perform basic assertions', () => {
    expect(1 + 1).toBe(2);
    expect('hello').toBe('hello');
    expect([1, 2, 3]).toHaveLength(3);
  });
});