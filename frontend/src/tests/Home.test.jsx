import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Home from '../pages/Home';
import { MemoryRouter } from 'react-router-dom';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { AuthProvider } from '../contexts/AuthContext';
import { EditalProvider } from '../contexts/EditalContext';

const navigateMock = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock('../services/apiUser', () => ({
  getUserData: () => Promise.resolve(null),
}));

vi.mock('../services/apiEditais', () => ({
  getEditaisNaoValidados: () =>
    Promise.resolve({
      editais: [
        {
          _id: '1',
          nome: 'Edital Simulado 1',
          organizacao: 'ONG Exemplo',
          descricao: 'Descrição teste',
          categoria: 'Cultura',
        },
        {
          _id: '2',
          nome: 'Edital Simulado 2',
          organizacao: 'Instituto Modelo',
          descricao: 'Outro edital relevante',
          categoria: 'Educação',
        },
      ],
    }),
  toggleFavoritoEdital: vi.fn(),
}));

describe('Página: Home', () => {
  beforeEach(async () => {
    navigateMock.mockReset();
    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <EditalProvider>
            <Home />
          </EditalProvider>
        </AuthProvider>
      </MemoryRouter>
    );
    await screen.findByText(/edital simulado 1/i);
  });

  test('deve exibir o bloco de destaque com título, subtítulo, botões e imagem', () => {
    expect(screen.getByText(/sua ponte entre oportunidades/i)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /ver editais/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('button', { name: /sugerir editais/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByAltText(/imagem de destaque/i)).toBeInTheDocument();
  });

  test('deve exibir o carrossel com título e cards detalhados', async () => {
    expect(screen.getByText(/juntos, construímos uma base confiável/i)).toBeInTheDocument();
    expect(await screen.findByText(/edital simulado 1/i)).toBeInTheDocument();
    expect(await screen.findByText(/edital simulado 2/i)).toBeInTheDocument();
  });

  test('deve exibir a seção de funcionalidades com os 5 componentes', () => {
    expect(screen.getByText(/recursos que simplificam seu dia a dia/i)).toBeInTheDocument();
    expect(screen.getByText(/^busque$/i)).toBeInTheDocument();
    expect(screen.getByText(/^inscreva-se$/i)).toBeInTheDocument();
    expect(screen.getByText(/^valide$/i)).toBeInTheDocument();
    expect(screen.getByText(/^favorite$/i)).toBeInTheDocument();
    expect(screen.getByText(/^explore$/i)).toBeInTheDocument();
  });

  test('deve exibir o bloco final e o rodapé da página', () => {
    expect(screen.getByText(/conecte-se às oportunidades certas/i)).toBeInTheDocument();
    expect(screen.getByText(/descubra editais alinhados com sua ong/i)).toBeInTheDocument();
  });

  test('ao clicar em "Ver editais", deve navegar para /editais', () => {
    const [botao] = screen.getAllByRole('button', { name: /ver editais/i });
    fireEvent.click(botao);
    expect(navigateMock).toHaveBeenCalledWith('/editais');
  });
});
