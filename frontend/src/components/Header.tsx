import React, { useState, type Dispatch, type SetStateAction } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Plus, ShieldCheck, User, X } from 'lucide-react';
import Logo from '../assets/logo.webp';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import NotificationBell from './NotificationBell';

interface HeaderProps {
  mostrarPerfil: boolean;
  setMostrarPerfil: Dispatch<SetStateAction<boolean>>;
}

interface NavItem {
  id: string;
  path: string;
  label: string;
}

export default function Header({ mostrarPerfil, setMostrarPerfil }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { usuario, isLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAdmin = usuario?.role === 'admin';

  const navItems: NavItem[] = [
    { id: 'home', path: '/', label: 'Início' },
    { id: 'editais', path: '/editais', label: 'Editais' },
    { id: 'menu', path: '/meu-perfil', label: 'Minha Área' },
    ...(isAdmin ? [{ id: 'moderacao', path: '/moderacao', label: 'Moderação' }] : []),
  ];

  const activeId = (() => {
    const path = location.pathname;
    if (path.startsWith('/editais')) return 'editais';
    if (path.startsWith('/meu-perfil')) return 'menu';
    if (path.startsWith('/moderacao')) return 'moderacao';
    if (path === '/') return 'home';
    return '';
  })();

  const handleNavigate = (path: string) => {
    setMobileMenuOpen(false);
    if ((path === '/meu-perfil' || path === '/sugerir') && !isLoading && !usuario) {
      navigate('/login');
      return;
    }
    navigate(path);
  };

  return (
    <header className="w-full bg-white/95 backdrop-blur-md border-b border-border-subtle fixed top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Identidade da Marca */}
        <button
          type="button"
          onClick={() => handleNavigate('/')}
          className="flex items-center gap-2.5 cursor-pointer rounded-xl px-1 py-1 focus-visible:outline-brand-700"
        >
          <img src={Logo} alt="Logo CInscreve" className="w-9 h-9 object-contain" />
          <span className="font-display text-brand-900 text-lg sm:text-xl font-extrabold tracking-tight whitespace-nowrap">
            CInscreve
          </span>
        </button>

        {/* Seletor Central Desktop com Motion */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center bg-slate-100 border border-slate-200/80 rounded-full p-1 gap-1"
        >
          {navItems.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative px-4 py-1.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                  isActive ? 'text-white' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-brand-900 shadow-xs"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {item.id === 'moderacao' && <ShieldCheck className="w-3.5 h-3.5" />}
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Ações à Direita */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleNavigate('/sugerir')}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white px-3.5 py-2 text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Sugerir edital
          </button>

          <NotificationBell />

          {usuario ? (
            <button
              type="button"
              onClick={() => setMostrarPerfil((prev) => !prev)}
              className={`cursor-pointer p-2 rounded-xl border transition ${
                mostrarPerfil
                  ? 'bg-brand-50 border-brand-200 text-brand-800'
                  : 'bg-white border-slate-200 text-ink-secondary hover:bg-slate-50 hover:text-ink'
              }`}
              aria-label="Perfil"
              aria-expanded={mostrarPerfil}
            >
              <User className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isLoading}
              onClick={() => navigate('/login')}
              className="rounded-xl border border-brand-700 text-brand-700 hover:bg-brand-50 px-3.5 py-2 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
            >
              Entrar
            </button>
          )}

          {/* Botão Mobile Menu */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl border border-slate-200 text-ink-secondary hover:bg-slate-50 cursor-pointer"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-slate-200 bg-white overflow-hidden"
          >
            <div className="px-4 py-3 space-y-1.5">
              {navItems.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.path)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                      isActive
                        ? 'bg-brand-900 text-white'
                        : 'text-ink-secondary hover:bg-slate-100 hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleNavigate('/sugerir')}
                className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold bg-brand-50 text-brand-800 hover:bg-brand-100 cursor-pointer flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Sugerir edital
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
