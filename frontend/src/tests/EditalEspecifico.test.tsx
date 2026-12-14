import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import EditalEspecifico from '../pages/EditalEspecifico';
import { renderWithProviders } from './testUtils';

const mockGetEditalById = vi.fn();
const mockRemoverEdital = vi.fn();
const mockAtualizarEdital = vi.fn();
const mockValidarEdital = vi.fn();
const mockDenunciarEdital = vi.fn();
const mockToggleNotificacoesEdital = vi.fn();
const mockGetUserData = vi.fn();

vi.mock('../services/apiUser', () => ({
  getUserData: () => mockGetUserData(),
}));

vi.mock('../services/apiEditais', () => ({
  getEditalById: (id: string) => mockGetEditalById(id),
  removerEdital: (id: string) => mockRemoverEdital(id),
  atualizarEdital: (...args: unknown[]) => mockAtualizarEdital(...args),
  validarEdital: (id: string) => mockValidarEdital(id),
  denunciarEdital: (id: string) => mockDenunciarEdital(id),
  toggleNotificacoesEdital: (id: string) => mockToggleNotificacoesEdital(id),
  toggleFavoritoEdital: vi.fn(),
}));

const editalMock = {
  _id: 'ed123',
  nome: 'Fundo Impacto Social 2026',
  organizacao: 'Instituto Esperança',
  categoria: 'Causa Social',
  descricao: 'Apoio financeiro para projetos sociais locais.',
  periodoInscricao: {
    inicio: '2026-03-01T00:00:00.000Z',
    fim: '2026-12-20T23:59:59.000Z',
  },
  link: 'https://exemplo.org/edital',
  anexos: [],
  imagem: [],
  validado: false,
  validacoesCount: 2,
  denunciasCount: 0,
  ehAutor: true,
  usuarioJaValidou: false,
  usuarioJaDenunciou: false,
  usuarioJaFavoritou: false,
  usuarioJaNotificado: false,
};

describe('Página: EditalEspecifico', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUserData.mockResolvedValue({
      usuario: { _id: 'u1', email: 'autor@ong.org', role: 'user', favoritos: [] },
    });
    mockGetEditalById.mockResolvedValue(editalMock);
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  function renderEditalPage() {
    return renderWithProviders(
      <Routes>
        <Route path="/editais/:id" element={<EditalEspecifico />} />
        <Route path="/editais" element={<div>Catálogo de Editais</div>} />
      </Routes>,
      {
        initialEntries: ['/editais/ed123'],
        withAuth: true,
        withEdital: true,
      }
    );
  }

  test('renderiza detalhes, progresso de validação e copia link ao compartilhar', async () => {
    renderEditalPage();

    expect(
      await screen.findByRole('heading', { name: 'Fundo Impacto Social 2026' })
    ).toBeInTheDocument();
    expect(screen.getByText(/aguardando validação \(2\/3\)/i)).toBeInTheDocument();
    expect(screen.getByText('Apoio financeiro para projetos sociais locais.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /compartilhar/i }));

    await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/link do edital copiado/i)).toBeInTheDocument();
  });

  test('permite ao autor abrir edição e confirmar exclusão pelo ConfirmDialog', async () => {
    mockRemoverEdital.mockResolvedValueOnce({ mensagem: 'Excluído' });
    renderEditalPage();

    fireEvent.click(await screen.findByRole('button', { name: /editar edital/i }));
    expect(screen.getByRole('heading', { name: /^editar edital$/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /excluir edital/i }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /sim, excluir/i }));
    await waitFor(() => expect(mockRemoverEdital).toHaveBeenCalledWith('ed123'));
  });
});
