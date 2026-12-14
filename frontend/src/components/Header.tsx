import React, { useEffect, type Dispatch, type SetStateAction } from 'react';
import { User } from 'lucide-react';
import Logo from '../assets/logo.webp';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import NotificationBell from './NotificationBell';

interface HeaderProps {
  mostrarPerfil: boolean;
  setMostrarPerfil: Dispatch<SetStateAction<boolean>>;
}

export default function Header({ mostrarPerfil, setMostrarPerfil }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { usuario, isLoading } = useAuth();

  const [active, setActive] = React.useState('home');

  useEffect(() => {
    const path = location.pathname;
    if (path === '/editais') setActive('editais');
    else if (path === '/meu-perfil') setActive('menu');
    else setActive('home');
  }, [location.pathname]);

  const handleNavigate = (path: string) => {
    if (path === '/meu-perfil' && !isLoading && !usuario) {
      navigate('/login');
    } else {
      navigate(path);
    }
  };

  return (
    <header className="w-full bg-white shadow py-2 overflow-visible fixed top-0 z-50">
      <div
        onClick={() => handleNavigate('/')}
        className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center space-x-2 pl-4 sm:pl-6 cursor-pointer"
      >
        <img src={Logo} alt="Logo" className="w-10 h-10 sm:w-14 sm:h-14" />
        <span className="hidden sm:inline text-blue-800 text-base sm:text-lg md:text-xl font-semibold whitespace-nowrap">
          Cinscreve
        </span>
      </div>

      <div className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 flex items-center gap-1">
        <NotificationBell />
        <button
          type="button"
          onClick={() => {
            if (isLoading) return;
            if (usuario) setMostrarPerfil((prev) => !prev);
            else navigate('/login');
          }}
          className="focus:outline-none cursor-pointer p-2 rounded-full hover:bg-gray-100"
          aria-label="Perfil"
        >
          <User className={`w-7 h-7 sm:w-8 sm:h-8 ${mostrarPerfil ? 'text-blue-800' : 'text-gray-700'}`} />
        </button>
      </div>

      <div className="max-w-screen-lg mx-auto flex items-center justify-center relative">
        <nav className="bg-blue-950 rounded-md px-2 py-1 flex gap-x-1 sm:gap-x-2 text-white">
          {[
            { id: 'home', path: '/', label: 'Home' },
            { id: 'editais', path: '/editais', label: 'Editais' },
            { id: 'menu', path: '/meu-perfil', label: 'Menu' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.path)}
              className="focus:outline-none cursor-pointer pb-1 px-3 sm:px-4 py-0.5 text-sm sm:text-base"
            >
              <span className={`block mx-auto border-b-2 ${active === item.id ? 'border-white' : 'border-transparent'}`}>
                {item.label}
              </span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
