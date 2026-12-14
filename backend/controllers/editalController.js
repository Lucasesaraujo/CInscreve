const { listarEditaisService, validarEditalService, buscarEditalByIdService, criarEditalService, atualizarEditalService, listarDestaquesService, removerEditalService, denunciarEditalService } = require('../services/editalServices');
const logger = require('../config/logger');

// GET Controller para listar os editais
const listarEditais = async (req, res, next) => {
  try {
    const resultado = await listarEditaisService(req.query);
    res.json(resultado);
  } catch (error) {
    next(error);
  }
};

// GET Controller para buscar edital por ID
async function buscarEdital(req, res, next) {
  try {
    const edital = await buscarEditalByIdService(req.params.id, req.usuario?.id);

    if (!edital) {
      const error = new Error('Edital não encontrado.');
      error.status = 404;
      return next(error);
    }

    res.json(edital);
  } catch (error) {
    next(error);
  }
}

// POST Controller para criar um novo edital
const criarEdital = async (req, res, next) => {
  try {
    const novoEdital = await criarEditalService(req.body, req.usuario.id);
    res.status(201).json(novoEdital);
  } catch (error) {
    next(error);
  }
};

// PUT Controller para editar um edital (somente autor)
const atualizarEdital = async (req, res, next) => {
  try {
    const editalAtualizado = await atualizarEditalService(req.params.id, req.body, req.usuario.id);
    if (!editalAtualizado) {
      const error = new Error('Edital não encontrado!');
      error.status = 404;
      return next(error);
    }
    res.json(editalAtualizado);
  } catch (error) {
    next(error);
  }
};

// DELETE Controller para deletar um edital (somente autor)
const removerEdital = async (req, res, next) => {
  try {
    const editalRemovido = await removerEditalService(req.params.id, req.usuario.id);
    if (!editalRemovido) {
      const error = new Error('Edital não encontrado!');
      error.status = 404;
      return next(error);
    }
    res.json({ mensagem: 'Edital removido com sucesso!' });
  } catch (error) {
    next(error);
  }
};

// POST Controller para validar um edital
const validarEdital = async (req, res, next) => {
  try {
    const edital = await validarEditalService(req.params.id, req.usuario.id);
    res.json({ mensagem: 'Edital validado com sucesso!', edital });
  } catch (error) {
    next(error);
  }
};

// GET Controller para listar editais não validados
const listarNaoValidados = async (req, res, next) => {
  try {
    const resultado = await listarEditaisService({ ...req.query, validado: 'false' });
    res.json(resultado.editais);
  } catch (error) {
    next(error);
  }
};

// GET Controller para listar editais em destaque
async function listarDestaques(req, res, next) {
  try {
    const rawLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isNaN(rawLimit) ? 6 : Math.min(Math.max(rawLimit, 1), 50);
    const editais = await listarDestaquesService(limit);
    res.status(200).json({ editais });
  } catch (error) {
    logger.error('Erro no controller ao listar editais em destaque:', error.message, error);
    next(error);
  }
}

// POST Controller para denunciar um edital
async function denunciarEdital(req, res, next) {
  const editalId = req.params.id;
  const userId = req.usuario.id;

  try {
    const resultado = await denunciarEditalService(editalId, userId);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listarEditais,
  criarEdital,
  atualizarEdital,
  removerEdital,
  buscarEdital,
  validarEdital,
  listarNaoValidados,
  listarDestaques,
  denunciarEdital,
};
