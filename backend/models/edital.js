const mongoose = require('mongoose');
const { isSafeHttpUrl, isSafeImageUrl } = require('../utils/urlValidator');

const EditalSchema = new mongoose.Schema({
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
  link: {
    type: String,
    required: false,
    validate: {
      validator: (value) => !value || isSafeHttpUrl(value),
      message: 'O link do edital deve ser uma URL HTTP ou HTTPS válida.',
    },
  },
  sugeridoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
  },
  favoritadoPor: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  notificadoPor: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  validadoPor: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  denunciadoPor: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  anexos: {
    type: [String],
    validate: {
      validator: (arr) => Array.isArray(arr) && arr.every((url) => isSafeHttpUrl(url)),
      message: 'Todos os anexos devem ser URLs HTTP ou HTTPS válidas.',
    },
  },
  imagem: {
    type: [String],
    validate: {
      validator: (arr) => Array.isArray(arr) && arr.every((url) => isSafeImageUrl(url)),
      message: 'As imagens devem ser URLs HTTP(S) válidas ou caminhos relativos em /assets/.',
    },
  },
}, {
  timestamps: true,
});

EditalSchema.index({ validado: 1, createdAt: -1 });
EditalSchema.index({ categoria: 1 });
EditalSchema.index({ sugeridoPor: 1 });

module.exports = mongoose.model('Edital', EditalSchema, 'editais');
