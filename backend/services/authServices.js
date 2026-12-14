const axios = require('axios');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const Token = require('../models/token');
const { gerarTokens } = require('../utils/gerarToken');
const logger = require('../config/logger');

async function loginService(email, password, userAgent, ip) {
  try {
    const resposta = await axios.post(
      process.env.EXTERNAL_AUTH_API_URL,
      { email, password },
      { headers: { 'Content-Type': 'application/json' } }
    );

    const dadosUsuarioExterno = resposta.data;

    const usuarioLocal = await User.findOneAndUpdate(
      { email: dadosUsuarioExterno.user.email },
      {
        $set: {
          user: {
            name: dadosUsuarioExterno.user.name,
            email: dadosUsuarioExterno.user.email,
          },
          ngo: {
            id: dadosUsuarioExterno.ngo.id,
            name: dadosUsuarioExterno.ngo.name,
            description: dadosUsuarioExterno.ngo.description,
            pix: dadosUsuarioExterno.ngo.pix,
            is_formalized: dadosUsuarioExterno.ngo.is_formalized,
            start_year: dadosUsuarioExterno.ngo.start_year,
            contact_phone: dadosUsuarioExterno.ngo.contact_phone,
            instagram_link: dadosUsuarioExterno.ngo.instagram_link,
            x_link: dadosUsuarioExterno.ngo.x_link,
            facebook_link: dadosUsuarioExterno.ngo.facebook_link,
            pix_qr_code_link: dadosUsuarioExterno.ngo.pix_qr_code_link,
            site: dadosUsuarioExterno.ngo.site,
            gallery_images_url: dadosUsuarioExterno.ngo.gallery_images_url,
            cover_photo_url: dadosUsuarioExterno.ngo.cover_photo_url,
            logo_photo_url: dadosUsuarioExterno.ngo.logo_photo_url,
            skills: dadosUsuarioExterno.ngo.skills,
            causes: dadosUsuarioExterno.ngo.causes,
            sustainable_development_goals: dadosUsuarioExterno.ngo.sustainable_development_goals,
          },
        },
      },
      { upsert: true, new: true }
    );

    const { accessToken, refreshToken } = gerarTokens({
      id: usuarioLocal._id.toString(),
      email: usuarioLocal.email,
    });

    await Token.deleteMany({
      userId: usuarioLocal._id,
      dispositivo: userAgent,
      ip,
    });

    const expiracao = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
    await Token.create({
      userId: usuarioLocal._id,
      accessToken,
      refreshToken,
      dispositivo: userAgent,
      ip,
      expiraEm: expiracao,
    });

    logger.info(`Login bem-sucedido para o email: ${email}`);
    return { usuario: usuarioLocal, accessToken, refreshToken };
  } catch (error) {
    logger.error(
      `Erro no serviço de login para ${email}:`,
      error.response?.data || error.message,
      error
    );
    throw error;
  }
}

async function getUserService(userPayload) {
  try {
    logger.info(`Buscando dados completos do usuário logado: ID ${userPayload.id}`);

    const usuario = await User.findOne({ email: userPayload.email });
    if (!usuario) {
      const error = new Error('Usuário não encontrado no banco de dados');
      error.status = 404;
      throw error;
    }

    return usuario;
  } catch (err) {
    logger.error(`Erro ao buscar usuário: ${err.message}`);
    throw err;
  }
}

async function logoutService(accessToken) {
  try {
    const resultado = await Token.deleteOne({ accessToken });
    if (resultado.deletedCount === 0) {
      logger.warn('Tentativa de logout de token não encontrado ou já removido.');
      const error = new Error('Token não encontrado ou já removido');
      error.status = 404;
      throw error;
    }
    logger.info('Logout realizado com sucesso.');
    return true;
  } catch (error) {
    logger.error('Erro no serviço de logout:', error.message, error);
    throw error;
  }
}

async function renewTokenService(refreshToken) {
  if (!refreshToken) {
    const error = new Error('Refresh Token ausente');
    error.status = 401;
    throw error;
  }

  const tokenDB = await Token.findOne({ refreshToken });
  if (!tokenDB || tokenDB.expiraEm < new Date()) {
    const error = new Error('Refresh Token inválido ou expirado no banco de dados');
    error.status = 403;
    throw error;
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch (err) {
    logger.warn('Refresh Token inválido ou expirado ao verificar JWT:', err.message);
    const error = new Error('Refresh Token inválido');
    error.status = 403;
    throw error;
  }

  const usuario = await User.findById(decoded.id);
  if (!usuario) {
    logger.warn(`Usuário com ID ${decoded.id} não encontrado para renovação de token.`);
    const error = new Error('Usuário associado ao Refresh Token não encontrado');
    error.status = 403;
    throw error;
  }

  const payload = {
    id: decoded.id,
    email: decoded.email,
  };

  const newAccessToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });

  tokenDB.accessToken = newAccessToken;
  await tokenDB.save();

  logger.info(`Access Token renovado para o usuário ID: ${decoded.id}`);
  return newAccessToken;
}

module.exports = {
  loginService,
  getUserService,
  logoutService,
  renewTokenService,
};
