export type UserRole = 'user' | 'admin';

export type EditalStatus = 'ativo' | 'em_revisao' | 'arquivado';

export interface AuthenticatedUser {
  id: string;
  email: string;
  nome?: string;
  role: UserRole;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}
