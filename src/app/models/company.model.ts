import { AddressBase } from './address.model';

// Backend DB response shape
export interface Company {
  id_company: number;
  razao_social: string;
  nome_fantasia: string;
  cnpj: string;
  email: string;
  phone: string;
  id_address: number | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

// Request body for POST /company/save/
export interface CompanyCreateRequest {
  CompanyBase: {
    razao_social: string;
    nome_fantasia: string;
    cnpj: string;
    email: string;
    phone: string;
    id_address: number | null;
    active: boolean;
  };
  AddressBase: AddressBase;
}

// Request body for PUT /company/update/{id}
export interface CompanyUpdateRequest {
  razao_social?: string;
  nome_fantasia?: string;
  cnpj?: string;
  email?: string;
  phone?: string;
  active?: boolean;
}

// Request body for POST /company/user_to_company/
export interface CompanyUserAttachRequest {
  id_company: number;
  id_user: number;
}

// Response from POST /companies/ (superadmin authorization endpoint)
export interface CompanyCreateResponse {
  message: string;
  company_id: number;
}
