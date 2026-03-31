export interface SalesOrder {
  id_sales_order?: number;
  redespacho: number;
  data_lancamento: string;
  data_entrega: string;
  discount: number;
  observation: string;
  id_company: number;
  id_business_partner: number;
  id_company_payment_method?: number;
  id_company_payment_term?: number;
  id_company_utilization?: number;
  id_company_branch: number;
  id_company_freight?: number;
  id_sales_order_redespacho?: number;
  IdSynchronizationStatus?: number;
  created_by_user_id?: number;
  created_at?: string;
  updated_at?: string;
  updated_by_user_id?: number;
  // Related data for display
  business_partner_name?: string;
  payment_method_name?: string;
  payment_term_name?: string;
  branch_name?: string;
  freight_name?: string;
  utilization_name?: string;
  created_by_username?: string;
  updated_by_username?: string;
  // Items
  items?: SalesOrderProduct[];
  // History/Timeline
  history?: SalesOrderHistory[];
}

// SalesOrderHistory: Not yet implemented in backend
// Kept as placeholder for future use
export interface SalesOrderHistory {
  id: number;
  action: 'created' | 'updated' | 'viewed';
  field_changed?: string;
  old_value?: string;
  new_value?: string;
  user_id: number;
  username: string;
  timestamp: string;
  description?: string;
}

export interface SalesOrderProduct {
  id_sales_order_product?: number;
  code: string;
  name: string;
  data_lancamento: string;
  data_entrega: string;
  weight?: number;
  size?: number;
  quantity: number;
  discount: number;
  price: number;
  estoque?: number;
  id_sales_order: number;
}

export interface SalesOrderProductCreate {
  code: string;
  name: string;
  data_lancamento: string;
  data_entrega: string;
  weight?: number;
  size?: number;
  quantity: number;
  discount: number;
  price: number;
}

export interface BusinessPartner {
  id_business_partner: number;
  razao_social: string;
  nome_fantasia: string;
  cnpj: string;
  email: string;
  phone: string;
}

export interface PaymentMethod {
  id_payment_method: number;
  name: string;
  code: string;
}

export interface PaymentTerm {
  id_payment_term: number;
  name: string;
  code: string;
}

export interface Branch {
  id_branch: number;
  name: string;
  code: string;
}

export interface Freight {
  id_freight: number;
  name: string;
  code: string;
}

export interface Utilization {
  id_utilization: number;
  name: string;
  code: string;
}

export interface Product {
  id_product: number;
  code: string;
  name: string;
  description?: string;
  price: number;
  weight: number;
  size: number;
  stock?: number;
  category?: string;
}

export interface SalesOrderCreateRequest {
  redespacho: number;
  data_lancamento: string;
  data_entrega: string;
  discount: number;
  observation: string;
  id_business_partner: number;
  id_company_payment_method?: number;
  id_company_payment_term?: number;
  id_company_utilization?: number;
  id_company_branch: number;
  id_company_freight?: number;
  // Note: items/products not yet supported by backend
}

export interface SalesOrderResponse {
  status: string;
  message: string;
  id_sales_order: number;
}

export interface SalesOrderDeleteResponse {
  message: string;
}

export interface SalesOrderFilter {
  startDate?: string;
  endDate?: string;
  createdBy?: number;
  businessPartnerId?: number;
  status?: string;
}
