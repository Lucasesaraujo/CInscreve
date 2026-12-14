import React, { useState, useEffect, type FormEvent } from 'react';
import Input from '../components/Input';
import Botao from '../components/Botao';
import Tipografia from '../components/Tipografia';
import logo from '../assets/logo.webp';
import imagemLogin from '../assets/login.webp';
import capaBg from '../assets/capa.webp';
import AlertaErro from '../components/AlertaErro';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { loginUser } from '../services/apiAuth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [lembrar, setLembrar] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erroLogin, setErroLogin] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    const emailSalvo = localStorage.getItem('lembrarEmail');
    if (emailSalvo) {
      setEmail(emailSalvo);
      setLembrar(true);
    }
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !senha) {
      setErroLogin('Erro ao fazer login, verifique email e senha!');
      return;
    }

    setCarregando(true);

    try {
      const dados = await loginUser(email, senha);
      login(dados.usuario);

      if (lembrar) {
        localStorage.setItem('lembrarEmail', email);
      } else {
        localStorage.removeItem('lembrarEmail');
      }

      navigate('/');
    } catch (erro) {
      console.error('Erro no login', erro);
      setErroLogin('Erro ao fazer login, verifique email e senha!');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full bg-cover bg-center flex items-center justify-center px-4 pt-20 pb-8"
      style={{ backgroundImage: `url(${capaBg})` }}
    >
      {erroLogin && (
        <AlertaErro
          mensagem={erroLogin}
          onClose={() => setErroLogin('')}
        />
      )}

      <div className="flex flex-col md:flex-row w-full max-w-[1000px] min-h-[540px] bg-white rounded-none shadow-lg overflow-hidden">
        <form onSubmit={handleLogin} className="w-full md:w-1/2 px-8 sm:px-14 py-12 flex flex-col justify-center">
          <div className="flex justify-center">
            <img src={logo} alt="logo" className="w-32 mb-0" />
          </div>
          <Tipografia tipo="subtitulo" className="mb-2 text-center w-full">
            Reunindo oportunidades para <br /> um futuro melhor
          </Tipografia>
          <Tipografia tipo="texto" className="mb-6 text-gray-500 text-center w-full">
            Seja bem vindo! Faça login para prosseguir.
          </Tipografia>

          <Input
            titulo="Email"
            tipo="email"
            valor={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Digite seu email"
            tamanho="quadrado"
            containerClassName="mb-2"
          />
          <Input
            titulo="Senha"
            tipo="password"
            valor={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Digite sua senha"
            tamanho="quadrado"
            containerClassName="mb-3"
          />

          <div className="flex items-center mb-4">
            <input
              id="lembrar"
              type="checkbox"
              checked={lembrar}
              onChange={(e) => setLembrar(e.target.checked)}
              className="mr-2"
            />
            <label htmlFor="lembrar" className="text-gray-600">Lembre-se de mim</label>
          </div>

          <Botao
            variante="azul-medio"
            type="submit"
            className="w-full cursor-pointer"
            disabled={carregando}
          >
            {carregando ? 'Entrando...' : 'Entrar'}
          </Botao>
        </form>

        <div className="hidden md:flex md:w-1/2 bg-gray-100 items-center justify-center">
          <img src={imagemLogin} alt="imagem de login" className="h-full w-full object-cover" />
        </div>
      </div>
    </div>
  );
}
