import { render, screen, fireEvent } from '@testing-library/react';
import Botao from '../components/Botao';
import React from 'react';
import { describe, test, expect, vi } from 'vitest';

describe('Componente: Botao', () => {
  test('deve renderizar o texto corretamente via children', () => {
    render(<Botao>Clique Aqui</Botao>);
    const botaoElement = screen.getByRole('button', { name: /clique aqui/i });
    expect(botaoElement).toBeInTheDocument();
  });

  test('deve aplicar a classe TailwindCSS passada via className', () => {
    const { container } = render(<Botao className="text-black">Teste</Botao>);
    const botao = container.querySelector('button');
    expect(botao).toHaveClass('text-black');
  });

  test('deve chamar a função onClick quando clicado', () => {
    const onClickMock = vi.fn();
    render(<Botao onClick={onClickMock}>Clique</Botao>);
    const botaoElement = screen.getByRole('button', { name: /clique/i });
    fireEvent.click(botaoElement);
    expect(onClickMock).toHaveBeenCalledTimes(1);
  });

  test('não deve chamar onClick quando estiver desabilitado', () => {
    const onClickMock = vi.fn();
    render(<Botao disabled onClick={onClickMock}>Não Clique</Botao>);
    const botaoElement = screen.getByRole('button', { name: /não clique/i });
    expect(botaoElement).toBeDisabled();
    fireEvent.click(botaoElement);
    expect(onClickMock).not.toHaveBeenCalled();
  });

  test('botão de favoritar exibe Favoritar e Favorito de acordo com prop ativo', () => {
    const onClickMock = vi.fn();
    const { rerender } = render(<Botao favoritar ativo={false} onClick={onClickMock} />);
    expect(screen.getByText('Favoritar')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button'));
    expect(onClickMock).toHaveBeenCalledTimes(1);

    rerender(<Botao favoritar ativo={true} onClick={onClickMock} />);
    expect(screen.getByText('Favorito')).toBeInTheDocument();
  });
});
