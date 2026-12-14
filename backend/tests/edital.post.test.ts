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

let authData: TestAuthData;

beforeAll(async () => {
  await connectTestDB();
  await clearTestDB();
  authData = await createUserAndToken('post_test_user', 'jest-post-agent');
}, 60000);

afterAll(async () => {
  await clearTestDB();
  await disconnectTestDB();
}, 30000);

describe('POST /editais', () => {
  it('should create a new edital when authenticated and ignore mass-assigned fields', async () => {
    const novoEdital = {
      nome: 'Edital de Exemplo',
      categoria: 'Cultura',
      organizacao: 'Exemplo Org',
      descricao: 'Descrição do edital de exemplo.',
      periodoInscricao: {
        inicio: '2025-01-01T00:00:00Z',
        fim: '2025-02-01T23:59:59Z',
      },
      link: 'https://exemplo.com/edital1',
      validado: true,
      sugeridoPor: new mongoose.Types.ObjectId().toString(),
      validadoPor: [new mongoose.Types.ObjectId().toString()],
    };

    const response = await request(app)
      .post('/editais')
      .set('Cookie', authData.cookies)
      .send(novoEdital);

    expect(response.status).toBe(201);
    expect(response.body.nome).toBe('Edital de Exemplo');
    expect(response.body.validado).toBe(false);
    expect(response.body.sugeridoPor).toBe(authData.user._id.toString());
    expect(response.body.validadoPor).toHaveLength(0);
    expect(response.body.imagem[0]).toBe('/assets/default_covers/cultura.webp');
  });

  it('should reject untrusted Origin header on mutating request with cookies (CSRF)', async () => {
    const response = await request(app)
      .post('/editais')
      .set('Cookie', authData.cookies)
      .set('Origin', 'https://evil-site.example.com')
      .send({
        nome: 'CSRF Attempt',
        categoria: 'Cultura',
        organizacao: 'Evil Org',
        descricao: 'Desc',
        periodoInscricao: {
          inicio: '2025-01-01T00:00:00Z',
          fim: '2025-02-01T23:59:59Z',
        },
      });

    expect(response.status).toBe(403);
  });

  it('should fail to create edital without authentication', async () => {
    const response = await request(app)
      .post('/editais')
      .send({
        nome: 'Edital Sem Autenticação',
        categoria: 'Cultura',
        organizacao: 'Org Sem Auth',
        descricao: 'Descrição do edital sem autenticação.',
        periodoInscricao: {
          inicio: '2025-03-01T00:00:00Z',
          fim: '2025-04-01T23:59:59Z',
        },
        link: 'https://exemplo.com/edital2',
      });

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('erro', 'Token não fornecido');
  });

  it('should fail with structured Zod 400 when required fields are missing', async () => {
    const response = await request(app)
      .post('/editais')
      .set('Cookie', authData.cookies)
      .send({
        categoria: 'Esporte',
        organizacao: 'Org Invalida',
        descricao: 'Descrição do edital inválido.',
        periodoInscricao: {
          inicio: '2025-05-01T00:00:00Z',
          fim: '2025-06-01T23:59:59Z',
        },
        link: 'https://exemplo.com/edital3',
      });

    expect(response.status).toBe(400);
    expect(Array.isArray(response.body.detalhes)).toBe(true);
  });

  it('should fail with 400 if end date is before start date', async () => {
    const response = await request(app)
      .post('/editais')
      .set('Cookie', authData.cookies)
      .send({
        nome: 'Edital com Datas Invertidas',
        categoria: 'Saúde',
        organizacao: 'Org Datas',
        descricao: 'Descrição do edital com datas invertidas.',
        periodoInscricao: {
          inicio: '2025-08-01T00:00:00Z',
          fim: '2025-07-01T23:59:59Z',
        },
        link: 'https://exemplo.com/edital4',
      });

    expect(response.status).toBe(400);
    expect(response.body.erro).toContain('posterior');
  });

  it('should fail with 400 if link uses unsafe javascript: protocol', async () => {
    const response = await request(app)
      .post('/editais')
      .set('Cookie', authData.cookies)
      .send({
        nome: 'Edital XSS',
        categoria: 'Tecnologia',
        organizacao: 'Org XSS',
        descricao: 'Descrição.',
        periodoInscricao: {
          inicio: '2025-08-01T00:00:00Z',
          fim: '2025-09-01T23:59:59Z',
        },
        link: 'javascript:alert(1)',
      });

    expect(response.status).toBe(400);
  });
});
