import React, { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function AdminRoute({ children }: { children: ReactNode }) {
  const { usuario, isAutenticado, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen pt-16 text-ink-secondary">
        Verificando permissões...
      </div>
    );
  }

  if (!isAutenticado) {
    return <Navigate to="/login" replace />;
  }

  if (usuario?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
