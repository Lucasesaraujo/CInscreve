import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Erro inesperado na interface:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#f0f7fd] px-6 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Algo deu errado</h1>
          <p className="text-gray-600 mb-6 max-w-md">
            Ocorreu um erro inesperado ao renderizar esta página. Recarregue para tentar novamente.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="bg-[#0b3e76] text-white px-6 py-3 rounded-md font-medium hover:brightness-90 cursor-pointer"
          >
            Recarregar página
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
