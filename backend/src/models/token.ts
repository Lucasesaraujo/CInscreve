import mongoose, { Document, Schema } from 'mongoose';

export interface IToken extends Document<mongoose.Types.ObjectId> {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  accessTokenHash: string;
  refreshTokenHash: string;
  tokenFamily: string;
  revoked: boolean;
  dispositivo: string;
  ip: string;
  criadoEm: Date;
  expiraEm: Date;
}

const TokenSchema = new Schema<IToken>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  accessTokenHash: {
    type: String,
    required: true,
  },
  refreshTokenHash: {
    type: String,
    required: true,
  },
  tokenFamily: {
    type: String,
    required: true,
  },
  revoked: {
    type: Boolean,
    default: false,
  },
  dispositivo: {
    type: String,
    default: 'desconhecido',
  },
  ip: {
    type: String,
    default: '0.0.0.0',
  },
  criadoEm: {
    type: Date,
    default: Date.now,
  },
  expiraEm: {
    type: Date,
    required: true,
  },
});

TokenSchema.index({ expiraEm: 1 }, { expireAfterSeconds: 0 });
TokenSchema.index({ accessTokenHash: 1 });
TokenSchema.index({ refreshTokenHash: 1 });
TokenSchema.index({ tokenFamily: 1 });
TokenSchema.index({ userId: 1 });

export default mongoose.model<IToken>('Token', TokenSchema);
