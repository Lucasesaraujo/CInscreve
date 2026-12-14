const Edital = require('../models/edital');
const User = require('../models/user');
const { construirFiltroEditais } = require('../utils/filtrosEditais');
const { configurarPaginacaoOrdenacao } = require('../utils/paginacao');
const logger = require('../config/logger');
const defaultImages = require('../utils/defaultImages');

const CAMPOS_EDITAL_PERMITIDOS = [
  'nome',
  'categoria',
  'organizacao',
  'descricao',
  'periodoInscricao',
  'link',
  'anexos',
  'imagem',
];

const getReportThreshold = () => Number.parseInt(process.env.REPORT_THRESHOLD, 10) || 5;

function createHttpError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function sanitizeEditalInput(dados = {}) {
  const sanitized = {};
  for (const campo of CAMPOS_EDITAL_PERMITIDOS) {
    if (dados[campo] !== undefined) {
      sanitized[campo] = dados[campo];
    }
  }
  return sanitized;
}

function validarPeriodoInscricao(inicio, fim) {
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

async function limparReferenciasEditalEmUsuarios(editalId) {
  await User.updateMany(
    { $or: [{ favoritos: editalId }, { notificacoes: editalId }] },
    { $pull: { favoritos: editalId, notificacoes: editalId } }
  );
}

async function listarEditaisService(query) {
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

async function validarEditalService(idEdital, userId) {
  const edital = await Edital.findById(idEdital);
  if (!edital) {
    throw createHttpError('Edital não encontrado', 404);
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

async function buscarEditalByIdService(idEdital, usuarioId) {
  try {
    const edital = await Edital.findById(idEdital).select('-__v');

    if (!edital) {
      return null;
    }

    const editalObj = edital.toObject();
    const userLoggedIdStr = usuarioId ? usuarioId.toString() : null;

    const validacoes = edital.validadoPor || [];
    const denuncias = edital.denunciadoPor || [];
    const favoritos = edital.favoritadoPor || [];

    editalObj.usuarioJaValidou = Boolean(
      userLoggedIdStr && validacoes.some((val) => val && val.toString() === userLoggedIdStr)
    );
    editalObj.usuarioJaDenunciou = Boolean(
      userLoggedIdStr && denuncias.some((den) => den && den.toString() === userLoggedIdStr)
    );
    editalObj.usuarioJaFavoritou = Boolean(
      userLoggedIdStr && favoritos.some((fav) => fav && fav.toString() === userLoggedIdStr)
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
    logger.error(`Erro no serviço ao buscar edital por ID ${idEdital}:`, error.message, error);
    throw error;
  }
}

async function criarEditalService(dados, idUsuario) {
  const sanitized = sanitizeEditalInput(dados);

  if (sanitized.periodoInscricao) {
    sanitized.periodoInscricao = validarPeriodoInscricao(
      sanitized.periodoInscricao.inicio,
      sanitized.periodoInscricao.fim
    );
  }

  if (!sanitized.imagem || sanitized.imagem.length === 0) {
    const fileName = defaultImages[sanitized.categoria] || defaultImages.Outros;
    sanitized.imagem = [`/assets/default_covers/${fileName}`];
  }

  const novoEdital = new Edital({
    ...sanitized,
    validado: false,
    sugeridoPor: idUsuario,
    validadoPor: [],
    denunciadoPor: [],
    favoritadoPor: [],
    notificadoPor: [],
  });

  return await novoEdital.save();
}

async function atualizarEditalService(id, dadosAtualizados, userId) {
  const edital = await Edital.findById(id);
  if (!edital) {
    return null;
  }

  if (!edital.sugeridoPor || edital.sugeridoPor.toString() !== userId.toString()) {
    throw createHttpError('Você não tem permissão para editar este edital.', 403);
  }

  const camposPermitidos = sanitizeEditalInput(dadosAtualizados);

  if (camposPermitidos.periodoInscricao) {
    const inicio = camposPermitidos.periodoInscricao.inicio ?? edital.periodoInscricao?.inicio;
    const fim = camposPermitidos.periodoInscricao.fim ?? edital.periodoInscricao?.fim;
    camposPermitidos.periodoInscricao = validarPeriodoInscricao(inicio, fim);
  }

  return await Edital.findByIdAndUpdate(id, { $set: camposPermitidos }, { new: true, runValidators: true });
}

async function removerEditalService(id, userId) {
  const edital = await Edital.findById(id);
  if (!edital) {
    return null;
  }

  if (!edital.sugeridoPor || edital.sugeridoPor.toString() !== userId.toString()) {
    throw createHttpError('Você não tem permissão para remover este edital.', 403);
  }

  const editalRemovido = await Edital.findByIdAndDelete(id);
  if (editalRemovido) {
    await limparReferenciasEditalEmUsuarios(id);
  }
  return editalRemovido;
}

async function listarDestaquesService(limit = 6) {
  try {
    const editaisDestaque = await Edital.aggregate([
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
    logger.error('Erro ao buscar editais em destaque (mais favoritos/recentes):', error.message, error);
    throw error;
  }
}

async function denunciarEditalService(editalId, userId) {
  try {
    const edital = await Edital.findById(editalId);

    if (!edital) {
      logger.warn(`Edital com ID ${editalId} não encontrado para denúncia.`);
      throw createHttpError('Edital não encontrado', 404);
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

    const totalDenuncias = atualizado.denunciadoPor.length;
    const threshold = getReportThreshold();

    logger.info(`Edital ${editalId} denunciado por ${userId}. Total de denúncias: ${totalDenuncias}`);

    if (totalDenuncias >= threshold) {
      await Edital.deleteOne({ _id: editalId });
      await limparReferenciasEditalEmUsuarios(editalId);
      logger.info(`Edital ${editalId} excluído automaticamente após atingir ${threshold} denúncias.`);
      return {
        mensagem: `Edital denunciado e excluído automaticamente por atingir ${threshold} denúncias.`,
        editalDeletado: true,
      };
    }

    return {
      mensagem: 'Edital denunciado com sucesso.',
      editalDeletado: false,
      totalDenuncias,
    };
  } catch (error) {
    logger.error(`Erro no serviço ao denunciar edital ${editalId} pelo usuário ${userId}:`, error.message, error);
    throw error;
  }
}

module.exports = {
  listarEditaisService,
  validarEditalService,
  buscarEditalByIdService,
  criarEditalService,
  atualizarEditalService,
  removerEditalService,
  listarDestaquesService,
  denunciarEditalService,
};
