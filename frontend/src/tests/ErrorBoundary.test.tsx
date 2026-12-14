import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import ErrorBoundary from '../components/ErrorBoundary';

function BuggyChild(): React.ReactElement {
  throw new Error('Crash de teste');
}

describe('Componente: ErrorBoundary', () => {
  test('renderiza fallback amigável quando componente filho lança erro', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <BuggyChild />
      </ErrorBoundary>
    );

    expect(screen.getByText(/algo deu errado/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /recarregar página/i })).toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
