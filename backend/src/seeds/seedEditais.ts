import mongoose from 'mongoose';
import { env } from '../config/env';
import { criarEditalService } from '../services/editalServices';
import Edital from '../models/edital';
import User from '../models/user';

const seedEditais = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || env.mongoUri;
    if (!mongoUri) throw new Error('MONGO_URI não definida no .env');

    await mongoose.connect(mongoUri);
    console.log('Conectado ao MongoDB');

    const usuario = await User.findOneAndUpdate(
      { email: 'ong1@gmail.com' },
      {
        $set: {
          email: 'ong1@gmail.com',
          role: 'user',
          user: { name: 'ONG Demo', email: 'ong1@gmail.com' },
          ngo: {
            id: 1,
            name: 'Instituto CInscreve Demo',
            description: 'Organização de demonstração local.',
            contact_phone: '(81) 99999-0000',
            causes: [{ id: 1, name: 'Educação', description: null }],
          },
        },
      },
      { upsert: true, new: true }
    );

    await User.findOneAndUpdate(
      { email: 'admin@cinscreve.org' },
      {
        $set: {
          email: 'admin@cinscreve.org',
          role: 'admin',
          user: { name: 'Administrador CInscreve', email: 'admin@cinscreve.org' },
          ngo: {
            id: 99,
            name: 'Moderação CInscreve',
            description: 'Equipe de moderação da plataforma.',
            contact_phone: '(81) 98888-0000',
            causes: [{ id: 2, name: 'Causa Social', description: null }],
          },
        },
      },
      { upsert: true, new: true }
    );

    await Edital.deleteMany({});
    console.log('Coleção de editais limpa');

    const categorias = [
      'Audiovisual',
      'Causa Social',
      'Ciência',
      'Cultura',
      'Educação',
      'Emprego',
      'Esporte',
      'Inovação',
      'Meio Ambiente',
      'Saúde',
      'Tecnologia',
    ];

    const baseUrl = 'https://exemplo.com/edital';
    const agora = Date.now();

    for (let i = 0; i < 24; i++) {
      const inicio = new Date(agora - 2 * 24 * 60 * 60 * 1000);
      const fim = new Date(agora + ((i % 10) + 2) * 24 * 60 * 60 * 1000);
      const categoria = categorias[i % categorias.length];

      const criado = await criarEditalService(
        {
          nome: `Edital ${i + 1} - ${categoria}`,
          categoria,
          organizacao: `Organização ${i + 1}`,
          descricao: `Descrição detalhada do edital ${i + 1} na área de ${categoria}, com orientações para inscrição e critérios de seleção.`,
          periodoInscricao: { inicio, fim },
          link: `${baseUrl}/${i + 1}`,
          anexos: i % 3 === 0 ? [`https://exemplo.com/anexos/edital${i + 1}.pdf`] : [],
        },
        usuario._id.toString()
      );

      if (i % 2 === 0) {
        await Edital.findByIdAndUpdate(criado._id, { $set: { validado: true } });
      }
    }

    console.log('24 editais e usuários demo criados com sucesso!');
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Erro ao rodar o seed:', message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('Desconectado do MongoDB');
  }
};

void seedEditais();
