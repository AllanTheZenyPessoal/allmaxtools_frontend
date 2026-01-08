export interface Company {
  id: string;
  companyName: string;
  cnpj: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CompanyRegistrationRequest {
  companyName: string;
  cnpj: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  password?: string;          // Opcional - será gerada pelo backend
  confirmPassword?: string;   // Opcional
}
