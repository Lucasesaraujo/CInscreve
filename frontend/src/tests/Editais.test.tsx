import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import Editais from '../pages/Editais';
import { renderWithProviders } from './testUtils';

const mockGetEditaisValidados = vi.fn();
const mockGetEditaisDestaque = vi.fn();
const mockGetEditaisNaoValidados = vi.fn();
const mockBuscarEditais = vi.fn();

vi.mock('../services/apiEditais', () => ({
  getEditaisValidados: (...args: unknown[]) => mockGetEditaisValidados(...args),
  getEditaisDestaque: (...args: unknown[]) => mockGetEditaisDestaque(...args),
  getEditaisNaoValidados: (...args: unknown[]) => mockGetEditaisNaoValidados(...args),
  buscarEditais: (...args: unknown[]) => mockBuscarEditais(...args),
}));

const editalExemplo = {
  _id: 'ed10',
  nome: 'Edital Cultura Digital',
  organizacao: 'Instituto Cultural',
  categoria: 'Cultura',
  descricao: 'Apoio a projetos digitais.',
  periodoInscricao: { inicio: '2026-02-01', fim: '2026-10-30' },
  validado: true,
  imagem: [],
};

describe('Página: Editais', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetEditaisValidados.mockResolvedValue({
      editais: [editalExemplo],
      total: 1,
      paginaAtual: 1,
      totalPaginas: 1,
    });
    mockGetEditaisDestaque.mockResolvedValue({
      editais: [editalExemplo],
      total: 1,
      paginaAtual: 1,
      totalPaginas: 1,
    });
    mockGetEditaisNaoValidados.mockResolvedValue({
      editais: [],
      total: 0,
      paginaAtual: 1,
      totalPaginas: 1,
    });
  });

  test('renderiza as seções iniciais de editais', async () => {
    renderWithProviders(<Editais />, {
      initialEntries: ['/editais'],
      withAuth: false,
    });

    expect(await screen.findAllByText('Edital Cultura Digital')).not.toHaveLength(0);
    expect(screen.getByText(/editais em destaque/i)).toBeInTheDocument();
  });

  test('filtra por chip rápido de categoria e exibe botão carregar mais paginado', async () => {
    mockBuscarEditais.mockResolvedValueOnce({
      editais: [editalExemplo],
      total: 12,
      paginaAtual: 1,
      totalPaginas: 2,
    });

    renderWithProviders(<Editais />, {
      initialEntries: ['/editais'],
      withAuth: false,
    });

    fireEvent.click(screen.getByRole('button', { name: /^Cultura$/i }));

    await waitFor(() =>
      expect(mockBuscarEditais).toHaveBeenCalledWith(
        { area: 'Cultura', nome: undefined },
        { page: 1, limit: 9 }
      )
    );

    expect(await screen.findByText(/12 resultados encontrados/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /carregar mais/i })).toBeInTheDocument();
  });

  test('exibe erro e botão de tentar novamente quando a busca falha', async () => {
    mockBuscarEditais.mockRejectedValueOnce(new Error('Erro servidor'));

    renderWithProviders(<Editais />, {
      initialEntries: ['/editais'],
      withAuth: false,
    });

    fireEvent.click(screen.getByRole('button', { name: /^Tecnologia$/i }));

    expect(
      await screen.findByText(/não foi possível carregar os editais/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /tentar novamente/i })).toBeInTheDocument();
  });
});
