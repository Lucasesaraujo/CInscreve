import React, { type ReactElement, type ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { EditalProvider } from '../contexts/EditalContext';
import { ToastProvider } from '../contexts/ToastContext';

export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  initialEntries?: string[];
  queryClient?: QueryClient;
  withRouter?: boolean;
  withAuth?: boolean;
  withEdital?: boolean;
  withToast?: boolean;
}

export function renderWithProviders(
  ui: ReactElement,
  {
    initialEntries = ['/'],
    queryClient = createTestQueryClient(),
    withRouter = true,
    withAuth = true,
    withEdital = false,
    withToast = true,
    ...renderOptions
  }: RenderWithProvidersOptions = {}
) {
  function Wrapper({ children }: { children: ReactNode }) {
    let content = children;

    if (withEdital) {
      content = <EditalProvider>{content}</EditalProvider>;
    }
    if (withAuth) {
      content = <AuthProvider>{content}</AuthProvider>;
    }
    if (withToast) {
      content = <ToastProvider>{content}</ToastProvider>;
    }
    if (withRouter) {
      content = <MemoryRouter initialEntries={initialEntries}>{content}</MemoryRouter>;
    }

    return <QueryClientProvider client={queryClient}>{content}</QueryClientProvider>;
  }

  return {
    queryClient,
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
  };
}
