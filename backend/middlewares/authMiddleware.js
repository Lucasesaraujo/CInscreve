const Token = require('../models/token');
const jwt = require('jsonwebtoken');
const logger = require('../config/logger');

async function verificarSessaoPorCookie(accessToken) {
  const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);

  const token = await Token.findOne({ accessToken }).populate('userId');
  if (!token || token.expiraEm < new Date() || !token.userId) {
    return null;
  }

  if (token.userId._id.toString() !== decoded.id) {
    return null;
  }

  return {
    id: token.userId._id.toString(),
    email: token.userId.email,
    nome: token.userId.user?.name || token.userId.nome || token.userId.name,
  };
}

const autenticarToken = async (req, res, next) => {
  const accessToken = req.cookies?.accessToken;

  if (!accessToken) {
    logger.warn('Tentativa de acesso sem Access Token fornecido.');
    return res.status(401).json({ erro: 'Token não fornecido' });
  }

  try {
    const usuario = await verificarSessaoPorCookie(accessToken);

    if (!usuario) {
      logger.warn('Tentativa de acesso com Access Token inválido, expirado ou revogado.');
      return res.status(403).json({ erro: 'Token inválido, expirado ou revogado' });
    }

    req.usuario = usuario;
    next();
  } catch (error) {
    logger.error('Erro ao autenticar token: ', error.message, error);
    const statusCode =
      error.status ||
      (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError' ? 403 : 500);

    return res.status(statusCode).json({ erro: 'Falha na autenticação do token.' });
  }
};

const autenticarTokenOpcional = async (req, res, next) => {
  const accessToken = req.cookies?.accessToken;
  if (!accessToken) {
    return next();
  }

  try {
    const usuario = await verificarSessaoPorCookie(accessToken);
    if (usuario) {
      req.usuario = usuario;
    }
  } catch (error) {
    logger.debug(`Token opcional ignorado: ${error.message}`);
  }

  next();
};

autenticarToken.opcional = autenticarTokenOpcional;

module.exports = autenticarToken;
