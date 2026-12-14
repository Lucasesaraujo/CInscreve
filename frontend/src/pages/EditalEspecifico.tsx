import React, { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Footer from '../components/Footer';
import Botao from '../components/Botao';
import Tipografia from '../components/Tipografia';
import Input from '../components/Input';
import { Bell, FileText, Heart, Pencil, Trash2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  atualizarEdital,
  denunciarEdital,
  getEditalById,
  removerEdital,
  toggleNotificacoesEdital,
  validarEdital,
} from '../services/apiEditais';
import { CATEGORIAS, isSafeHttpUrl, resolveAssetUrl } from '../services/apiConfig';
import { useEdital } from '../contexts/EditalContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

const EditalEspecifico = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isFavorito, toggleFavorito } = useEdital();
  const { isAutenticado, usuario } = useAuth();
  const { mostrarErro, mostrarSucesso } = useToast();
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [editando, setEditando] = useState(false);
  const [editNome, setEditNome] = useState('');
  const [editOrganizacao, setEditOrganizacao] = useState('');
  const [editCategoria, setEditCategoria] = useState('');
  const [editDescricao, setEditDescricao] = useState('');
  const [editLink, setEditLink] = useState('');

  const { data: edital, isLoading, error } = useQuery({
    queryKey: ['edital', id, isAutenticado],
    queryFn: () => getEditalById(id!),
    enabled: Boolean(id),
  });

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const validarMutation = useMutation({
    mutationFn: () => validarEdital(id!),
    onSuccess: () => {
      mostrarSucesso('Edital validado com sucesso!');
      void queryClient.invalidateQueries({ queryKey: ['edital', id] });
      void queryClient.invalidateQueries({ queryKey: ['editais'] });
    },
    onError: (err: Error) => mostrarErro(err.message || 'Erro ao validar edital.'),
  });

  const denunciarMutation = useMutation({
    mutationFn: () => denunciarEdital(id!),
    onSuccess: (resultado) => {
      if (resultado.emRevisao || resultado.editalDeletado) {
        mostrarSucesso(resultado.mensagem);
        void queryClient.invalidateQueries({ queryKey: ['editais'] });
        navigate('/editais');
        return;
      }
      mostrarSucesso('Denúncia registrada.');
      void queryClient.invalidateQueries({ queryKey: ['edital', id] });
    },
    onError: (err: Error) => mostrarErro(err.message || 'Erro ao denunciar edital.'),
  });

  const notificarMutation = useMutation({
    mutationFn: () => toggleNotificacoesEdital(id!),
    onSuccess: (res) => {
      mostrarSucesso(res.mensagem);
      void queryClient.invalidateQueries({ queryKey: ['edital', id] });
      void queryClient.invalidateQueries({ queryKey: ['userAlertas'] });
    },
    onError: (err: Error) => mostrarErro(err.message || 'Erro ao atualizar notificação.'),
  });

  const atualizarMutation = useMutation({
    mutationFn: () =>
      atualizarEdital(id!, {
        nome: editNome,
        organizacao: editOrganizacao,
        categoria: editCategoria,
        descricao: editDescricao,
        link: editLink,
      }),
    onSuccess: () => {
      setEditando(false);
      mostrarSucesso('Edital atualizado com sucesso!');
      void queryClient.invalidateQueries({ queryKey: ['edital', id] });
      void queryClient.invalidateQueries({ queryKey: ['editais'] });
    },
    onError: (err: Error) => mostrarErro(err.message || 'Erro ao atualizar edital.'),
  });

  const removerMutation = useMutation({
    mutationFn: () => removerEdital(id!),
    onSuccess: () => {
      mostrarSucesso('Edital removido com sucesso!');
      void queryClient.invalidateQueries({ queryKey: ['editais'] });
      navigate('/editais');
    },
    onError: (err: Error) => mostrarErro(err.message || 'Erro ao remover edital.'),
  });

  const redirecionarLogin = () => {
    mostrarErro('Você precisa estar logado para realizar esta ação!');
    redirectTimerRef.current = setTimeout(() => {
      navigate('/login');
    }, 2000);
  };

  const handleToggleFavorito = async () => {
    if (!isAutenticado || !edital) return redirecionarLogin();
    try {
      await toggleFavorito(edital._id);
    } catch (err) {
      mostrarErro(err instanceof Error ? err.message : 'Erro ao favoritar edital.');
    }
  };

  const handleInscrever = () => {
    if (!isAutenticado) return redirecionarLogin();
    if (!edital) return;

    if (!(edital.validado || edital.usuarioJaValidou)) {
      mostrarErro('Este edital precisa ser validado antes de você se inscrever.');
      return;
    }

    if (edital.link && isSafeHttpUrl(edital.link)) {
      window.open(edital.link, '_blank', 'noopener,noreferrer');
    } else {
      mostrarErro('Link de inscrição não disponível ou inválido para este edital.');
    }
  };

  const abrirEdicao = () => {
    if (!edital) return;
    setEditNome(edital.nome);
    setEditOrganizacao(edital.organizacao);
    setEditCategoria(edital.categoria);
    setEditDescricao(edital.descricao);
    setEditLink(edital.link || '');
    setEditando(true);
  };

  const handleSalvarEdicao = (e: FormEvent) => {
    e.preventDefault();
    atualizarMutation.mutate();
  };

  if (isLoading) {
    return <div className="flex justify-center items-center min-h-screen pt-16">Carregando edital...</div>;
  }
  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen pt-16 text-red-600">
        {error instanceof Error ? error.message : 'Erro ao carregar o edital.'}
      </div>
    );
  }
  if (!edital) {
    return <div className="flex justify-center items-center min-h-screen pt-16 text-gray-600">Edital não encontrado.</div>;
  }

  const jaValidou = Boolean(edital.usuarioJaValidou);
  const jaDenunciou = Boolean(edital.usuarioJaDenunciou);
  const jaNotificado = Boolean(edital.usuarioJaNotificado);
  const podeGerenciar = Boolean(edital.ehAutor || usuario?.role === 'admin');
  const podeValidar = !(edital.ehAutor || jaValidou || jaDenunciou);

  const imagemDoEdital = resolveAssetUrl(
    edital.imagem?.[0],
    'https://via.placeholder.com/1152x250?text=Imagem+Padrao+do+Edital'
  );

  const anexosSeguros = (edital.anexos || []).filter((url) => isSafeHttpUrl(url));

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 pt-16">
      <main className="flex-1 max-w-6xl w-full mx-auto py-10 px-4">
        <div className="w-full h-56 sm:h-64 bg-gray-200 mb-0 shadow-md">
          <img src={imagemDoEdital} alt={`Banner do ${edital.nome}`} className="w-full h-full object-cover" />
        </div>

        <div className="w-full bg-white border-x border-b border-gray-300 p-4 text-center mb-8 shadow-sm">
          <Tipografia tipo="subtitulo" className="text-gray-800 font-semibold">{edital.nome}</Tipografia>
        </div>

        {podeGerenciar && (
          <div className="flex flex-wrap justify-end gap-3 mb-6">
            <Botao variante="outline" onClick={abrirEdicao} className="!w-auto cursor-pointer">
              <Pencil className="w-4 h-4" /> Editar edital
            </Botao>
            <Botao
              variante="vermelho"
              disabled={removerMutation.isPending}
              onClick={() => removerMutation.mutate()}
              className="!w-auto cursor-pointer"
            >
              <Trash2 className="w-4 h-4" /> {removerMutation.isPending ? 'Excluindo...' : 'Excluir edital'}
            </Botao>
          </div>
        )}

        {editando && (
          <form onSubmit={handleSalvarEdicao} className="bg-white border border-gray-200 rounded-lg p-6 mb-8 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-gray-800">Editar edital</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input titulo="Nome" valor={editNome} onChange={(e) => setEditNome(e.target.value)} required />
              <Input titulo="Organização" valor={editOrganizacao} onChange={(e) => setEditOrganizacao(e.target.value)} required />
              <div>
                <label htmlFor="edit-categoria" className="text-sm font-semibold text-zinc-700">Categoria</label>
                <select
                  id="edit-categoria"
                  value={editCategoria}
                  onChange={(e) => setEditCategoria(e.target.value)}
                  className="w-full mt-1 px-3 py-2 border border-gray-500 rounded-md text-sm"
                >
                  {CATEGORIAS.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <Input titulo="Link" tipo="url" valor={editLink} onChange={(e) => setEditLink(e.target.value)} />
            </div>
            <div>
              <label htmlFor="edit-desc" className="text-sm font-semibold text-zinc-700">Descrição</label>
              <textarea
                id="edit-desc"
                value={editDescricao}
                onChange={(e) => setEditDescricao(e.target.value)}
                className="w-full mt-1 px-3 py-2 border border-gray-500 rounded-md text-sm min-h-[100px]"
                required
              />
            </div>
            <div className="flex justify-end gap-3">
              <Botao type="button" variante="cinza" onClick={() => setEditando(false)} className="cursor-pointer">
                Cancelar
              </Botao>
              <Botao type="submit" variante="azul-escuro" disabled={atualizarMutation.isPending} className="cursor-pointer">
                {atualizarMutation.isPending ? 'Salvando...' : 'Salvar'}
              </Botao>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="border border-gray-300 p-4 flex-grow">
                <p className="text-sm font-semibold text-gray-800">Inscrições de:</p>
                <p className="text-sm text-gray-600">
                  {new Date(edital.periodoInscricao.inicio).toLocaleDateString()}{' '}
                  {new Date(edital.periodoInscricao.inicio).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} até{' '}
                  {new Date(edital.periodoInscricao.fim).toLocaleDateString()}{' '}
                  {new Date(edital.periodoInscricao.fim).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                <p className="text-xs text-gray-500">Horário de Brasília</p>
              </div>

              <Botao
                variante="azul-medio"
                className="!w-48 h-full cursor-pointer mt-4"
                onClick={handleInscrever}
              >
                Inscreva-se
              </Botao>

              <div className="flex gap-2 items-center flex-wrap">
                {!(jaValidou || jaDenunciou) ? (
                  <>
                    <Tipografia tipo="texto" className="font-semibold">
                      Este edital é confiável?
                    </Tipografia>

                    <Botao
                      className="cursor-pointer"
                      variante="sim"
                      disabled={!podeValidar || validarMutation.isPending}
                      onClick={() => {
                        if (!isAutenticado) return redirecionarLogin();
                        if (!podeValidar) return mostrarErro('Você não pode validar este edital.');
                        validarMutation.mutate();
                      }}
                    >
                      Sim
                    </Botao>
                    <Botao
                      className="cursor-pointer"
                      variante="nao"
                      disabled={denunciarMutation.isPending}
                      onClick={() => {
                        if (!isAutenticado) return redirecionarLogin();
                        denunciarMutation.mutate();
                      }}
                    >
                      Não
                    </Botao>
                  </>
                ) : jaValidou ? (
                  <span className="text-green-600 font-semibold mt-2">Você validou este edital!</span>
                ) : (
                  <span className="text-red-600 font-semibold mt-2">Você denunciou este edital!</span>
                )}
              </div>
            </div>

            <section>
              <Tipografia tipo="subtitulo" className="border-b-2 border-blue-600 pb-2 mb-4">Sobre</Tipografia>
              <Tipografia tipo="texto" className="text-gray-700 whitespace-pre-line">{edital.descricao}</Tipografia>
            </section>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-around bg-white border border-gray-200 p-4 rounded-lg shadow-sm">
              <button
                type="button"
                onClick={handleToggleFavorito}
                className="flex flex-col items-center gap-2 text-gray-700 hover:text-red-500 transition-colors cursor-pointer"
              >
                <Heart className={`w-7 h-7 ${isFavorito(edital._id) ? 'text-red-500 fill-current' : ''}`} />
                <span className="text-sm font-medium">{isFavorito(edital._id) ? 'Favorito' : 'Favoritar'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isAutenticado) return redirecionarLogin();
                  notificarMutation.mutate();
                }}
                className="flex flex-col items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors cursor-pointer"
              >
                <Bell className={`w-7 h-7 ${jaNotificado ? 'text-blue-600 fill-current' : ''}`} />
                <span className="text-sm font-medium">{jaNotificado ? 'Notificando' : 'Notificar-me'}</span>
              </button>
            </div>

            <div className="bg-white border border-gray-200 p-4 rounded-lg shadow-sm text-center">
              <Tipografia tipo="texto" className="font-semibold">{edital.organizacao}</Tipografia>
            </div>

            <div className="bg-white border border-gray-200 p-4 rounded-lg shadow-sm">
              <Tipografia tipo="texto" className="font-bold mb-3">Anexos</Tipografia>
              <ul className="space-y-2">
                {anexosSeguros.length > 0 ? (
                  anexosSeguros.map((anexoUrl, index) => (
                    <li key={anexoUrl}>
                      <a
                        href={anexoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-2 text-sm text-blue-700 hover:bg-gray-100 rounded-md"
                      >
                        <FileText className="w-5 h-5 flex-shrink-0" />
                        <span>{`Anexo ${index + 1}`}</span>
                      </a>
                    </li>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">Nenhum anexo disponível.</p>
                )}
              </ul>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default EditalEspecifico;
