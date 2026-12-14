import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Card from '../components/Card';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

const navigateMock = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

describe('Componente: Card', () => {
  beforeEach(() => {
    navigateMock.mockReset();
  });

  test('deve renderizar o card simples com os dados principais', () => {
    render(
      <MemoryRouter>
        <Card
          variante="simples"
          titulo="Programa Jovens Talentos"
          instituicao="Universidade Federal de Recife"
          area="Educação"
          imagem="/imagens/edital.jpg"
          _id="12345"
        />
      </MemoryRouter>
    );

    expect(screen.getByText(/programa jovens talentos/i)).toBeInTheDocument();
    expect(screen.getByText(/universidade federal de recife/i)).toBeInTheDocument();
    expect(screen.getByText(/educação/i)).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAttribute('src', '/imagens/edital.jpg');
  });

  test('deve renderizar o card detalhado com descrição e botões', () => {
    render(
      <MemoryRouter>
        <Card
          variante="detalhado"
          titulo="Programa Jovens Talentos"
          descricao="Uma oportunidade para jovens pesquisadores."
          _id="12345"
        />
      </MemoryRouter>
    );

    expect(screen.getByText(/programa jovens talentos/i)).toBeInTheDocument();
    expect(screen.getByText(/uma oportunidade para jovens/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /conhecer/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/favoritar/i)).toBeInTheDocument();
  });

  test('deve chamar onToggleFavorito sem disparar navegação ao clicar em Favoritar', () => {
    const toggleFavorito = vi.fn();
    render(
      <MemoryRouter>
        <Card
          variante="detalhado"
          titulo="Programa Jovens Talentos"
          descricao="Descrição"
          _id="12345"
          onToggleFavorito={toggleFavorito}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByLabelText(/favoritar/i));
    expect(toggleFavorito).toHaveBeenCalledTimes(1);
    expect(navigateMock).not.toHaveBeenCalled();
  });

  test('deve exibir ícone de coração preenchido quando o edital está favoritado', () => {
    render(
      <MemoryRouter>
        <Card
          variante="detalhado"
          titulo="Programa Jovens Talentos"
          descricao="Descrição"
          _id="12345"
          favoritoInicial={true}
        />
      </MemoryRouter>
    );
    const iconeFavorito = screen.getByLabelText(/favoritar/i).querySelector('svg');
    expect(iconeFavorito).toHaveClass('text-red-500');
    expect(iconeFavorito).toHaveAttribute('fill', 'currentColor');
  });
});
