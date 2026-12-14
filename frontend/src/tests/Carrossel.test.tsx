import React from 'react';
import { render, screen } from '@testing-library/react';
import Carrossel from '../components/Carrossel';
import { describe, test, expect } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import type { CardProps } from '../types/models';

const listaEditais: CardProps[] = [
  {
    _id: '1',
    titulo: 'Edital A',
    instituicao: 'UFPE',
    area: 'Saúde',
    descricao: 'Descrição A',
    imagem: '/img1.jpg',
  },
  {
    _id: '2',
    titulo: 'Edital B',
    instituicao: 'UFPE',
    area: 'Tecnologia',
    descricao: 'Descrição B',
    imagem: '/img2.jpg',
  },
];

describe('Componente: Carrossel', () => {
  test('deve renderizar o título e o número correto de Cards', () => {
    render(
      <MemoryRouter>
        <Carrossel titulo="Meus Editais" cards={listaEditais} />
      </MemoryRouter>
    );

    expect(screen.getByText(/meus editais/i)).toBeInTheDocument();
    expect(screen.getByText(/edital a/i)).toBeInTheDocument();
    expect(screen.getByText(/edital b/i)).toBeInTheDocument();
  });

  test('deve exibir apenas o título quando a lista está vazia', () => {
    render(
      <MemoryRouter>
        <Carrossel titulo="Nenhum edital disponível" cards={[]} />
      </MemoryRouter>
    );

    expect(screen.getByText(/nenhum edital disponível/i)).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  test('deve renderizar os botões "Anterior" e "Próximo"', () => {
    render(
      <MemoryRouter>
        <Carrossel titulo="Carrossel de Teste" cards={listaEditais} />
      </MemoryRouter>
    );

    expect(screen.getByLabelText(/anterior/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/próximo/i)).toBeInTheDocument();
  });
});
