import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Login from '../pages/Login';
import { MemoryRouter } from 'react-router-dom';
import { vi, describe, test, expect, beforeEach } from 'vitest';
import { AuthProvider } from '../contexts/AuthContext';

const navigateMock = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

const mockGetUserData = vi.fn(() => Promise.resolve(null));

vi.mock('../services/apiUser', () => ({
  getUserData: (...args) => mockGetUserData(...args),
}));

globalThis.fetch = vi.fn();

describe('Página: Login', () => {
  beforeEach(async () => {
    localStorage.clear();
    navigateMock.mockReset();
    globalThis.fetch.mockReset();
    mockGetUserData.mockClear();
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <Login />
        </AuthProvider>
      </MemoryRouter>
    );
    await waitFor(() => expect(mockGetUserData).toHaveBeenCalled());
  });

  test('impede envio com campos vazios', async () => {
    fireEvent.click(screen.getByRole('button', { name: /entrar/i }));

    await waitFor(() =>
      expect(
        screen.getByText(/erro ao fazer login, verifique email e senha!/i)
      ).toBeInTheDocument()
    );
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  test('preenche campos de email e senha', () => {
    fireEvent.change(screen.getByPlaceholderText(/email/i), {
      target: { value: 'usuario@incorreto.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/senha/i), {
      target: { value: 'senhaerrada' },
    });

    expect(screen.getByDisplayValue('usuario@incorreto.com')).toBeInTheDocument();
    expect(screen.getByDisplayValue('senhaerrada')).toBeInTheDocument();
  });

  test('mostra alerta após falha no login e remove ao clicar no fechar', async () => {
    globalThis.fetch.mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ erro: 'Credenciais inválidas' }),
    });

    fireEvent.change(screen.getByPlaceholderText(/email/i), {
      target: { value: 'usuario@incorreto.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/senha/i), {
      target: { value: 'senhaerrada' },
    });
    fireEvent.click(screen.getByRole('button', { name: /entrar/i }));

    expect(screen.getByRole('button', { name: /entrando.../i })).toBeDisabled();

    await waitFor(() =>
      expect(
        screen.getByText(/erro ao fazer login, verifique email e senha!/i)
      ).toBeInTheDocument()
    );

    fireEvent.click(screen.getByRole('button', { name: /fechar/i }));

    await waitFor(() =>
      expect(
        screen.queryByText(/erro ao fazer login, verifique email e senha!/i)
      ).not.toBeInTheDocument()
    );
  });

  test('marca checkbox "Lembre-se de mim"', () => {
    const checkbox = screen.getByRole('checkbox', { name: /lembre-se de mim/i });
    expect(checkbox).not.toBeChecked();

    fireEvent.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  test('realiza login com sucesso, salva email e redireciona uma vez', async () => {
    globalThis.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ usuario: { email: 'usuario@valido.com', favoritos: [] } }),
    });

    fireEvent.change(screen.getByPlaceholderText(/email/i), {
      target: { value: 'usuario@valido.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/senha/i), {
      target: { value: 'senhacorreta' },
    });

    fireEvent.click(screen.getByRole('checkbox', { name: /lembre-se de mim/i }));
    fireEvent.click(screen.getByRole('button', { name: /entrar/i }));

    await waitFor(() => expect(navigateMock).toHaveBeenCalledTimes(1));
    expect(navigateMock).toHaveBeenCalledWith('/');
    expect(localStorage.getItem('lembrarEmail')).toBe('usuario@valido.com');
  });
});
