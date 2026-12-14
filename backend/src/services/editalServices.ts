import Edital, { type IEdital } from '../models/edital';
import User from '../models/user';
import { construirFiltroEditais, type EditalQueryParams } from '../utils/filtrosEditais';
import { configurarPaginacaoOrdenacao } from '../utils/paginacao';
import logger from '../config/logger';
import defaultImages from '../utils/defaultImages';
import { getReportThreshold } from '../config/env';
import { createHttpError } from '../utils/httpError';
import type { UserRole } from '../types/domain';

const CAMPOS_EDITAL_PERMITIDOS = [
  'nome',
  'categoria',
  'organizacao',
  'descricao',
  'periodoInscricao',
  'link',
  'anexos',
  'imagem',
] as const;

interface EditalInput {
  nome?: string;
  categoria?: string;
  organizacao?: string;
  descricao?: string;
  periodoInscricao?: {
    inicio?: string | Date;
    fim?: string | Date;
  };
  link?: string;
  anexos?: string[];
  imagem?: string[];
  [key: string]: unknown;
}

function sanitizeEditalInput(dados: EditalInput = {}): Partial<EditalInput> {
  const sanitized: Record<string, unknown> = {};
  for (const campo of CAMPOS_EDITAL_PERMITIDOS) {
    if (dados[campo] !== undefined) {
      sanitized[campo] = dados[campo];
    }
  }
  return sanitized as Partial<EditalInput>;
}

function validarPeriodoInscricao(inicio?: string | Date, fim?: string | Date): { inicio: Date; fim: Date } {
  if (!inicio || !fim) {
    throw createHttpError('As datas de início e fim do período de inscrição são obrigatórias.', 400);
  }

  const dataInicio = new Date(inicio);
  const dataFim = new Date(fim);

  if (Number.isNaN(dataInicio.getTime()) || Number.isNaN(dataFim.getTime())) {
    throw createHttpError('Datas do período de inscrição inválidas.', 400);
  }

  if (dataFim < dataInicio) {
    throw createHttpError('A data de fim deve ser posterior à data de início', 400);
  }

  return { inicio: dataInicio, fim: dataFim };
}

async function limparReferenciasEditalEmUsuarios(editalId: string): Promise<void> {
  await User.updateMany(
    { $or: [{ favoritos: editalId }, { notificacoes: editalId }] },
    { $pull: { favoritos: editalId, notificacoes: editalId } }
  );
}

export async function listarEditaisService(query: EditalQueryParams) {
  const filtro = construirFiltroEditais(query);
  const { parsedPage, parsedLimit, skip, ordenacao } = configurarPaginacaoOrdenacao(query);

  const [editais, total] = await Promise.all([
    Edital.find(filtro).sort(ordenacao).skip(skip).limit(parsedLimit).select('-__v'),
    Edital.countDocuments(filtro),
  ]);

  return {
    editais,
    total,
    page: parsedPage,
    totalPages: Math.ceil(total / parsedLimit),
  };
}

export async function validarEditalService(idEdital: string, userId: string): Promise<IEdital | null> {
  const edital = await Edital.findById(idEdital);
  if (!edital) {
    throw createHttpError('Edital não encontrado', 404);
  }

  if (edital.status !== 'ativo') {
    throw createHttpError('Apenas editais ativos podem receber validações ou denúncias.', 400);
  }

  const userIdStr = userId.toString();

  if (edital.sugeridoPor?.toString() === userIdStr) {
    throw createHttpError('Você não pode validar o edital que sugeriu', 400);
  }

  if (edital.denunciadoPor?.some((u) => u.toString() === userIdStr)) {
    throw createHttpError('Você não pode validar um edital que já denunciou', 400);
  }

  if (edital.validadoPor?.some((u) => u.toString() === userIdStr)) {
    throw createHttpError('Você já validou esse edital', 400);
  }

  let atualizado = await Edital.findByIdAndUpdate(
    idEdital,
    { $addToSet: { validadoPor: userId } },
    { new: true }
  );

  if (atualizado && atualizado.validadoPor.length >= 3 && !atualizado.validado) {
    atualizado = await Edital.findByIdAndUpdate(
      idEdital,
      { $set: { validado: true } },
      { new: true }
    );
  }

  return atualizado;
}

export async function buscarEditalByIdService(
  idEdital: string,
  usuarioId?: string,
  userRole: UserRole = 'user'
) {
  try {
    const edital = await Edital.findById(idEdital).select('-__v');

    if (!edital) {
      return null;
    }

    if (edital.status !== 'ativo' && userRole !== 'admin') {
      return null;
    }

    const editalObj = edital.toObject() as unknown as Record<string, unknown>;
    const userLoggedIdStr = usuarioId ? usuarioId.toString() : null;

    const validacoes = edital.validadoPor || [];
    const denuncias = edital.denunciadoPor || [];
    const favoritos = edital.favoritadoPor || [];
    const notificacoes = edital.notificadoPor || [];

    editalObj.usuarioJaValidou = Boolean(
      userLoggedIdStr && validacoes.some((val) => val && val.toString() === userLoggedIdStr)
    );
    editalObj.usuarioJaDenunciou = Boolean(
      userLoggedIdStr && denuncias.some((den) => den && den.toString() === userLoggedIdStr)
    );
    editalObj.usuarioJaFavoritou = Boolean(
      userLoggedIdStr && favoritos.some((fav) => fav && fav.toString() === userLoggedIdStr)
    );
    editalObj.usuarioJaNotificado = Boolean(
      userLoggedIdStr && notificacoes.some((not) => not && not.toString() === userLoggedIdStr)
    );
    editalObj.ehAutor = Boolean(
      userLoggedIdStr && edital.sugeridoPor && edital.sugeridoPor.toString() === userLoggedIdStr
    );

    editalObj.validacoesCount = validacoes.length;
    editalObj.denunciasCount = denuncias.length;

    delete editalObj.validadoPor;
    delete editalObj.denunciadoPor;
    delete editalObj.favoritadoPor;
    delete editalObj.notificadoPor;
    delete editalObj.sugeridoPor;

    return editalObj;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Erro no serviço ao buscar edital por ID ${idEdital}: ${message}`);
    throw error;
  }
}

export async function criarEditalService(dados: EditalInput, idUsuario: string): Promise<IEdital> {
  const sanitized = sanitizeEditalInput(dados);

  if (sanitized.periodoInscricao) {
    sanitized.periodoInscricao = validarPeriodoInscricao(
      sanitized.periodoInscricao.inicio,
      sanitized.periodoInscricao.fim
    );
  }

  if (!sanitized.imagem || sanitized.imagem.length === 0) {
    const categoriaKey = sanitized.categoria || 'Outros';
    const fileName = defaultImages[categoriaKey] || defaultImages.Outros;
    sanitized.imagem = [`/assets/default_covers/${fileName}`];
  }

  const novoEdital = new Edital({
    ...sanitized,
    validado: false,
    status: 'ativo',
    sugeridoPor: idUsuario,
    validadoPor: [],
    denunciadoPor: [],
    favoritadoPor: [],
    notificadoPor: [],
  });

  return await novoEdital.save();
}

export async function atualizarEditalService(
  id: string,
  dadosAtualizados: EditalInput,
  userId: string,
  userRole: UserRole = 'user'
): Promise<IEdital | null> {
  const edital = await Edital.findById(id);
  if (!edital) {
    return null;
  }

  const ehAutor = Boolean(edital.sugeridoPor && edital.sugeridoPor.toString() === userId.toString());
  if (!ehAutor && userRole !== 'admin') {
    throw createHttpError('Você não tem permissão para editar este edital.', 403);
  }

  const camposPermitidos = sanitizeEditalInput(dadosAtualizados);

  if (camposPermitidos.periodoInscricao) {
    const inicio = camposPermitidos.periodoInscricao.inicio ?? edital.periodoInscricao?.inicio;
    const fim = camposPermitidos.periodoInscricao.fim ?? edital.periodoInscricao?.fim;
    camposPermitidos.periodoInscricao = validarPeriodoInscricao(inicio, fim);
  }

  return await Edital.findByIdAndUpdate(
    id,
    { $set: camposPermitidos },
    { new: true, runValidators: true }
  );
}

export async function removerEditalService(
  id: string,
  userId: string,
  userRole: UserRole = 'user'
): Promise<IEdital | null> {
  const edital = await Edital.findById(id);
  if (!edital) {
    return null;
  }

  const ehAutor = Boolean(edital.sugeridoPor && edital.sugeridoPor.toString() === userId.toString());
  if (!ehAutor && userRole !== 'admin') {
    throw createHttpError('Você não tem permissão para remover este edital.', 403);
  }

  const editalRemovido = await Edital.findByIdAndDelete(id);
  if (editalRemovido) {
    await limparReferenciasEditalEmUsuarios(id);
  }
  return editalRemovido;
}

export async function listarDestaquesService(limit = 6) {
  try {
    const editaisDestaque = await Edital.aggregate([
      {
        $match: { status: 'ativo' },
      },
      {
        $project: {
          nome: 1,
          categoria: 1,
          organizacao: 1,
          periodoInscricao: 1,
          descricao: 1,
          anexos: 1,
          imagem: 1,
          validado: 1,
          status: 1,
          link: 1,
          createdAt: 1,
          favoritosCount: { $size: { $ifNull: ['$favoritadoPor', []] } },
        },
      },
      {
        $sort: { favoritosCount: -1, createdAt: -1 },
      },
      {
        $limit: limit,
      },
    ]);

    return editaisDestaque;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Erro ao buscar editais em destaque: ${message}`);
    throw error;
  }
}

export async function denunciarEditalService(editalId: string, userId: string) {
  try {
    const edital = await Edital.findById(editalId);

    if (!edital) {
      logger.warn(`Edital com ID ${editalId} não encontrado para denúncia.`);
      throw createHttpError('Edital não encontrado', 404);
    }

    if (edital.status !== 'ativo') {
      throw createHttpError('Apenas editais ativos podem receber validações ou denúncias.', 400);
    }

    const userIdStr = userId.toString();

    if (edital.sugeridoPor?.toString() === userIdStr) {
      throw createHttpError('Você não pode denunciar o edital que sugeriu', 400);
    }

    if (edital.validadoPor?.some((validatorId) => validatorId.toString() === userIdStr)) {
      throw createHttpError('Você não pode denunciar um edital que já validou.', 400);
    }

    const jaDenunciado = edital.denunciadoPor?.some((reporterId) => reporterId.toString() === userIdStr);
    if (jaDenunciado) {
      logger.info(`Usuário ${userId} já denunciou o edital ${editalId}. Nenhuma ação tomada.`);
      throw createHttpError('Você já denunciou este edital.', 409);
    }

    const atualizado = await Edital.findByIdAndUpdate(
      editalId,
      { $addToSet: { denunciadoPor: userId } },
      { new: true }
    );

    const totalDenuncias = atualizado?.denunciadoPor.length || 0;
    const threshold = getReportThreshold();

    logger.info(`Edital ${editalId} denunciado por ${userId}. Total de denúncias: ${totalDenuncias}`);

    if (totalDenuncias >= threshold) {
      await Edital.findByIdAndUpdate(editalId, { $set: { status: 'em_revisao' } });
      logger.info(`Edital ${editalId} enviado para quarentena (em_revisao) após ${threshold} denúncias.`);
      return {
        mensagem: `Edital denunciado e enviado para moderação após atingir ${threshold} denúncias.`,
        emRevisao: true,
        editalDeletado: false,
        totalDenuncias,
      };
    }

    return {
      mensagem: 'Edital denunciado com sucesso.',
      emRevisao: false,
      editalDeletado: false,
      totalDenuncias,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Erro no serviço ao denunciar edital ${editalId} pelo usuário ${userId}: ${message}`);
    throw error;
  }
}

export async function listarEditaisModeracaoService() {
  return Edital.find({ status: 'em_revisao' }).sort({ updatedAt: -1 }).select('-__v');
}

export async function moderarEditalService(id: string, acao: 'aprovar' | 'arquivar'): Promise<IEdital | null> {
  const edital = await Edital.findById(id);
  if (!edital) {
    return null;
  }

  if (acao === 'aprovar') {
    return Edital.findByIdAndUpdate(
      id,
      { $set: { status: 'ativo', denunciadoPor: [] } },
      { new: true }
    );
  }

  const arquivado = await Edital.findByIdAndUpdate(
    id,
    { $set: { status: 'arquivado' } },
    { new: true }
  );
  await limparReferenciasEditalEmUsuarios(id);
  return arquivado;
}
