import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import {
  connectTestDB,
  disconnectTestDB,
  clearTestDB,
  createUserAndToken,
} from './testHelper';
import app from '../src/app';
import Token from '../src/models/token';
import Edital, { type IEdital } from '../src/models/edital';
import { hashToken } from '../src/utils/tokenCrypto';

let edital1: IEdital;

beforeAll(async () => {
  await connectTestDB();
  await clearTestDB();

  edital1 = await Edital.create({
    nome: 'Edital 1 para Sessão',
    organizacao: 'Org 1',
    categoria: 'Cultura',
    descricao: 'Descrição do edital de teste 1.',
    periodoInscricao: {
      inicio: new Date('2025-05-01T00:00:00Z'),
      fim: new Date('2025-05-31T23:59:59Z'),
    },
    link: 'https://edital1.com',
    sugeridoPor: new mongoose.Types.ObjectId(),
  });
}, 60000);

afterAll(async () => {
  await clearTestDB();
  await disconnectTestDB();
}, 30000);

describe('User Session Flow & Token Rotation', () => {
  it('should store only hashed tokens in MongoDB (never raw tokens)', async () => {
    const authData = await createUserAndToken('hashed_token_user');
    const tokenDoc = await Token.findOne({ userId: authData.user._id });

    expect(tokenDoc).not.toBeNull();
    expect(tokenDoc?.accessTokenHash).not.toBe(authData.accessToken);
    expect(tokenDoc?.refreshTokenHash).not.toBe(authData.refreshToken);
    expect(tokenDoc?.accessTokenHash).toBe(hashToken(authData.accessToken));
  });

  it('should execute full session flow with refresh token rotation and reuse detection', async () => {
    const authData = await createUserAndToken('session_flow_user');

    // 1. /api/auth/me
    const resMe = await request(app)
      .get('/api/auth/me')
      .set('Cookie', authData.cookies);
    expect(resMe.status).toBe(200);
    expect(resMe.body.usuario.email).toBe(authData.user.email);

    // 2. Toggle favorite on/off
    const resFavOn = await request(app)
      .patch(`/user/favoritar/${edital1._id.toString()}`)
      .set('Cookie', authData.cookies);
    expect(resFavOn.status).toBe(200);
    expect(resFavOn.body.favoritos).toHaveLength(1);

    const resFavOff = await request(app)
      .patch(`/user/favoritar/${edital1._id.toString()}`)
      .set('Cookie', authData.cookies);
    expect(resFavOff.status).toBe(200);
    expect(resFavOff.body.favoritos).toHaveLength(0);

    // 3. Toggle notification on
    const resNotif = await request(app)
      .patch(`/user/notificar/${edital1._id.toString()}`)
      .set('Cookie', authData.cookies);
    expect(resNotif.status).toBe(200);
    expect(resNotif.body.notificacoes).toHaveLength(1);

    // 4. Create edital and check /user/sugeridos
    const resCreate = await request(app)
      .post('/editais')
      .set('Cookie', authData.cookies)
      .send({
        nome: 'Edital Criado na Sessão',
        organizacao: 'Org Teste',
        categoria: 'Tecnologia',
        descricao: 'Descrição do edital de teste.',
        periodoInscricao: {
          inicio: '2025-05-01T00:00:00Z',
          fim: '2025-05-31T23:59:59Z',
        },
        link: 'https://novoedital.com',
      });
    expect(resCreate.status).toBe(201);

    const resSugeridos = await request(app)
      .get('/user/sugeridos')
      .set('Cookie', authData.cookies);
    expect(resSugeridos.status).toBe(200);
    expect(resSugeridos.body.sugeridos).toHaveLength(1);

    // 5. Refresh rotates both accessToken and refreshToken
    const resRefresh = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', authData.cookies);
    expect(resRefresh.status).toBe(200);
    const setCookieHeader = resRefresh.headers['set-cookie'] as unknown as string[];
    expect(setCookieHeader).toBeDefined();
    const newAccessCookie = setCookieHeader.find((c) => c.startsWith('accessToken='))?.split(';')[0] ?? '';
    const newRefreshCookie = setCookieHeader.find((c) => c.startsWith('refreshToken='))?.split(';')[0] ?? '';
    expect(newAccessCookie).toBeTruthy();
    expect(newRefreshCookie).toBeTruthy();

    // 6. Logout revokes new token
    const resLogout = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', [newAccessCookie]);
    expect(resLogout.status).toBe(200);

    // 7. Reusing old refresh token triggers family revocation (403)
    const resReuse = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', authData.cookies);
    expect(resReuse.status).toBe(403);
    expect(resReuse.body.erro).toContain('Reuso');

    const remainingTokens = await Token.countDocuments({ tokenFamily: authData.tokenFamily });
    expect(remainingTokens).toBe(0);
  });

  it('should reject an expired JWT accessToken even if Token.expiraEm in DB is in the future', async () => {
    const authData = await createUserAndToken('expired_jwt_user');
    const expiredAccessToken = jwt.sign(
      { id: authData.user._id.toString(), email: authData.user.email },
      process.env.JWT_SECRET!,
      { expiresIn: -10 }
    );

    await Token.create({
      userId: authData.user._id,
      accessTokenHash: hashToken(expiredAccessToken),
      refreshTokenHash: hashToken(`${authData.refreshToken}_expired_case`),
      tokenFamily: `${authData.tokenFamily}_expired`,
      revoked: false,
      dispositivo: 'jest-expired',
      ip: '127.0.0.1',
      expiraEm: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
    });

    const response = await request(app)
      .get('/user/favoritos')
      .set('Cookie', [`accessToken=${expiredAccessToken}`]);

    expect(response.status).toBe(403);
  });

  it('should authenticate with ENABLE_DEV_AUTH=true and reject wrong password', async () => {
    const previousDevAuth = process.env.ENABLE_DEV_AUTH;
    const previousExtUrl = process.env.EXTERNAL_AUTH_API_URL;
    process.env.ENABLE_DEV_AUTH = 'true';
    delete process.env.EXTERNAL_AUTH_API_URL;

    try {
      const okRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'ong1@gmail.com', password: '123456' });
      expect(okRes.status).toBe(200);
      expect(okRes.body.usuario.email).toBe('ong1@gmail.com');
      expect(okRes.headers['set-cookie']).toBeDefined();

      const badRes = await request(app)
        .post('/api/auth/login')
        .send({ email: 'ong1@gmail.com', password: 'wrong' });
      expect(badRes.status).toBe(503);
    } finally {
      process.env.ENABLE_DEV_AUTH = previousDevAuth;
      if (previousExtUrl !== undefined) {
        process.env.EXTERNAL_AUTH_API_URL = previousExtUrl;
      }
    }
  });

  it('should enforce atomic refresh token rotation under concurrent requests', async () => {
    const authData = await createUserAndToken('concurrent_refresh_user');

    const [resA, resB] = await Promise.all([
      request(app).post('/api/auth/refresh').set('Cookie', authData.cookies),
      request(app).post('/api/auth/refresh').set('Cookie', authData.cookies),
    ]);

    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([200, 403]);
  });
});
