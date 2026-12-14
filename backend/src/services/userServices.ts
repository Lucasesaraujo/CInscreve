import Usuario from '../models/user';
import Edital from '../models/edital';
import logger from '../config/logger';
import { createHttpError } from '../utils/httpError';

export async function listarFavoritosService(userId: string) {
  try {
    const usuario = await Usuario.findById(userId).populate('favoritos');

    if (!usuario) {
      logger.warn(`Usuário com ID ${userId} não encontrado no serviço de listar favoritos.`);
      throw createHttpError('Usuário não encontrado', 404);
    }

    logger.info(`Editais favoritos listados para o usuário: ${userId}`);
    return usuario.favoritos;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Erro no serviço ao listar favoritos: ${message}`);
    throw error;
  }
}

export async function listarNotificacoesService(userId: string) {
  try {
    const usuario = await Usuario.findById(userId).populate('notificacoes');

    if (!usuario) {
      logger.warn(`Usuário com ID ${userId} não encontrado no serviço de listar notificações.`);
      throw createHttpError('Usuário não encontrado', 404);
    }

    logger.info(`Editais para notificação listados para o usuário: ${userId}`);
    return usuario.notificacoes;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Erro no serviço ao listar notificações: ${message}`);
    throw error;
  }
}

export async function listarAlertasPrazosService(userId: string) {
  const usuario = await Usuario.findById(userId);
  if (!usuario) {
    throw createHttpError('Usuário não encontrado', 404);
  }

  if (!usuario.notificacoes || usuario.notificacoes.length === 0) {
    return [];
  }

  const agora = new Date();
  const limite = new Date(agora.getTime() + 7 * 24 * 60 * 60 * 1000);

  return Edital.find({
    _id: { $in: usuario.notificacoes },
    status: 'ativo',
    'periodoInscricao.fim': { $gte: agora, $lte: limite },
  })
    .sort({ 'periodoInscricao.fim': 1 })
    .select('nome organizacao categoria periodoInscricao link');
}

async function toggleRelacaoEditalUsuario(
  userId: string,
  editalId: string,
  campoUsuario: 'favoritos' | 'notificacoes',
  campoEdital: 'favoritadoPor' | 'notificadoPor'
) {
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

  return {
    removido: jaPresente,
    itens: usuarioAtualizado ? usuarioAtualizado[campoUsuario] : [],
  };
}

export async function toggleFavoritoService(userId: string, editalId: string) {
  try {
    const { removido, itens } = await toggleRelacaoEditalUsuario(
      userId,
      editalId,
      'favoritos',
      'favoritadoPor'
    );
    const mensagem = removido
      ? 'Edital removido dos favoritos'
      : 'Edital adicionado aos favoritos';

    logger.info(`Favorito alternado para o Edital ${editalId} pelo Usuário ${userId}. Estado: ${mensagem}`);
    return { mensagem, favoritos: itens };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Erro no serviço ao alternar favorito: ${message}`);
    throw error;
  }
}

export async function toggleNotificacaoService(userId: string, editalId: string) {
  try {
    const { removido, itens } = await toggleRelacaoEditalUsuario(
      userId,
      editalId,
      'notificacoes',
      'notificadoPor'
    );
    const mensagem = removido
      ? 'Edital removido das notificações'
      : 'Edital adicionado às notificações';

    logger.info(`Notificação alternada para o Edital ${editalId} pelo Usuário ${userId}. Estado: ${mensagem}`);
    return { mensagem, notificacoes: itens };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Erro no serviço ao alternar notificação: ${message}`);
    throw error;
  }
}

export async function listarSugeridosService(userId: string) {
  try {
    if (!userId) {
      logger.warn('Tentativa de buscar editais sugeridos sem userId no serviço.');
      throw createHttpError('ID do usuário não encontrado na requisição.', 400);
    }

    const editaisSugeridos = await Edital.find({ sugeridoPor: userId, status: { $ne: 'arquivado' } });

    logger.info(`Editais sugeridos encontrados para o usuário ${userId}: ${editaisSugeridos.length}`);
    return editaisSugeridos;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Erro no serviço ao buscar editais sugeridos pelo usuário: ${message}`);
    throw error;
  }
}
