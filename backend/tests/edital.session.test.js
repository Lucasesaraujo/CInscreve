const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const {
  connectTestDB,
  disconnectTestDB,
  clearTestDB,
  createUserAndToken,
} = require('./testHelper');
const app = require('../app');
const Token = require('../models/token');
const Edital = require('../models/edital');

let edital1;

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

describe('User Session Flow', () => {
  it('should execute full authenticated session flow: me, create, favorite, notify, refresh, and logout', async () => {
    const authData = await createUserAndToken('session_flow_user');

    // 1. /api/auth/me
    const resMe = await request(app)
      .get('/api/auth/me')
      .set('Cookie', authData.cookies);
    expect(resMe.status).toBe(200);
    expect(resMe.body.usuario.email).toBe(authData.user.email);

    // 2. Toggle favorite on/off
    const resFavOn = await request(app)
      .patch(`/user/favoritar/${edital1._id}`)
      .set('Cookie', authData.cookies);
    expect(resFavOn.status).toBe(200);
    expect(resFavOn.body.favoritos).toHaveLength(1);

    const resFavOff = await request(app)
      .patch(`/user/favoritar/${edital1._id}`)
      .set('Cookie', authData.cookies);
    expect(resFavOff.status).toBe(200);
    expect(resFavOff.body.favoritos).toHaveLength(0);

    // 3. Toggle notification on
    const resNotif = await request(app)
      .patch(`/user/notificar/${edital1._id}`)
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

    // 5. Refresh access token
    const resRefresh = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', authData.cookies);
    expect(resRefresh.status).toBe(200);
    const setCookieHeader = resRefresh.headers['set-cookie'];
    expect(setCookieHeader).toBeDefined();
    const refreshedAccessCookie = setCookieHeader.find((c) => c.startsWith('accessToken=')).split(';')[0];

    // 6. Logout revokes token
    const resLogout = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', [refreshedAccessCookie]);
    expect(resLogout.status).toBe(200);

    // 7. Revoked token is rejected
    const resAfterLogout = await request(app)
      .get('/user/favoritos')
      .set('Cookie', [refreshedAccessCookie]);
    expect(resAfterLogout.status).toBe(403);
  });

  it('should reject an expired JWT accessToken even if Token.expiraEm in DB is in the future', async () => {
    const authData = await createUserAndToken('expired_jwt_user');
    const expiredAccessToken = jwt.sign(
      { id: authData.user._id.toString(), email: authData.user.email },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );

    await Token.create({
      userId: authData.user._id,
      accessToken: expiredAccessToken,
      refreshToken: `${authData.refreshToken}_expired_case`,
      dispositivo: 'jest-expired',
      ip: '127.0.0.1',
      expiraEm: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
    });

    const response = await request(app)
      .get('/user/favoritos')
      .set('Cookie', [`accessToken=${expiredAccessToken}`]);

    expect(response.status).toBe(403);
  });
});
