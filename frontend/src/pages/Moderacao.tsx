import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, CheckCircle2, RefreshCw, ShieldAlert } from 'lucide-react';
import Footer from '../components/Footer';
import Tipografia from '../components/Tipografia';
import Botao from '../components/Botao';
import ConfirmDialog from '../components/ConfirmDialog';
import { getEditaisModeracao, moderarEdital } from '../services/apiEditais';
import { useToast } from '../contexts/ToastContext';

export default function Moderacao() {
  const queryClient = useQueryClient();
  const { mostrarErro, mostrarSucesso } = useToast();
  const [confirmArquivarId, setConfirmArquivarId] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['editais', 'moderacao'],
    queryFn: getEditaisModeracao,
  });

  const moderarMutation = useMutation({
    mutationFn: ({ id, acao }: { id: string; acao: 'aprovar' | 'arquivar' }) =>
      moderarEdital(id, acao),
    onSuccess: (res) => {
      setConfirmArquivarId(null);
      mostrarSucesso(res.mensagem);
      void queryClient.invalidateQueries({ queryKey: ['editais'] });
    },
    onError: (err: Error) => {
      setConfirmArquivarId(null);
      mostrarErro(err.message || 'Erro ao moderar edital.');
    },
  });

  const editais = data?.editais || [];

  return (
    <div className="flex flex-col min-h-screen bg-surface pt-16">
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Tipografia tipo="overline">Painel Administrativo</Tipografia>
            <Tipografia tipo="titulo" className="mt-1">
              Fila de Moderação
            </Tipografia>
            <Tipografia tipo="texto" className="mt-1 text-ink-muted">
              Editais enviados para quarentena após atingirem o limite de denúncias.
            </Tipografia>
          </div>
          <Botao variante="outline" onClick={() => void refetch()}>
            <RefreshCw className="w-4 h-4" /> Atualizar fila
          </Botao>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-44 rounded-2xl bg-white border border-border-subtle p-6 animate-pulse" />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl bg-white border border-red-200 p-8 text-center">
            <p className="text-danger font-semibold mb-3">Não foi possível carregar a fila de moderação.</p>
            <Botao variante="azul-escuro" onClick={() => void refetch()}>
              Tentar novamente
            </Botao>
          </div>
        ) : editais.length === 0 ? (
          <div className="rounded-2xl bg-white border border-border-subtle p-12 text-center">
            <ShieldAlert className="w-10 h-10 text-success mx-auto mb-3" />
            <Tipografia tipo="subtitulo" className="text-lg">
              Nenhum edital aguardando moderação
            </Tipografia>
            <p className="text-sm text-ink-muted mt-1">
              Todos os editais denunciados já foram revisados pela equipe.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {editais.map((edital) => (
              <div
                key={edital._id}
                className="rounded-2xl bg-white border border-border-subtle p-6 shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex rounded-full bg-amber-50 border border-amber-200 px-3 py-0.5 text-xs font-semibold text-warning">
                      Em revisão ({edital.categoria})
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-ink">{edital.nome}</h2>
                  <p className="text-xs font-medium text-ink-muted mb-3">{edital.organizacao}</p>
                  <p className="text-sm text-ink-secondary line-clamp-3">{edital.descricao}</p>
                </div>

                <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
                  <Botao
                    variante="sim"
                    loading={moderarMutation.isPending}
                    onClick={() => moderarMutation.mutate({ id: edital._id, acao: 'aprovar' })}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Aprovar e Restaurar
                  </Botao>
                  <Botao
                    variante="vermelho"
                    loading={moderarMutation.isPending}
                    onClick={() => setConfirmArquivarId(edital._id)}
                  >
                    <Archive className="w-4 h-4" /> Arquivar
                  </Botao>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <ConfirmDialog
        aberto={Boolean(confirmArquivarId)}
        titulo="Arquivar edital denunciado?"
        descricao="O edital será removido da listagem pública e das listas de favoritos/notificações dos usuários."
        confirmarTexto="Sim, arquivar"
        variante="danger"
        carregando={moderarMutation.isPending}
        onCancelar={() => setConfirmArquivarId(null)}
        onConfirmar={() => {
          if (confirmArquivarId) {
            moderarMutation.mutate({ id: confirmArquivarId, acao: 'arquivar' });
          }
        }}
      />

      <Footer />
    </div>
  );
}
