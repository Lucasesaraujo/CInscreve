import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Loader2, X } from 'lucide-react';

interface ConfirmDialogProps {
  aberto: boolean;
  titulo: string;
  descricao: string;
  confirmarTexto?: string;
  cancelarTexto?: string;
  variante?: 'danger' | 'primary';
  carregando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export default function ConfirmDialog({
  aberto,
  titulo,
  descricao,
  confirmarTexto = 'Confirmar',
  cancelarTexto = 'Cancelar',
  variante = 'danger',
  carregando = false,
  onConfirmar,
  onCancelar,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!aberto) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !carregando) {
        onCancelar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [aberto, carregando, onCancelar]);

  const confirmBtnStyle =
    variante === 'danger'
      ? 'bg-danger hover:bg-red-800 text-white focus-visible:ring-red-700'
      : 'bg-brand-700 hover:bg-brand-800 text-white focus-visible:ring-brand-700';

  return (
    <AnimatePresence>
      {aberto && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4"
          onClick={() => {
            if (!carregando) onCancelar();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-desc"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.16 }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    variante === 'danger' ? 'bg-red-100 text-danger' : 'bg-brand-100 text-brand-700'
                  }`}
                >
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <h2 id="confirm-dialog-title" className="font-display text-lg font-bold text-ink">
                  {titulo}
                </h2>
              </div>

              <button
                type="button"
                aria-label="Fechar"
                disabled={carregando}
                onClick={onCancelar}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-slate-100 hover:text-ink cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p id="confirm-dialog-desc" className="mt-3 text-sm leading-relaxed text-ink-secondary">
              {descricao}
            </p>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                disabled={carregando}
                onClick={onCancelar}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-slate-50 cursor-pointer disabled:opacity-50"
              >
                {cancelarTexto}
              </button>
              <button
                type="button"
                disabled={carregando}
                onClick={onConfirmar}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer disabled:opacity-60 ${confirmBtnStyle}`}
              >
                {carregando && <Loader2 className="h-4 w-4 animate-spin" />}
                {confirmarTexto}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
