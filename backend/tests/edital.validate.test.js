const request = require('supertest');
const mongoose = require('mongoose');
const {
  connectTestDB,
  disconnectTestDB,
  clearTestDB,
  createUserAndToken,
} = require('./testHelper');
const app = require('../app');
const Edital = require('../models/edital');

let auth1;
let auth2;
let auth3;
let auth4;
let editalSugeridoPeloUser;
let editalNaoValidado;

beforeAll(async () => {
  await connectTestDB();
  await clearTestDB();

  auth1 = await createUserAndToken('validate_user1', 'jest-validate-1');
  auth2 = await createUserAndToken('validate_user2', 'jest-validate-2');
  auth3 = await createUserAndToken('validate_user3', 'jest-validate-3');
  auth4 = await createUserAndToken('validate_user4', 'jest-validate-4');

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
  await clearTestDB();
  await disconnectTestDB();
}, 30000);

describe('POST /editais/:id/validar and /denunciar', () => {
  it('should allow a user to validate an edital for the first time', async () => {
    const response = await request(app)
      .post(`/editais/${editalNaoValidado._id}/validar`)
      .set('Cookie', auth1.cookies);

    expect(response.status).toBe(200);
    expect(response.body.edital.validadoPor).toHaveLength(1);
    expect(response.body.edital.validado).toBe(false);
  });

  it('should return 400 if user tries to validate an edital they already validated', async () => {
    const response = await request(app)
      .post(`/editais/${editalNaoValidado._id}/validar`)
      .set('Cookie', auth1.cookies);

    expect(response.status).toBe(400);
    expect(response.body.erro).toContain('já validou');
  });

  it('should allow multiple users to validate an edital and set it to valid after 3 validations', async () => {
    const res2 = await request(app)
      .post(`/editais/${editalNaoValidado._id}/validar`)
      .set('Cookie', auth2.cookies);
    expect(res2.status).toBe(200);
    expect(res2.body.edital.validado).toBe(false);

    const res3 = await request(app)
      .post(`/editais/${editalNaoValidado._id}/validar`)
      .set('Cookie', auth3.cookies);
    expect(res3.status).toBe(200);
    expect(res3.body.edital.validadoPor).toHaveLength(3);
    expect(res3.body.edital.validado).toBe(true);
  });

  it('should return 400 if the suggester tries to validate their own edital', async () => {
    const response = await request(app)
      .post(`/editais/${editalSugeridoPeloUser._id}/validar`)
      .set('Cookie', auth1.cookies);

    expect(response.status).toBe(400);
  });

  it('should return 404 if edital to validate is not found', async () => {
    const nonExistentId = new mongoose.Types.ObjectId();
    const response = await request(app)
      .post(`/editais/${nonExistentId}/validar`)
      .set('Cookie', auth1.cookies);

    expect(response.status).toBe(404);
  });

  it('should return 401 if user is not authenticated', async () => {
    const nonAuthResponse = await request(app)
      .post(`/editais/${editalNaoValidado._id}/validar`);

    expect(nonAuthResponse.status).toBe(401);
    expect(nonAuthResponse.body).toHaveProperty('erro', 'Token não fornecido');
  });

  it('should allow reporting an edital once, reject duplicate, and block user who already validated', async () => {
    const resBlock = await request(app)
      .post(`/editais/${editalNaoValidado._id}/denunciar`)
      .set('Cookie', auth1.cookies);
    expect(resBlock.status).toBe(400);

    const resOk = await request(app)
      .post(`/editais/${editalNaoValidado._id}/denunciar`)
      .set('Cookie', auth4.cookies);
    expect(resOk.status).toBe(200);
    expect(resOk.body.editalDeletado).toBe(false);

    const resDup = await request(app)
      .post(`/editais/${editalNaoValidado._id}/denunciar`)
      .set('Cookie', auth4.cookies);
    expect(resDup.status).toBe(409);
  });
});
