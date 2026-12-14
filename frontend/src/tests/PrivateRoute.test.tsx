import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import PrivateRoute from '../components/PrivateRoute';
import { AuthProvider } from '../contexts/AuthContext';

const mockGetUserData = vi.fn();

vi.mock('../services/apiUser', () => ({
  getUserData: () => mockGetUserData(),
}));

describe('Componente: PrivateRoute', () => {
  test('redireciona usuário deslogado para /login', async () => {
    mockGetUserData.mockResolvedValueOnce(null);

    render(
      <MemoryRouter initialEntries={['/protegida']}>
        <AuthProvider>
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
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Tela de Login')).toBeInTheDocument());
    expect(screen.queryByText('Conteúdo Protegido')).not.toBeInTheDocument();
  });

  test('renderiza conteúdo protegido quando usuário está autenticado', async () => {
    mockGetUserData.mockResolvedValueOnce({
      usuario: { _id: 'u1', email: 'ong1@gmail.com' },
    });

    render(
      <MemoryRouter initialEntries={['/protegida']}>
        <AuthProvider>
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
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Conteúdo Protegido')).toBeInTheDocument());
  });
});
