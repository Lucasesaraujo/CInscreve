import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import Home from './pages/Home';
import Login from './pages/Login';
import Editais from './pages/Editais';
import PaginaUsuario from './pages/PaginaUsuario';
import EditalEspecifico from './pages/EditalEspecifico';
import SugerirEdital from './pages/SugerirEditais';
import Moderacao from './pages/Moderacao';
import Header from './components/Header';
import Perfil from './components/Perfil';
import AutoRefresh from './components/AutoRefresh';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { EditalProvider } from './contexts/EditalContext';
import { ToastProvider } from './contexts/ToastContext';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function AppContent() {
  const [mostrarPerfil, setMostrarPerfil] = useState(false);
  const { usuario } = useAuth();

  return (
    <>
      <AutoRefresh />
      <Header mostrarPerfil={mostrarPerfil} setMostrarPerfil={setMostrarPerfil} />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/editais" element={<Editais />} />
        <Route
          path="/sugerir"
          element={
            <PrivateRoute>
              <SugerirEdital />
            </PrivateRoute>
          }
        />
        <Route
          path="/meu-perfil"
          element={
            <PrivateRoute>
              <PaginaUsuario />
            </PrivateRoute>
          }
        />
        <Route
          path="/moderacao"
          element={
            <AdminRoute>
              <Moderacao />
            </AdminRoute>
          }
        />
        <Route path="/editais/:id" element={<EditalEspecifico />} />
        <Route path="*" element={<h1 className="pt-28 text-center text-2xl font-display font-bold">Página Não Encontrada</h1>} />
      </Routes>

      {usuario && mostrarPerfil && createPortal(
        <Perfil visivel={mostrarPerfil} fechar={() => setMostrarPerfil(false)} />,
        document.body
      )}
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <AuthProvider>
              <EditalProvider>
                <ToastProvider>
                  <AppContent />
                </ToastProvider>
              </EditalProvider>
            </AuthProvider>
          </BrowserRouter>
        </QueryClientProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
