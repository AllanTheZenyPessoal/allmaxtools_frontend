import { AddressBase } from './address.model';

// Full business partner as returned by the backend
export interface BusinessPartnerFull {
  IdBusinessPartner: number;
  razao_social: string;
  nome_fantasia: string;
  cnpj: string;
  inscricao_estadual: string | null;
  inscricao_municipal: string | null;
  cnae: string | null;
  suframa: string | null;
  regime_especial: number | null;
  sugestao_limite_credito: number | null;
  email: string;
  phone: string;
  observation: string | null;
  id_address: number | null;
  id_company: number | null;
  IdSynchronizationStatus: number | null;
  created_at: string;
  updated_at: string;
}

// Request body for creating/updating a business partner
export interface BusinessPartnerCreateRequest {
  razao_social: string;
  nome_fantasia: string;
  cnpj: string;
  inscricao_estadual: string;
  inscricao_municipal: string;
  cnae?: string;
  suframa?: string;
  regime_especial?: number;
  sugestao_limite_credito: number;
  email: string;
  phone: string;
  observation?: string;
  id_address?: AddressBase | null;
  id_company: number;
}
