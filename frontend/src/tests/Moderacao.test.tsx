import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import Moderacao from '../pages/Moderacao';
import { renderWithProviders } from './testUtils';

const mockGetEditaisModeracao = vi.fn();
const mockModerarEdital = vi.fn();

vi.mock('../services/apiEditais', () => ({
  getEditaisModeracao: () => mockGetEditaisModeracao(),
  moderarEdital: (id: string, acao: 'aprovar' | 'arquivar') => mockModerarEdital(id, acao),
}));

describe('Página: Moderacao', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('exibe estado vazio quando não há editais em quarentena', async () => {
    mockGetEditaisModeracao.mockResolvedValueOnce({ editais: [] });

    renderWithProviders(<Moderacao />, {
      initialEntries: ['/moderacao'],
      withAuth: false,
    });

    expect(
      await screen.findByText(/nenhum edital aguardando moderação/i)
    ).toBeInTheDocument();
  });

  test('permite aprovar e arquivar editais em revisão', async () => {
    mockGetEditaisModeracao.mockResolvedValue({
      editais: [
        {
          _id: 'ed1',
          nome: 'Edital Denunciado Teste',
          organizacao: 'Instituto Teste',
          categoria: 'Educação',
          descricao: 'Descrição para moderação',
          periodoInscricao: { inicio: '2026-01-01', fim: '2026-12-31' },
          validado: false,
        },
      ],
    });
    mockModerarEdital.mockResolvedValue({
      mensagem: 'Ação aplicada com sucesso.',
      edital: { _id: 'ed1' },
    });

    renderWithProviders(<Moderacao />, {
      initialEntries: ['/moderacao'],
      withAuth: false,
    });

    expect(await screen.findByText('Edital Denunciado Teste')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /aprovar e restaurar/i }));
    await waitFor(() => expect(mockModerarEdital).toHaveBeenCalledWith('ed1', 'aprovar'));

    fireEvent.click(screen.getByRole('button', { name: /^arquivar$/i }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /sim, arquivar/i }));
    await waitFor(() => expect(mockModerarEdital).toHaveBeenCalledWith('ed1', 'arquivar'));
  });

  test('exibe fallback de erro e permite tentar novamente', async () => {
    mockGetEditaisModeracao
      .mockRejectedValueOnce(new Error('Falha de rede'))
      .mockResolvedValueOnce({ editais: [] });

    renderWithProviders(<Moderacao />, {
      initialEntries: ['/moderacao'],
      withAuth: false,
    });

    expect(
      await screen.findByText(/não foi possível carregar a fila de moderação/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /tentar novamente/i }));

    expect(
      await screen.findByText(/nenhum edital aguardando moderação/i)
    ).toBeInTheDocument();
  });
});
