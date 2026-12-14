import React from 'react';
import { screen, waitFor } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import PrivateRoute from '../components/PrivateRoute';
import { renderWithProviders } from './testUtils';

const mockGetUserData = vi.fn();

vi.mock('../services/apiUser', () => ({
  getUserData: () => mockGetUserData(),
}));

describe('Componente: PrivateRoute', () => {
  test('redireciona usuário deslogado para /login', async () => {
    mockGetUserData.mockResolvedValueOnce(null);

    renderWithProviders(
      <Routes>
        <Route
          path="/protegida"
          element={
            <PrivateRoute>
              <div>Conteúdo Protegido</div>
            </PrivateRoute>
          }
        />
        <Route path="/login" element={<div>Tela de Login</div>} />
      </Routes>,
      {
        initialEntries: ['/protegida'],
        withToast: false,
      }
    );

    await waitFor(() => expect(screen.getByText('Tela de Login')).toBeInTheDocument());
    expect(screen.queryByText('Conteúdo Protegido')).not.toBeInTheDocument();
  });

  test('renderiza conteúdo protegido quando usuário está autenticado', async () => {
    mockGetUserData.mockResolvedValueOnce({
      usuario: { _id: 'u1', email: 'ong1@gmail.com' },
    });

    renderWithProviders(
      <Routes>
        <Route
          path="/protegida"
          element={
            <PrivateRoute>
              <div>Conteúdo Protegido</div>
            </PrivateRoute>
          }
        />
        <Route path="/login" element={<div>Tela de Login</div>} />
      </Routes>,
      {
        initialEntries: ['/protegida'],
        withToast: false,
      }
    );

    await waitFor(() => expect(screen.getByText('Conteúdo Protegido')).toBeInTheDocument());
  });
});
