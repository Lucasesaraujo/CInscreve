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
import Edital, { type IEdital } from '../src/models/edital';

let auth1: TestAuthData;
let auth2: TestAuthData;
let auth3: TestAuthData;
let auth4: TestAuthData;
let auth5: TestAuthData;
let adminAuth: TestAuthData;
let editalSugeridoPeloUser: IEdital;
let editalNaoValidado: IEdital;

beforeAll(async () => {
  process.env.REPORT_THRESHOLD = '2';
  await connectTestDB();
  await clearTestDB();

  auth1 = await createUserAndToken('validate_user1', 'jest-validate-1');
  auth2 = await createUserAndToken('validate_user2', 'jest-validate-2');
  auth3 = await createUserAndToken('validate_user3', 'jest-validate-3');
  auth4 = await createUserAndToken('validate_user4', 'jest-validate-4');
  auth5 = await createUserAndToken('validate_user5', 'jest-validate-5');
  adminAuth = await createUserAndToken('validate_admin', 'jest-validate-admin', 'admin');

  editalSugeridoPeloUser = await Edital.create({
    nome: 'Edital Sugerido para Validação',
    categoria: 'Tecnologia',
    organizacao: 'Startup Tech',
    descricao: 'Descrição do edital sugerido para testes de validação.',
    periodoInscricao: {
      inicio: new Date('2025-05-01T00:00:00Z'),
      fim: new Date('2025-06-01T23:59:59Z'),
    },
    sugeridoPor: auth1.user._id,
    link: 'https://link.com/tech',
  });

  editalNaoValidado = await Edital.create({
    nome: 'Edital Não Validado',
    categoria: 'Meio Ambiente',
    organizacao: 'Eco Org',
    descricao: 'Descrição do edital que será validado no teste.',
    periodoInscricao: {
      inicio: new Date('2025-07-01T00:00:00Z'),
      fim: new Date('2025-08-01T23:59:59Z'),
    },
    sugeridoPor: new mongoose.Types.ObjectId(),
    link: 'https://link.com/eco',
  });
}, 60000);

afterAll(async () => {
  delete process.env.REPORT_THRESHOLD;
  await clearTestDB();
  await disconnectTestDB();
}, 30000);

describe('POST /editais/:id/validar, /denunciar, and admin moderation', () => {
  it('should allow a user to validate an edital for the first time', async () => {
    const response = await request(app)
      .post(`/editais/${editalNaoValidado._id.toString()}/validar`)
      .set('Cookie', auth1.cookies);

    expect(response.status).toBe(200);
    expect(response.body.edital.validadoPor).toHaveLength(1);
    expect(response.body.edital.validado).toBe(false);
  });

  it('should return 400 if user tries to validate an edital they already validated', async () => {
    const response = await request(app)
      .post(`/editais/${editalNaoValidado._id.toString()}/validar`)
      .set('Cookie', auth1.cookies);

    expect(response.status).toBe(400);
    expect(response.body.erro).toContain('já validou');
  });

  it('should allow multiple users to validate an edital and set it to valid after 3 validations', async () => {
    const res2 = await request(app)
      .post(`/editais/${editalNaoValidado._id.toString()}/validar`)
      .set('Cookie', auth2.cookies);
    expect(res2.status).toBe(200);
    expect(res2.body.edital.validado).toBe(false);

    const res3 = await request(app)
      .post(`/editais/${editalNaoValidado._id.toString()}/validar`)
      .set('Cookie', auth3.cookies);
    expect(res3.status).toBe(200);
    expect(res3.body.edital.validadoPor).toHaveLength(3);
    expect(res3.body.edital.validado).toBe(true);
  });

  it('should return 400 if the suggester tries to validate their own edital', async () => {
    const response = await request(app)
      .post(`/editais/${editalSugeridoPeloUser._id.toString()}/validar`)
      .set('Cookie', auth1.cookies);

    expect(response.status).toBe(400);
  });

  it('should return 404 if edital to validate is not found', async () => {
    const nonExistentId = new mongoose.Types.ObjectId();
    const response = await request(app)
      .post(`/editais/${nonExistentId.toString()}/validar`)
      .set('Cookie', auth1.cookies);

    expect(response.status).toBe(404);
  });

  it('should return 401 if user is not authenticated', async () => {
    const nonAuthResponse = await request(app)
      .post(`/editais/${editalNaoValidado._id.toString()}/validar`);

    expect(nonAuthResponse.status).toBe(401);
    expect(nonAuthResponse.body).toHaveProperty('erro', 'Token não fornecido');
  });

  it('should quarantine reported edital and allow admin moderation (RBAC)', async () => {
    const resBlock = await request(app)
      .post(`/editais/${editalNaoValidado._id.toString()}/denunciar`)
      .set('Cookie', auth1.cookies);
    expect(resBlock.status).toBe(400);

    const res1 = await request(app)
      .post(`/editais/${editalNaoValidado._id.toString()}/denunciar`)
      .set('Cookie', auth4.cookies);
    expect(res1.status).toBe(200);
    expect(res1.body.emRevisao).toBe(false);

    const resDup = await request(app)
      .post(`/editais/${editalNaoValidado._id.toString()}/denunciar`)
      .set('Cookie', auth4.cookies);
    expect(resDup.status).toBe(409);

    const res2 = await request(app)
      .post(`/editais/${editalNaoValidado._id.toString()}/denunciar`)
      .set('Cookie', auth5.cookies);
    expect(res2.status).toBe(200);
    expect(res2.body.emRevisao).toBe(true);

    // Non-admin blocked from moderation queue
    const resForbidden = await request(app)
      .get('/editais/moderacao')
      .set('Cookie', auth1.cookies);
    expect(resForbidden.status).toBe(403);

    // Admin sees quarantined edital and approves it
    const resQueue = await request(app)
      .get('/editais/moderacao')
      .set('Cookie', adminAuth.cookies);
    expect(resQueue.status).toBe(200);
    expect(resQueue.body.editais).toHaveLength(1);

    const resApprove = await request(app)
      .patch(`/editais/${editalNaoValidado._id.toString()}/moderar`)
      .set('Cookie', adminAuth.cookies)
      .send({ acao: 'aprovar' });
    expect(resApprove.status).toBe(200);
    expect(resApprove.body.edital.status).toBe('ativo');
    expect(resApprove.body.edital.denunciadoPor).toHaveLength(0);
  });
});
