export type UserRole = 'user' | 'admin';

export type EditalStatus = 'ativo' | 'em_revisao' | 'arquivado';

export interface NgoCause {
  id?: number;
  name?: string;
  description?: string | null;
}

export interface NgoData {
  id: number;
  name: string;
  description?: string;
  contact_phone?: string;
  causes?: NgoCause[];
}

export interface User {
  _id: string;
  email: string;
  role?: UserRole;
  user?: {
    name?: string;
    email?: string;
  };
  ngo?: NgoData;
  favoritos?: Array<string | Edital>;
  notificacoes?: Array<string | Edital>;
}

export interface PeriodoInscricao {
  inicio: string | Date;
  fim: string | Date;
}

export interface Edital {
  _id: string;
  nome: string;
  categoria: string;
  organizacao: string;
  descricao: string;
  periodoInscricao: PeriodoInscricao;
  validado: boolean;
  status?: EditalStatus;
  link?: string;
  anexos?: string[];
  imagem?: string[];
  createdAt?: string;
  favoritosCount?: number;
}

export interface EditalDetail extends Edital {
  usuarioJaValidou: boolean;
  usuarioJaDenunciou: boolean;
  usuarioJaFavoritou: boolean;
  usuarioJaNotificado?: boolean;
  ehAutor: boolean;
  validacoesCount: number;
  denunciasCount: number;
}

export interface PaginatedEditais {
  editais: Edital[];
  total: number;
  paginaAtual: number;
  totalPaginas: number;
}

export interface EditalPayload {
  nome: string;
  organizacao: string;
  categoria: string;
  descricao: string;
  periodoInscricao: PeriodoInscricao;
  link?: string;
  anexos?: string[];
  imagem?: string[];
}

export interface AlertaPrazo {
  _id: string;
  nome: string;
  organizacao: string;
  categoria: string;
  periodoInscricao: PeriodoInscricao;
  link?: string;
}

export interface CardProps {
  variante?: 'simples' | 'detalhado';
  titulo?: string;
  instituicao?: string;
  descricao?: string;
  imagem?: string | string[];
  area?: string;
  favoritoInicial?: boolean;
  onToggleFavorito?: () => void;
  _id?: string;
}
