const express = require('express');
const { loginUsuario, getUsuarioLogado, logoutUsuario, renovarAccessToken } = require('../controllers/authController');
const autenticarToken = require('../middlewares/authMiddleware');
const { authLimiter } = require('../middlewares/reqMiddleware');
const router = express.Router();

// POST /api/auth/login
router.post('/login', authLimiter, loginUsuario);

// POST /api/auth/logout
router.post('/logout', autenticarToken, logoutUsuario);

// GET /api/auth/me
router.get('/me', autenticarToken, getUsuarioLogado);

// POST /api/auth/refresh
router.post('/refresh', authLimiter, renovarAccessToken);

module.exports = router;
