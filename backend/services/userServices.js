const Usuario = require('../models/user');
const Edital = require('../models/edital');
const logger = require('../config/logger');

function createHttpError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function listarFavoritosService(userId) {
  try {
    const usuario = await Usuario.findById(userId).populate('favoritos');

    if (!usuario) {
      logger.warn(`Usuário com ID ${userId} não encontrado no serviço de listar favoritos.`);
      throw createHttpError('Usuário não encontrado', 404);
    }

    logger.info(`Editais favoritos listados para o usuário: ${userId}`);
    return usuario.favoritos;
  } catch (error) {
    logger.error('Erro no serviço ao listar favoritos:', error.message, error);
    throw error;
  }
}

async function listarNotificacoesService(userId) {
  try {
    const usuario = await Usuario.findById(userId).populate('notificacoes');

    if (!usuario) {
      logger.warn(`Usuário com ID ${userId} não encontrado no serviço de listar notificações.`);
      throw createHttpError('Usuário não encontrado', 404);
    }

    logger.info(`Editais para notificação listados para o usuário: ${userId}`);
    return usuario.notificacoes;
  } catch (error) {
    logger.error('Erro no serviço ao listar notificações:', error.message, error);
    throw error;
  }
}

async function toggleRelacaoEditalUsuario(userId, editalId, campoUsuario, campoEdital, acaoLabel) {
  const [usuario, edital] = await Promise.all([
    Usuario.findById(userId),
    Edital.findById(editalId),
  ]);

  if (!usuario) {
    throw createHttpError('Usuário não encontrado', 404);
  }
  if (!edital) {
    throw createHttpError('Edital não encontrado', 404);
  }

  const listaAtual = usuario[campoUsuario] || [];
  const jaPresente = listaAtual.some((itemId) => itemId.toString() === editalId.toString());

  const opUsuario = jaPresente
    ? { $pull: { [campoUsuario]: edital._id } }
    : { $addToSet: { [campoUsuario]: edital._id } };

  const opEdital = jaPresente
    ? { $pull: { [campoEdital]: usuario._id } }
    : { $addToSet: { [campoEdital]: usuario._id } };

  const [usuarioAtualizado] = await Promise.all([
    Usuario.findByIdAndUpdate(usuario._id, opUsuario, { new: true }).populate(campoUsuario),
    Edital.findByIdAndUpdate(edital._id, opEdital, { new: true }),
  ]);

  const mensagem = jaPresente
    ? `Edital removido ${acaoLabel}`
    : `Edital adicionado ${acaoLabel}`;

  return {
    mensagem,
    itens: usuarioAtualizado[campoUsuario],
  };
}

async function toggleFavoritoService(userId, editalId) {
  try {
    const { mensagem, itens } = await toggleRelacaoEditalUsuario(
      userId,
      editalId,
      'favoritos',
      'favoritadoPor',
      'dos favoritos/aos favoritos'
    );
    const mensagemFinal = mensagem.includes('removido')
      ? 'Edital removido dos favoritos'
      : 'Edital adicionado aos favoritos';

    logger.info(`Favorito alternado para o Edital ${editalId} pelo Usuário ${userId}. Estado: ${mensagemFinal}`);
    return { mensagem: mensagemFinal, favoritos: itens };
  } catch (error) {
    logger.error('Erro no serviço ao alternar favorito:', error.message, error);
    throw error;
  }
}

async function toggleNotificacaoService(userId, editalId) {
  try {
    const { mensagem, itens } = await toggleRelacaoEditalUsuario(
      userId,
      editalId,
      'notificacoes',
      'notificadoPor',
      'das notificações/às notificações'
    );
    const mensagemFinal = mensagem.includes('removido')
      ? 'Edital removido das notificações'
      : 'Edital adicionado às notificações';

    logger.info(`Notificação alternada para o Edital ${editalId} pelo Usuário ${userId}. Estado: ${mensagemFinal}`);
    return { mensagem: mensagemFinal, notificacoes: itens };
  } catch (error) {
    logger.error('Erro no serviço ao alternar notificação:', error.message, error);
    throw error;
  }
}

async function listarSugeridosService(userId) {
  try {
    if (!userId) {
      logger.warn('Tentativa de buscar editais sugeridos sem userId no serviço.');
      throw createHttpError('ID do usuário não encontrado na requisição.', 400);
    }

    const editaisSugeridos = await Edital.find({ sugeridoPor: userId });

    logger.info(`Editais sugeridos encontrados para o usuário ${userId}: ${editaisSugeridos.length}`);
    return editaisSugeridos;
  } catch (error) {
    logger.error('Erro no serviço ao buscar editais sugeridos pelo usuário:', error.message, error);
    throw error;
  }
}

module.exports = {
  listarFavoritosService,
  toggleFavoritoService,
  listarSugeridosService,
  listarNotificacoesService,
  toggleNotificacaoService,
};
