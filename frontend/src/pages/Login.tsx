import React, { useState, useEffect, type FormEvent } from 'react';
import { Eye, EyeOff, LockKeyhole, ShieldCheck, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Input from '../components/Input';
import Botao from '../components/Botao';
import Tipografia from '../components/Tipografia';
import AlertaErro from '../components/AlertaErro';
import logo from '../assets/logo.webp';
import imagemLogin from '../assets/login.webp';
import { useAuth } from '../contexts/AuthContext';
import { loginUser } from '../services/apiAuth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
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

    setErroLogin('');
    setCarregando(true);

    try {
      const dados = await loginUser(email.trim(), senha);
      login(dados.usuario);

      if (lembrar) {
        localStorage.setItem('lembrarEmail', email.trim());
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
    <div className="min-h-screen w-full bg-surface flex items-center justify-center px-4 sm:px-6 pt-24 pb-12">
      {erroLogin && (
        <AlertaErro
          mensagem={erroLogin}
          onClose={() => setErroLogin('')}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 w-full max-w-5xl bg-surface-card rounded-3xl border border-border-subtle shadow-lg overflow-hidden">
        <div className="hidden lg:flex lg:col-span-5 bg-brand-900 text-white flex-col justify-between p-10 relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-3.5 py-1 text-xs font-semibold text-blue-100">
              <Sparkles className="w-3.5 h-3.5" />
              Plataforma para ONGs e impacto social
            </div>

            <Tipografia tipo="subtitulo" as="h2" className="!text-white text-2xl leading-snug">
              Reunindo oportunidades para um futuro melhor.
            </Tipografia>

            <p className="text-sm text-blue-100 leading-relaxed">
              Acesse sua conta para favoritar editais, receber alertas automáticos de encerramento e contribuir com a validação comunitária.
            </p>
          </div>

          <div className="relative z-10 mt-8 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-white/15 bg-brand-950/60 h-44">
              <img
                src={imagemLogin}
                alt="imagem de login"
                className="h-full w-full object-cover opacity-90"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-blue-100">
              <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Conexão autenticada via cookies seguros HttpOnly.</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleLogin}
          className="lg:col-span-7 px-6 sm:px-12 py-10 sm:py-12 flex flex-col justify-center"
        >
          <div className="flex flex-col items-center text-center mb-8">
            <img src={logo} alt="logo" className="w-28 mb-4" />
            <Tipografia tipo="subtitulo" as="h1" className="text-2xl text-ink mb-2">
              Acesse sua conta
            </Tipografia>
            <p className="text-sm text-ink-muted max-w-md">
              Seja bem-vindo! Entre com suas credenciais da plataforma ConectaONG para prosseguir.
            </p>
          </div>

          <div className="space-y-4 max-w-md w-full mx-auto">
            <Input
              titulo="Email"
              tipo="email"
              valor={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Digite seu email"
              tamanho="quadrado"
              autoComplete="email"
            />

            <Input
              titulo="Senha"
              tipo={mostrarSenha ? 'text' : 'password'}
              valor={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Digite sua senha"
              tamanho="quadrado"
              autoComplete="current-password"
              rightAdornment={
                <button
                  type="button"
                  onClick={() => setMostrarSenha((prev) => !prev)}
                  aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                  className="text-ink-muted hover:text-ink p-1 rounded-md cursor-pointer transition"
                >
                  {mostrarSenha ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />

            <div className="flex items-center justify-between pt-1">
              <label htmlFor="lembrar" className="inline-flex items-center gap-2 text-sm text-ink-secondary cursor-pointer select-none">
                <input
                  id="lembrar"
                  type="checkbox"
                  checked={lembrar}
                  onChange={(e) => setLembrar(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-700"
                />
                Lembre-se de mim
              </label>

              <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                <LockKeyhole className="w-3.5 h-3.5" />
                Acesso seguro
              </span>
            </div>

            <Botao
              variante="azul-medio"
              type="submit"
              className="w-full mt-2"
              loading={carregando}
            >
              {carregando ? 'Entrando...' : 'Entrar'}
            </Botao>
          </div>
        </form>
      </div>
    </div>
  );
}
