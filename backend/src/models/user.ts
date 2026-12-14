import mongoose, { Document, Schema } from 'mongoose';
import type { UserRole } from '../types/domain';

export interface NgoCause {
  id?: number;
  name?: string;
  description?: string | null;
}

export interface NgoInfo {
  id: number;
  name: string;
  description?: string;
  pix?: string;
  is_formalized?: boolean;
  start_year?: number;
  contact_phone?: string;
  instagram_link?: string;
  x_link?: string;
  facebook_link?: string;
  pix_qr_code_link?: string;
  site?: string;
  gallery_images_url?: string[];
  cover_photo_url?: string | null;
  logo_photo_url?: string | null;
  skills?: string[];
  causes?: NgoCause[];
  sustainable_development_goals?: string[];
}

export interface IUser extends Document<mongoose.Types.ObjectId> {
  _id: mongoose.Types.ObjectId;
  user: {
    name?: string;
    email?: string;
  };
  email: string;
  role: UserRole;
  favoritos: mongoose.Types.ObjectId[];
  notificacoes: mongoose.Types.ObjectId[];
  ngo: NgoInfo;
}

const NgoSchema = new Schema<NgoInfo>({
  id: { type: Number, required: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  pix: { type: String, default: '' },
  is_formalized: { type: Boolean, default: false },
  start_year: { type: Number },
  contact_phone: { type: String, default: '' },
  instagram_link: { type: String, default: '' },
  x_link: { type: String, default: '' },
  facebook_link: { type: String, default: '' },
  pix_qr_code_link: { type: String, default: '' },
  site: { type: String, default: '' },
  gallery_images_url: { type: [String], default: [] },
  cover_photo_url: { type: String, default: null },
  logo_photo_url: { type: String, default: null },
  skills: { type: [String], default: [] },
  causes: {
    type: [
      {
        id: Number,
        name: String,
        description: { type: String, default: null },
      },
    ],
    default: [],
  },
  sustainable_development_goals: { type: [String], default: [] },
});

const UsuarioSchema = new Schema<IUser>({
  user: { type: Object, required: true },
  email: { type: String, required: true, unique: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  favoritos: [{ type: Schema.Types.ObjectId, ref: 'Edital', default: [] }],
  notificacoes: [{ type: Schema.Types.ObjectId, ref: 'Edital', default: [] }],
  ngo: { type: NgoSchema, required: true },
});

export default mongoose.model<IUser>('User', UsuarioSchema);
