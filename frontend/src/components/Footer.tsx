import React from 'react';
import Logo from '../assets/logo.webp';
import { useNavigate } from 'react-router-dom';
import { getApiBase } from '../services/apiConfig';

const Footer = () => {
  const navigate = useNavigate();
  const docsUrl = `${getApiBase()}/api/docs`;

  return (
    <footer className="w-full bg-brand-900 text-slate-100 border-t border-brand-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white p-1.5 flex items-center justify-center">
                <img src={Logo} className="w-full h-full object-contain" alt="Logo CInscreve" />
              </div>
              <span className="font-display text-xl font-bold tracking-tight text-white">
                CInscreve
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-300 max-w-sm">
              Facilitando o acesso a oportunidades que transformam realidades. Plataforma colaborativa para captação, validação e acompanhamento de editais sociais.
            </p>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-3">
              Plataforma
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Início
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/editais')}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Ver editais
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/sugerir')}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Sugerir editais
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-3">
              Minha Conta
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/meu-perfil')}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Minha Área
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Acessar conta
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-3">
              Suporte & API
            </h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <a
                  href="mailto:contato@cinscreve.org"
                  className="hover:text-white hover:underline"
                >
                  contato@cinscreve.org
                </a>
              </li>
              <li>
                <a
                  href={docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white hover:underline"
                >
                  Documentação da API (Swagger)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-brand-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-300">
          <p>Construído por pessoas que acreditam no impacto do seu projeto.</p>
          <p>© {new Date().getFullYear()} CInscreve. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
