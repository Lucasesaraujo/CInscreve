import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User, { type IUser } from '../src/models/user';
import Token from '../src/models/token';
import Edital from '../src/models/edital';
import { hashToken, createTokenFamily } from '../src/utils/tokenCrypto';
import type { UserRole } from '../src/types/domain';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test-refresh-secret';

let mongoServer: MongoMemoryServer | null = null;

export async function connectTestDB(): Promise<void> {
  if (process.env.MONGO_URI_TEST) {
    await mongoose.connect(process.env.MONGO_URI_TEST);
    return;
  }

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}

export async function disconnectTestDB(): Promise<void> {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = null;
  }
}

export async function clearTestDB(): Promise<void> {
  await Promise.all([
    User.deleteMany({}),
    Token.deleteMany({}),
    Edital.deleteMany({}),
  ]);
}

export interface TestAuthData {
  user: IUser;
  accessToken: string;
  refreshToken: string;
  tokenFamily: string;
  cookies: string[];
}

export async function createUserAndToken(
  emailPrefix: string,
  device = 'jest-test-agent',
  role: UserRole = 'user'
): Promise<TestAuthData> {
  const email = `${emailPrefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}@example.com`;
  const user = await User.create({
    email,
    role,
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

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '1h' });
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, { expiresIn: '30d' });
  const tokenFamily = createTokenFamily();

  await Token.create({
    userId: user._id,
    accessTokenHash: hashToken(accessToken),
    refreshTokenHash: hashToken(refreshToken),
    tokenFamily,
    revoked: false,
    dispositivo: device,
    ip: '127.0.0.1',
    expiraEm: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
  });

  const cookies = [`accessToken=${accessToken}`, `refreshToken=${refreshToken}`];

  return { user, accessToken, refreshToken, tokenFamily, cookies };
}
