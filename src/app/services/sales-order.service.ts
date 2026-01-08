import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, delay, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { 
  SalesOrder, 
  SalesOrderCreateRequest, 
  SalesOrderFilter,
  SalesOrderHistory,
  BusinessPartner,
  PaymentMethod,
  PaymentTerm,
  Branch,
  Freight,
  Utilization,
  Product
} from '../models/sales-order.model';

@Injectable({
  providedIn: 'root'
})
export class SalesOrderService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  // =============================================
  // SALES ORDER ENDPOINTS
  // =============================================

  /**
   * Get all sales orders with optional filters
   */
  getSalesOrders(filters?: SalesOrderFilter): Observable<SalesOrder[]> {
    let params = new HttpParams();
    
    if (filters) {
      if (filters.startDate) params = params.set('start_date', filters.startDate);
      if (filters.endDate) params = params.set('end_date', filters.endDate);
      if (filters.createdBy) params = params.set('created_by', filters.createdBy.toString());
      if (filters.businessPartnerId) params = params.set('business_partner_id', filters.businessPartnerId.toString());
      if (filters.status) params = params.set('status', filters.status);
    }

    return this.http.get<SalesOrder[]>(`${this.apiUrl}/salesorder/list/`, { params });
  }

  /**
   * Get sales order by ID
   */
  getSalesOrderById(id: number): Observable<SalesOrder> {
    return this.http.get<SalesOrder>(`${this.apiUrl}/salesorder/${id}`);
  }

  /**
   * Create a new sales order
   */
  createSalesOrder(order: SalesOrderCreateRequest): Observable<SalesOrder> {
    return this.http.post<SalesOrder>(`${this.apiUrl}/salesorder/save/`, order);
  }

  /**
   * Update an existing sales order
   */
  updateSalesOrder(id: number, order: Partial<SalesOrderCreateRequest>): Observable<SalesOrder> {
    return this.http.put<SalesOrder>(`${this.apiUrl}/salesorder/update/${id}`, order);
  }

  /**
   * Delete a sales order
   */
  deleteSalesOrder(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/salesorder/delete/${id}`);
  }

  /**
   * Get sales order history/timeline
   */
  getSalesOrderHistory(id: number): Observable<SalesOrderHistory[]> {
    return this.http.get<SalesOrderHistory[]>(`${this.apiUrl}/salesorder/${id}/history`);
  }

  // =============================================
  // MOCK DATA FOR DROPDOWNS
  // =============================================

  /**
   * Get business partners (mock data)
   */
  getBusinessPartners(): Observable<BusinessPartner[]> {
    // TODO: Replace with real API call when backend is ready
    const mockData: BusinessPartner[] = [
      { id_business_partner: 1, razao_social: 'Empresa ABC Ltda', nome_fantasia: 'ABC', cnpj: '12.345.678/0001-90', email: 'abc@email.com', phone: '(11) 1234-5678' },
      { id_business_partner: 2, razao_social: 'Comércio XYZ S.A.', nome_fantasia: 'XYZ', cnpj: '98.765.432/0001-10', email: 'xyz@email.com', phone: '(11) 9876-5432' },
      { id_business_partner: 3, razao_social: 'Distribuidora 123 ME', nome_fantasia: 'Dist 123', cnpj: '11.222.333/0001-44', email: 'dist123@email.com', phone: '(21) 3333-4444' },
      { id_business_partner: 4, razao_social: 'Indústria Beta Eireli', nome_fantasia: 'Beta', cnpj: '55.666.777/0001-88', email: 'beta@email.com', phone: '(31) 5555-6666' },
      { id_business_partner: 5, razao_social: 'Atacado Gama Ltda', nome_fantasia: 'Gama', cnpj: '99.888.777/0001-22', email: 'gama@email.com', phone: '(41) 7777-8888' }
    ];
    return of(mockData);
  }

  /**
   * Get payment methods (mock data)
   */
  getPaymentMethods(): Observable<PaymentMethod[]> {
    const mockData: PaymentMethod[] = [
      { id_payment_method: 1, name: 'Dinheiro', code: 'DIN' },
      { id_payment_method: 2, name: 'Cartão de Crédito', code: 'CC' },
      { id_payment_method: 3, name: 'Cartão de Débito', code: 'CD' },
      { id_payment_method: 4, name: 'Boleto Bancário', code: 'BOL' },
      { id_payment_method: 5, name: 'PIX', code: 'PIX' },
      { id_payment_method: 6, name: 'Transferência Bancária', code: 'TED' }
    ];
    return of(mockData);
  }

  /**
   * Get payment terms (mock data)
   */
  getPaymentTerms(): Observable<PaymentTerm[]> {
    const mockData: PaymentTerm[] = [
      { id_payment_term: 1, name: 'À Vista', code: 'AV' },
      { id_payment_term: 2, name: '30 dias', code: '30D' },
      { id_payment_term: 3, name: '30/60 dias', code: '30-60D' },
      { id_payment_term: 4, name: '30/60/90 dias', code: '30-60-90D' },
      { id_payment_term: 5, name: '7 dias', code: '7D' },
      { id_payment_term: 6, name: '14 dias', code: '14D' }
    ];
    return of(mockData);
  }

  /**
   * Get branches (mock data)
   */
  getBranches(): Observable<Branch[]> {
    const mockData: Branch[] = [
      { id_branch: 1, name: 'Matriz', code: 'MTZ' },
      { id_branch: 2, name: 'Filial São Paulo', code: 'SP01' },
      { id_branch: 3, name: 'Filial Rio de Janeiro', code: 'RJ01' },
      { id_branch: 4, name: 'Filial Belo Horizonte', code: 'BH01' },
      { id_branch: 5, name: 'Filial Curitiba', code: 'CWB01' }
    ];
    return of(mockData);
  }

  /**
   * Get freight options (mock data)
   */
  getFreights(): Observable<Freight[]> {
    const mockData: Freight[] = [
      { id_freight: 1, name: 'CIF - Frete por conta do vendedor', code: 'CIF' },
      { id_freight: 2, name: 'FOB - Frete por conta do comprador', code: 'FOB' },
      { id_freight: 3, name: 'Entrega Expressa', code: 'EXP' },
      { id_freight: 4, name: 'Retirada no Local', code: 'RET' }
    ];
    return of(mockData);
  }

  /**
   * Get utilizations (mock data)
   */
  getUtilizations(): Observable<Utilization[]> {
    const mockData: Utilization[] = [
      { id_utilization: 1, name: 'Venda', code: 'VND' },
      { id_utilization: 2, name: 'Consignação', code: 'CSG' },
      { id_utilization: 3, name: 'Bonificação', code: 'BON' },
      { id_utilization: 4, name: 'Troca', code: 'TRC' },
      { id_utilization: 5, name: 'Demonstração', code: 'DEM' }
    ];
    return of(mockData);
  }

  /**
   * Get users for filter (created by)
   */
  getUsers(): Observable<{ id: number; username: string }[]> {
    const mockData = [
      { id: 1, username: 'admin' },
      { id: 2, username: 'joao.silva' },
      { id: 3, username: 'maria.santos' },
      { id: 4, username: 'pedro.costa' }
    ];
    return of(mockData);
  }

  // =============================================
  // PRODUCTS WITH LAZY LOADING / AUTOCOMPLETE
  // =============================================

  private mockProducts: Product[] = [
    { id_product: 1, code: 'PROD001', name: 'Camiseta Básica Branca', description: 'Camiseta 100% algodão', price: 49.90, weight: 0.2, size: 1, stock: 150, category: 'Vestuário' },
    { id_product: 2, code: 'PROD002', name: 'Camiseta Básica Preta', description: 'Camiseta 100% algodão', price: 49.90, weight: 0.2, size: 1, stock: 120, category: 'Vestuário' },
    { id_product: 3, code: 'PROD003', name: 'Calça Jeans Masculina', description: 'Calça jeans tradicional', price: 129.90, weight: 0.5, size: 2, stock: 80, category: 'Vestuário' },
    { id_product: 4, code: 'PROD004', name: 'Calça Jeans Feminina', description: 'Calça jeans skinny', price: 139.90, weight: 0.45, size: 2, stock: 65, category: 'Vestuário' },
    { id_product: 5, code: 'PROD005', name: 'Tênis Esportivo', description: 'Tênis para corrida', price: 299.90, weight: 0.8, size: 3, stock: 45, category: 'Calçados' },
    { id_product: 6, code: 'PROD006', name: 'Sapato Social', description: 'Sapato em couro legítimo', price: 259.90, weight: 0.9, size: 3, stock: 30, category: 'Calçados' },
    { id_product: 7, code: 'PROD007', name: 'Mochila Executiva', description: 'Mochila para notebook 15"', price: 189.90, weight: 1.2, size: 4, stock: 25, category: 'Acessórios' },
    { id_product: 8, code: 'PROD008', name: 'Bolsa Feminina', description: 'Bolsa em couro sintético', price: 149.90, weight: 0.6, size: 3, stock: 40, category: 'Acessórios' },
    { id_product: 9, code: 'PROD009', name: 'Relógio Digital', description: 'Relógio à prova d\'água', price: 199.90, weight: 0.15, size: 1, stock: 55, category: 'Acessórios' },
    { id_product: 10, code: 'PROD010', name: 'Óculos de Sol', description: 'Óculos com proteção UV', price: 89.90, weight: 0.05, size: 1, stock: 70, category: 'Acessórios' },
    { id_product: 11, code: 'PROD011', name: 'Jaqueta de Couro', description: 'Jaqueta em couro sintético', price: 349.90, weight: 1.5, size: 3, stock: 20, category: 'Vestuário' },
    { id_product: 12, code: 'PROD012', name: 'Vestido Casual', description: 'Vestido midi estampado', price: 119.90, weight: 0.3, size: 2, stock: 35, category: 'Vestuário' },
    { id_product: 13, code: 'PROD013', name: 'Bermuda Masculina', description: 'Bermuda de sarja', price: 79.90, weight: 0.25, size: 2, stock: 90, category: 'Vestuário' },
    { id_product: 14, code: 'PROD014', name: 'Saia Feminina', description: 'Saia midi plissada', price: 99.90, weight: 0.2, size: 2, stock: 45, category: 'Vestuário' },
    { id_product: 15, code: 'PROD015', name: 'Blazer Masculino', description: 'Blazer slim fit', price: 279.90, weight: 0.7, size: 3, stock: 25, category: 'Vestuário' },
    { id_product: 16, code: 'PROD016', name: 'Carteira de Couro', description: 'Carteira masculina', price: 69.90, weight: 0.1, size: 1, stock: 60, category: 'Acessórios' },
    { id_product: 17, code: 'PROD017', name: 'Cinto de Couro', description: 'Cinto em couro legítimo', price: 59.90, weight: 0.15, size: 1, stock: 75, category: 'Acessórios' },
    { id_product: 18, code: 'PROD018', name: 'Boné Esportivo', description: 'Boné com proteção UV', price: 39.90, weight: 0.1, size: 1, stock: 100, category: 'Acessórios' },
    { id_product: 19, code: 'PROD019', name: 'Sandália Feminina', description: 'Sandália de salto baixo', price: 89.90, weight: 0.4, size: 2, stock: 50, category: 'Calçados' },
    { id_product: 20, code: 'PROD020', name: 'Chinelo Masculino', description: 'Chinelo de dedo', price: 29.90, weight: 0.2, size: 2, stock: 200, category: 'Calçados' }
  ];

  /**
   * Search products with lazy loading (simulates API call with delay)
   * @param query Search term for autocomplete
   * @param limit Max number of results
   */
  searchProducts(query: string, limit: number = 10): Observable<Product[]> {
    // Simulate API delay for lazy loading effect
    const filteredProducts = this.mockProducts.filter(p => 
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.code.toLowerCase().includes(query.toLowerCase()) ||
      (p.description?.toLowerCase().includes(query.toLowerCase()))
    ).slice(0, limit);
    
    return of(filteredProducts).pipe(delay(300)); // Simula latência de rede
  }

  /**
   * Get product by ID
   */
  getProductById(id: number): Observable<Product | undefined> {
    const product = this.mockProducts.find(p => p.id_product === id);
    return of(product).pipe(delay(100));
  }

  /**
   * Get product by code
   */
  getProductByCode(code: string): Observable<Product | undefined> {
    const product = this.mockProducts.find(p => p.code === code);
    return of(product).pipe(delay(100));
  }

  // =============================================
  // LAZY LOADING FOR ALL DROPDOWNS
  // =============================================

  /**
   * Search business partners with lazy loading
   */
  searchBusinessPartners(query: string): Observable<BusinessPartner[]> {
    return this.getBusinessPartners().pipe(
      delay(200),
      map(partners => partners.filter(p =>
        p.nome_fantasia.toLowerCase().includes(query.toLowerCase()) ||
        p.razao_social.toLowerCase().includes(query.toLowerCase()) ||
        p.cnpj.includes(query)
      ))
    );
  }

  /**
   * Search payment methods with lazy loading
   */
  searchPaymentMethods(query: string): Observable<PaymentMethod[]> {
    return this.getPaymentMethods().pipe(
      delay(200),
      map(methods => methods.filter(m =>
        m.name.toLowerCase().includes(query.toLowerCase()) ||
        m.code.toLowerCase().includes(query.toLowerCase())
      ))
    );
  }

  /**
   * Search payment terms with lazy loading
   */
  searchPaymentTerms(query: string): Observable<PaymentTerm[]> {
    return this.getPaymentTerms().pipe(
      delay(200),
      map(terms => terms.filter(t =>
        t.name.toLowerCase().includes(query.toLowerCase()) ||
        t.code.toLowerCase().includes(query.toLowerCase())
      ))
    );
  }

  /**
   * Search branches with lazy loading
   */
  searchBranches(query: string): Observable<Branch[]> {
    return this.getBranches().pipe(
      delay(200),
      map(branches => branches.filter(b =>
        b.name.toLowerCase().includes(query.toLowerCase()) ||
        b.code.toLowerCase().includes(query.toLowerCase())
      ))
    );
  }

  /**
   * Search freights with lazy loading
   */
  searchFreights(query: string): Observable<Freight[]> {
    return this.getFreights().pipe(
      delay(200),
      map(freights => freights.filter(f =>
        f.name.toLowerCase().includes(query.toLowerCase()) ||
        f.code.toLowerCase().includes(query.toLowerCase())
      ))
    );
  }

  /**
   * Search utilizations with lazy loading
   */
  searchUtilizations(query: string): Observable<Utilization[]> {
    return this.getUtilizations().pipe(
      delay(200),
      map(utilizations => utilizations.filter(u =>
        u.name.toLowerCase().includes(query.toLowerCase()) ||
        u.code.toLowerCase().includes(query.toLowerCase())
      ))
    );
  }
}
