// index.js
const app = require('./app');
const connectDB = require('./config/database');
const logger = require('./config/logger');

const PORT = process.env.PORT || 3002;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, '0.0.0.0', () => {
      logger.info(`Servidor rodando em http://localhost:${PORT}`);
    });
  } catch (error) {
    logger.error('Falha ao iniciar servidor:', error.message, error);
    process.exit(1);
  }
}

startServer();
