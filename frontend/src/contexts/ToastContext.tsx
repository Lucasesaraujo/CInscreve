import React, { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import AlertaErro from '../components/AlertaErro';
import AlertaSucesso from '../components/AlertaSucesso';

interface ToastState {
  tipo: 'erro' | 'sucesso';
  mensagem: string;
}

interface ToastContextValue {
  mostrarErro: (mensagem: string) => void;
  mostrarSucesso: (mensagem: string) => void;
  limparToast: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);

  const limparToast = useCallback(() => setToast(null), []);
  const mostrarErro = useCallback((mensagem: string) => setToast({ tipo: 'erro', mensagem }), []);
  const mostrarSucesso = useCallback((mensagem: string) => setToast({ tipo: 'sucesso', mensagem }), []);

  return (
    <ToastContext.Provider value={{ mostrarErro, mostrarSucesso, limparToast }}>
      {children}
      {toast?.tipo === 'erro' && (
        <AlertaErro mensagem={toast.mensagem} onClose={limparToast} />
      )}
      {toast?.tipo === 'sucesso' && (
        <AlertaSucesso mensagem={toast.mensagem} onClose={limparToast} />
      )}
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast deve ser usado dentro de um ToastProvider');
  }
  return context;
}
