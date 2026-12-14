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
let adminAuthData: TestAuthData;
let editalParaDeletar: IEdital;
let editalDeOutroUsuario: IEdital;

beforeAll(async () => {
  await connectTestDB();
  await clearTestDB();

  authData = await createUserAndToken('delete_test_user', 'jest-delete-agent', 'user');
  adminAuthData = await createUserAndToken('admin_test_user', 'jest-admin-agent', 'admin');

  editalParaDeletar = await Edital.create({
    nome: 'Edital para Deletar',
    organizacao: 'Org de Teste',
    categoria: 'Tecnologia',
    descricao: 'Descrição do edital para o teste de exclusão.',
    periodoInscricao: {
      inicio: new Date('2025-01-01T00:00:00Z'),
      fim: new Date('2025-02-01T23:59:59Z'),
    },
    link: 'https://link-deletar.com',
    sugeridoPor: authData.user._id,
  });

  await User.findByIdAndUpdate(authData.user._id, {
    $push: { favoritos: editalParaDeletar._id },
  });

  editalDeOutroUsuario = await Edital.create({
    nome: 'Edital de Outro Usuário',
    organizacao: 'Org Estranha',
    categoria: 'Cultura',
    descricao: 'Descrição do edital sugerido por outro usuário.',
    periodoInscricao: {
      inicio: new Date('2025-03-01T00:00:00Z'),
      fim: new Date('2025-04-01T23:59:59Z'),
    },
    link: 'https://link-outro.com',
    sugeridoPor: new mongoose.Types.ObjectId(),
  });
}, 60000);

afterAll(async () => {
  await clearTestDB();
  await disconnectTestDB();
}, 30000);

describe('PUT /editais/:id and DELETE /editais/:id', () => {
  it('should allow author to update edital without changing validado field', async () => {
    const response = await request(app)
      .put(`/editais/${editalParaDeletar._id.toString()}`)
      .set('Cookie', authData.cookies)
      .send({ nome: 'Edital Atualizado', validado: true });

    expect(response.status).toBe(200);
    expect(response.body.nome).toBe('Edital Atualizado');
    expect(response.body.validado).toBe(false);
  });

  it('should return 403 if non-author user tries to update an edital', async () => {
    const response = await request(app)
      .put(`/editais/${editalDeOutroUsuario._id.toString()}`)
      .set('Cookie', authData.cookies)
      .send({ nome: 'Tentativa IDOR' });

    expect(response.status).toBe(403);
  });

  it('should allow admin to update any edital', async () => {
    const response = await request(app)
      .put(`/editais/${editalDeOutroUsuario._id.toString()}`)
      .set('Cookie', adminAuthData.cookies)
      .send({ nome: 'Editado por Admin' });

    expect(response.status).toBe(200);
    expect(response.body.nome).toBe('Editado por Admin');
  });

  it('should return 403 if non-author user tries to delete an edital', async () => {
    const response = await request(app)
      .delete(`/editais/${editalDeOutroUsuario._id.toString()}`)
      .set('Cookie', authData.cookies);

    expect(response.status).toBe(403);
  });

  it('should delete an edital successfully when author is authenticated and clean user references', async () => {
    const response = await request(app)
      .delete(`/editais/${editalParaDeletar._id.toString()}`)
      .set('Cookie', authData.cookies);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('mensagem', 'Edital removido com sucesso!');

    const deleted = await Edital.findById(editalParaDeletar._id);
    expect(deleted).toBeNull();

    const updatedUser = await User.findById(authData.user._id);
    expect(updatedUser?.favoritos).toHaveLength(0);
  });

  it('should return 404 if edital to delete is not found', async () => {
    const nonExistentId = new mongoose.Types.ObjectId();
    const response = await request(app)
      .delete(`/editais/${nonExistentId.toString()}`)
      .set('Cookie', authData.cookies);

    expect(response.status).toBe(404);
  });

  it('should return 400 if edital ID is invalid', async () => {
    const response = await request(app)
      .delete('/editais/invalid-id')
      .set('Cookie', authData.cookies);

    expect(response.status).toBe(400);
  });

  it('should return 401 if user is not authenticated', async () => {
    const nonAuthResponse = await request(app).delete(`/editais/${editalDeOutroUsuario._id.toString()}`);

    expect(nonAuthResponse.status).toBe(401);
    expect(nonAuthResponse.body).toHaveProperty('erro', 'Token não fornecido');
  });
});
