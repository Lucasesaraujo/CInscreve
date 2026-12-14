import React, { useState } from 'react';
import { screen, waitFor } from '@testing-library/react';
import { describe, expect, test, vi, beforeEach } from 'vitest';
import Header from '../components/Header';
import { renderWithProviders } from './testUtils';

const mockGetUserData = vi.fn();
const mockGetUserAlertas = vi.fn();

vi.mock('../services/apiUser', () => ({
  getUserData: () => mockGetUserData(),
  getUserAlertas: () => mockGetUserAlertas(),
}));

function HeaderWrapper() {
  const [mostrarPerfil, setMostrarPerfil] = useState(false);
  return <Header mostrarPerfil={mostrarPerfil} setMostrarPerfil={setMostrarPerfil} />;
}

describe('Componente: Header', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUserAlertas.mockResolvedValue({ alertas: [] });
  });

  test('marca rota ativa com aria-current="page" e oculta Moderação para usuário comum', async () => {
    mockGetUserData.mockResolvedValueOnce({
      usuario: { _id: 'u1', email: 'ong@cinscreve.org', role: 'user', favoritos: [] },
    });

    renderWithProviders(<HeaderWrapper />, {
      initialEntries: ['/editais'],
      withEdital: true,
    });

    const btnEditais = await screen.findByRole('button', { name: /^editais$/i });
    expect(btnEditais).toHaveAttribute('aria-current', 'page');

    const btnInicio = screen.getByRole('button', { name: /^início$/i });
    expect(btnInicio).not.toHaveAttribute('aria-current', 'page');

    expect(screen.queryByRole('button', { name: /moderação/i })).not.toBeInTheDocument();
  });

  test('exibe link Moderação para usuário administrador', async () => {
    mockGetUserData.mockResolvedValueOnce({
      usuario: { _id: 'admin1', email: 'admin@cinscreve.org', role: 'admin', favoritos: [] },
    });

    renderWithProviders(<HeaderWrapper />, {
      initialEntries: ['/moderacao'],
      withEdital: true,
    });

    await waitFor(() =>
      expect(screen.getByRole('button', { name: /moderação/i })).toBeInTheDocument()
    );
    expect(screen.getByRole('button', { name: /moderação/i })).toHaveAttribute('aria-current', 'page');
  });
});
