export enum UserRole {
  SUPER_ADMIN = 'superadmin',
  ADMIN = 'admin',
  PARTNER = 'partner',        // Keep for forward compatibility
  COMPANY_ADMIN = 'company_admin', // Legacy - keep for compatibility
  USER = 'user'
}

// Backend DB response shape
export interface UserApi {
  id_user: number;
  username: string;
  email: string;
  phone: string | null;
  token: string | null;
  role: string;
  company_id: number | null;
  created_at: string;
  updated_at: string;
  active: boolean;
  permissions?: UserPermission[] | string;
}

export interface UserPermission {
  id_permission: number;
  name: string;
  description: string;
  created_at: string;
}

// Frontend user representation (mapped from API in AuthService)
export interface User {
  id: number;
  username: string;
  email: string;
  phone?: string | null;
  role: string;
  companyId: number | null;
  active: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: UserApi;
}

export interface RegisterResponse {
  message: string;
  user_id: number;
}

export interface CreateUserResponse {
  message: string;
  user_id: number;
}

export interface DeleteUserResponse {
  message: string;
  deleted_user_id: number;
}

export interface UserPermissionsResponse {
  user_id: number;
  username: string;
  email: string;
  role: string;
  company_id: number | null;
  permissions: UserPermission[] | string;
  total_permissions?: number;
  note?: string;
}

export interface MeResponse {
  id_user: number;
  username: string;
  email: string;
  role: string;
  company_id: number | null;
}
