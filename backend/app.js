// app.js
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const logger = require('./config/logger');
require('dotenv').config();

const editalRoutes = require('./routes/editalRoutes');
const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();

const corsOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
  : ['http://localhost:5002'];

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

app.use(cors({
  origin: corsOrigins,
  credentials: true,
}));

app.use('/assets', express.static('assets'));

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.use('/editais', editalRoutes);
app.use('/user', userRoutes);
app.use('/api/auth', authRoutes);

// Middleware de tratamento de erros global (SEMPRE POR ÚLTIMO)
app.use((err, req, res, next) => {
  logger.error(`Erro inesperado: ${err.message}`, {
    stack: err.stack,
    requestUrl: req.originalUrl,
    requestMethod: req.method,
    ip: req.ip,
  });

  if (err.name === 'ValidationError') {
    return res.status(400).json({ erro: err.message, detalhes: err.errors });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ erro: 'ID inválido' });
  }
  if (err.status) {
    return res.status(err.status).json({ erro: err.message });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'campo';
    return res.status(409).json({ erro: `O ${field} já está em uso.`, campo: field });
  }

  return res.status(500).json({ erro: 'Erro interno do servidor.' });
});

module.exports = app;
