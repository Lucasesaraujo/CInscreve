const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../models/user');
const Token = require('../models/token');
const Edital = require('../models/edital');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test-refresh-secret';

let mongoServer = null;

async function connectTestDB() {
  if (process.env.MONGO_URI_TEST) {
    await mongoose.connect(process.env.MONGO_URI_TEST);
    return;
  }

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}

async function disconnectTestDB() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
}

async function clearTestDB() {
  await Promise.all([
    User.deleteMany({}),
    Token.deleteMany({}),
    Edital.deleteMany({}),
  ]);
}

async function createUserAndToken(emailPrefix, device = 'jest-test-agent') {
  const email = `${emailPrefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}@example.com`;
  const user = await User.create({
    email,
    user: {
      name: `User ${emailPrefix}`,
      email,
    },
    ngo: {
      name: `NGO ${emailPrefix}`,
      id: Math.floor(Math.random() * 100000) + 1,
    },
  });

  const payload = {
    id: user._id.toString(),
    email: user.email,
  };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '30d' });

  await Token.create({
    userId: user._id,
    accessToken,
    refreshToken,
    dispositivo: device,
    ip: '127.0.0.1',
    expiraEm: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
  });

  const cookies = [`accessToken=${accessToken}`, `refreshToken=${refreshToken}`];

  return { user, accessToken, refreshToken, cookies };
}

module.exports = {
  connectTestDB,
  disconnectTestDB,
  clearTestDB,
  createUserAndToken,
};
