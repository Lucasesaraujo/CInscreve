const express = require('express');
const router = express.Router();
const { listarFavoritos, toggleFavorito, listarSugeridos, listarNotificacoes, toggleNotificacao } = require('../controllers/userController');
const autenticarToken = require('../middlewares/authMiddleware');
const validarObjectId = require('../middlewares/validarObjectID');

// GET Listar editais favoritados /user/favoritos
router.get('/favoritos', autenticarToken, listarFavoritos);

// PATCH Toggle para favoritar/desfavoritar /user/favoritar/:id
router.patch('/favoritar/:id', autenticarToken, validarObjectId(), toggleFavorito);

// GET Listar editais para notificações /user/notificacoes
router.get('/notificacoes', autenticarToken, listarNotificacoes);

// PATCH Toggle para ativar/desativar notificações /user/notificar/:id
router.patch('/notificar/:id', autenticarToken, validarObjectId(), toggleNotificacao);

// GET Buscar editais sugeridos pelo usuário logado
router.get('/sugeridos', autenticarToken, listarSugeridos);

module.exports = router;
