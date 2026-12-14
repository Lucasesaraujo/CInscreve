import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import Tipografia from './Tipografia';
import { CheckCircle2, X } from 'lucide-react';

interface AlertaSucessoProps {
  mensagem?: string;
  onClose?: () => void;
  className?: string;
}

export default function AlertaSucesso({
  mensagem = 'Ação realizada com sucesso!',
  onClose = () => {},
  className = '',
}: AlertaSucessoProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, x: 24, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.18 }}
      className={`fixed top-20 right-4 sm:right-6 z-[90] flex items-center gap-3 px-4 py-3.5 bg-white border border-emerald-200 border-l-4 border-l-success shadow-xl rounded-xl max-w-sm ${className}`}
    >
      <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />

      <Tipografia tipo="texto" className="flex-1 text-sm font-medium text-ink">
        {mensagem}
      </Tipografia>

      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar"
        className="ml-auto rounded-lg p-1 text-ink-muted hover:bg-emerald-50 hover:text-success cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
