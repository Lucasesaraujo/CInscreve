import mongoose, { Document, Schema } from 'mongoose';
import { isSafeHttpUrl, isSafeImageUrl } from '../utils/urlValidator';
import type { EditalStatus } from '../types/domain';

export interface IEdital extends Document<mongoose.Types.ObjectId> {
  _id: mongoose.Types.ObjectId;
  nome: string;
  categoria: string;
  organizacao: string;
  descricao: string;
  periodoInscricao: {
    inicio: Date;
    fim: Date;
  };
  validado: boolean;
  status: EditalStatus;
  link?: string;
  sugeridoPor?: mongoose.Types.ObjectId;
  favoritadoPor: mongoose.Types.ObjectId[];
  notificadoPor: mongoose.Types.ObjectId[];
  validadoPor: mongoose.Types.ObjectId[];
  denunciadoPor: mongoose.Types.ObjectId[];
  anexos: string[];
  imagem: string[];
  createdAt: Date;
  updatedAt: Date;
}

const EditalSchema = new Schema<IEdital>(
  {
    nome: {
      type: String,
      required: [true, 'O nome é obrigatório'],
      minlength: [3, 'O nome deve ter pelo menos 3 caracteres'],
    },
    categoria: {
      type: String,
      required: true,
    },
    organizacao: {
      type: String,
      required: [true, 'A organização é obrigatória'],
      minlength: [3, 'A organização deve ter pelo menos 3 caracteres'],
    },
    descricao: {
      type: String,
      required: true,
    },
    periodoInscricao: {
      inicio: {
        type: Date,
        required: true,
      },
      fim: {
        type: Date,
        required: true,
      },
    },
    validado: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['ativo', 'em_revisao', 'arquivado'],
      default: 'ativo',
    },
    link: {
      type: String,
      required: false,
      validate: {
        validator: (value: string) => !value || isSafeHttpUrl(value),
        message: 'O link do edital deve ser uma URL HTTP ou HTTPS válida.',
      },
    },
    sugeridoPor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    favoritadoPor: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    notificadoPor: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    validadoPor: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    denunciadoPor: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    anexos: {
      type: [String],
      validate: {
        validator: (arr: string[]) => Array.isArray(arr) && arr.every((url) => isSafeHttpUrl(url)),
        message: 'Todos os anexos devem ser URLs HTTP ou HTTPS válidas.',
      },
    },
    imagem: {
      type: [String],
      validate: {
        validator: (arr: string[]) => Array.isArray(arr) && arr.every((url) => isSafeImageUrl(url)),
        message: 'As imagens devem ser URLs HTTP(S) válidas ou caminhos relativos em /assets/.',
      },
    },
  },
  {
    timestamps: true,
  }
);

EditalSchema.index({ status: 1, validado: 1, createdAt: -1 });
EditalSchema.index({ categoria: 1 });
EditalSchema.index({ sugeridoPor: 1 });
EditalSchema.index(
  { nome: 'text', organizacao: 'text', descricao: 'text' },
  { default_language: 'portuguese' }
);

export default mongoose.model<IEdital>('Edital', EditalSchema, 'editais');
