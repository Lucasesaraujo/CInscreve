const rateLimit = require('express-rate-limit');

const isTestEnv = () => process.env.NODE_ENV === 'test';

const visitanteLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { erro: 'Limite de requisições atingido. Tente novamente em alguns minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestEnv,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { erro: 'Muitas tentativas de autenticação. Tente novamente mais tarde.' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: isTestEnv,
});

// Só aplica o rate limit se o usuário NÃO estiver logado
const conditionalRateLimit = (req, res, next) => {
  if (!req.usuario) {
    return visitanteLimiter(req, res, next);
  }
  next();
};

conditionalRateLimit.authLimiter = authLimiter;

module.exports = conditionalRateLimit;
