export enum UserRole {
  SUPER_ADMIN = 'superadmin',
  ADMIN = 'admin',           // Company Admin
  PARTNER = 'partner',        // Partner/Business Partner
  COMPANY_ADMIN = 'company_admin', // Legacy - keep for compatibility
  USER = 'user'
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  companyId: string | null | undefined;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginRequest {
  login: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  expiresIn: number;
}
