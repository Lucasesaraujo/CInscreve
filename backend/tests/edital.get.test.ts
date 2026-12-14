import request from 'supertest';
import mongoose from 'mongoose';
import {
  connectTestDB,
  disconnectTestDB,
  clearTestDB,
  createUserAndToken,
  type TestAuthData,
} from './testHelper';
import app from '../src/app';
import User from '../src/models/user';
import Edital, { type IEdital } from '../src/models/edital';

let authData: TestAuthData;
let editalPublico1: IEdital;
let editalPublico2: IEdital;
let editalSugeridoPeloUser: IEdital;
let editalFavoritadoPeloUser: IEdital;

beforeAll(async () => {
  await connectTestDB();
  await clearTestDB();

  authData = await createUserAndToken('get_test_user', 'jest-get-agent');

  editalPublico1 = await Edital.create({
    nome: 'Edital Público Cultura',
    organizacao: 'Org Pública',
    categoria: 'Cultura',
    descricao: 'Descrição do edital público 1.',
    periodoInscricao: {
      inicio: new Date('2025-01-01T00:00:00Z'),
      fim: new Date('2025-02-01T23:59:59Z'),
    },
    validado: true,
    link: 'https://link-publico1.com',
    sugeridoPor: new mongoose.Types.ObjectId(),
    validadoPor: [authData.user._id],
  });

  editalPublico2 = await Edital.create({
    nome: 'Edital Público Música (Especial)',
    organizacao: 'Org Pública',
    categoria: 'Cultura',
    descricao: 'Descrição do edital público 2.',
    periodoInscricao: {
      inicio: new Date('2025-03-01T00:00:00Z'),
      fim: new Date('2025-04-01T23:59:59Z'),
    },
    validado: false,
    link: 'https://link-publico2.com',
    sugeridoPor: new mongoose.Types.ObjectId(),
  });

  editalFavoritadoPeloUser = await Edital.create({
    nome: 'Edital Favoritado',
    organizacao: 'Org Favoritos',
    categoria: 'Educação',
    descricao: 'Descrição do edital favoritado pelo usuário de teste.',
    periodoInscricao: {
      inicio: new Date(Date.now() - 86400000),
      fim: new Date(Date.now() + 2 * 86400000),
    },
    link: 'https://link-favoritado.com',
    sugeridoPor: new mongoose.Types.ObjectId(),
    favoritadoPor: [authData.user._id],
    notificadoPor: [authData.user._id],
  });

  await User.findByIdAndUpdate(authData.user._id, {
    $push: {
      favoritos: editalFavoritadoPeloUser._id,
      notificacoes: editalFavoritadoPeloUser._id,
    },
  });

  editalSugeridoPeloUser = await Edital.create({
    nome: 'Edital Sugerido',
    organizacao: 'Org Teste',
    categoria: 'Tecnologia',
    descricao: 'Descrição do edital sugerido pelo usuário de teste.',
    periodoInscricao: {
      inicio: new Date('2025-05-01T00:00:00Z'),
      fim: new Date('2025-06-01T23:59:59Z'),
    },
    link: 'https://link-sugerido.com',
    sugeridoPor: authData.user._id,
  });
}, 60000);

afterAll(async () => {
  await clearTestDB();
  await disconnectTestDB();
}, 30000);

describe('Health & Docs', () => {
  it('should return 200 on GET /health when DB is connected', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(response.body.db).toBe('connected');
    expect(response.headers['x-request-id']).toBeDefined();
  });

  it('should expose OpenAPI spec on GET /api/docs.json', async () => {
    const response = await request(app).get('/api/docs.json');
    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe('3.0.3');
  });
});

describe('GET /editais', () => {
  it('should return paginated editais', async () => {
    const response = await request(app).get('/editais');

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('editais');
    expect(response.body.editais.length).toBeGreaterThanOrEqual(2);
    expect(response.body.total).toBeGreaterThanOrEqual(4);
  });

  it('should safely handle regex metacharacters and invalid pagination params', async () => {
    const response = await request(app).get('/editais?nome=(Especial)&page=abc&limit=xyz');

    expect(response.status).toBe(200);
    expect(response.body.page).toBe(1);
    expect(response.body.editais.some((e: { nome: string }) => e.nome === editalPublico2.nome)).toBe(true);

    const malformedRegexRes = await request(app).get('/editais?nome=[unclosed(');
    expect(malformedRegexRes.status).toBe(200);
    expect(malformedRegexRes.body.editais).toHaveLength(0);
  });

  it('should filter by area', async () => {
    const response = await request(app).get('/editais?area=Tecnologia');

    expect(response.status).toBe(200);
    expect(response.body.editais).toHaveLength(1);
    expect(response.body.editais[0].nome).toBe(editalSugeridoPeloUser.nome);
  });

  it('should return a single edital by ID without leaking user emails', async () => {
    const response = await request(app).get(`/editais/${editalPublico1._id.toString()}`);

    expect(response.status).toBe(200);
    expect(response.body.nome).toBe(editalPublico1.nome);
    expect(response.body.link).toBe(editalPublico1.link);
    expect(response.body.validacoesCount).toBe(1);
    expect(response.body.validadoPor).toBeUndefined();
    expect(response.body.favoritadoPor).toBeUndefined();
    expect(response.body.denunciadoPor).toBeUndefined();
    expect(response.body.sugeridoPor).toBeUndefined();
  });

  it('should compute usuarioJaValidou and ehAutor when authenticated', async () => {
    const resValidado = await request(app)
      .get(`/editais/${editalPublico1._id.toString()}`)
      .set('Cookie', authData.cookies);

    expect(resValidado.status).toBe(200);
    expect(resValidado.body.usuarioJaValidou).toBe(true);
    expect(resValidado.body.ehAutor).toBe(false);

    const resAutor = await request(app)
      .get(`/editais/${editalSugeridoPeloUser._id.toString()}`)
      .set('Cookie', authData.cookies);

    expect(resAutor.status).toBe(200);
    expect(resAutor.body.ehAutor).toBe(true);
  });

  it('should return 404 for a non-existent edital ID', async () => {
    const nonExistentId = new mongoose.Types.ObjectId();
    const response = await request(app).get(`/editais/${nonExistentId.toString()}`);

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('erro', 'Edital não encontrado.');
  });

  it('should return 400 for an invalid edital ID format', async () => {
    const response = await request(app).get('/editais/invalid-id');

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('erro', 'ID inválido');
  });

  it('should return featured editais even with negative limit query', async () => {
    const response = await request(app).get('/editais/destaque?limit=-5');

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.editais)).toBe(true);
    expect(response.body.editais.length).toBeGreaterThanOrEqual(1);
  });
});

describe('GET /user editais and alertas', () => {
  it('should return favorited editais for the authenticated user', async () => {
    const response = await request(app)
      .get('/user/favoritos')
      .set('Cookie', authData.cookies);

    expect(response.status).toBe(200);
    expect(response.body.favoritos).toHaveLength(1);
    expect(response.body.favoritos[0].nome).toBe(editalFavoritadoPeloUser.nome);
  });

  it('should return upcoming deadline alerts on GET /user/alertas', async () => {
    const response = await request(app)
      .get('/user/alertas')
      .set('Cookie', authData.cookies);

    expect(response.status).toBe(200);
    expect(response.body.alertas).toHaveLength(1);
    expect(response.body.alertas[0].nome).toBe(editalFavoritadoPeloUser.nome);
  });

  it('should return suggested editais for the authenticated user', async () => {
    const response = await request(app)
      .get('/user/sugeridos')
      .set('Cookie', authData.cookies);

    expect(response.status).toBe(200);
    expect(response.body.sugeridos).toHaveLength(1);
    expect(response.body.sugeridos[0].nome).toBe(editalSugeridoPeloUser.nome);
  });

  it('should return 401 for /user/favoritos when unauthenticated', async () => {
    const response = await request(app).get('/user/favoritos');
    expect(response.status).toBe(401);
  });

  it('should block status=em_revisao query bypass and hide non-active editais by ID from non-admins', async () => {
    const adminAuth = await createUserAndToken('get_admin_user', 'jest-get-admin', 'admin');

    const editalEmRevisao = await Edital.create({
      nome: 'Edital Quarentena Secreto',
      organizacao: 'Org Quarentena',
      categoria: 'Saúde',
      descricao: 'Em revisão pela moderação.',
      periodoInscricao: {
        inicio: new Date('2025-05-01T00:00:00Z'),
        fim: new Date('2025-06-01T23:59:59Z'),
      },
      status: 'em_revisao',
      sugeridoPor: authData.user._id,
    });

    const listBypassRes = await request(app).get('/api/editais?status=em_revisao');
    expect(listBypassRes.status).toBe(200);
    expect(
      listBypassRes.body.editais.some((e: { _id: string }) => e._id === editalEmRevisao._id.toString())
    ).toBe(false);

    const detailUserRes = await request(app)
      .get(`/api/editais/${editalEmRevisao._id.toString()}`)
      .set('Cookie', authData.cookies);
    expect(detailUserRes.status).toBe(404);

    const detailAdminRes = await request(app)
      .get(`/api/editais/${editalEmRevisao._id.toString()}`)
      .set('Cookie', adminAuth.cookies);
    expect(detailAdminRes.status).toBe(200);
    expect(detailAdminRes.body.nome).toBe('Edital Quarentena Secreto');
  });
});
