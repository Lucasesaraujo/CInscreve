const express = require('express');
const {
  listarEditais, criarEdital, removerEdital, atualizarEdital,
  buscarEdital, validarEdital, listarNaoValidados, listarDestaques, denunciarEdital
} = require('../controllers/editalController');

const autenticarToken = require('../middlewares/authMiddleware');
const rateLimit = require('../middlewares/reqMiddleware');
const validarObjectId = require('../middlewares/validarObjectID');

const router = express.Router();

// Rota: /editais/...

// ########## ROTAS COM USUÁRIO DESLOGADO OU LOGADO ##########
router.get('/', autenticarToken.opcional, rateLimit, listarEditais);
router.get('/nao-validados', autenticarToken.opcional, rateLimit, listarNaoValidados);
router.get('/destaque', autenticarToken.opcional, rateLimit, listarDestaques);
router.get('/:id', autenticarToken.opcional, rateLimit, validarObjectId(), buscarEdital);

// ########### ROTAS COM USUÁRIO LOGADO ##########
router.post('/', autenticarToken, criarEdital);
router.put('/:id', autenticarToken, validarObjectId(), atualizarEdital);
router.delete('/:id', autenticarToken, validarObjectId(), removerEdital);
router.post('/:id/validar', autenticarToken, validarObjectId(), validarEdital);
router.post('/:id/denunciar', autenticarToken, validarObjectId(), denunciarEdital);

module.exports = router;
