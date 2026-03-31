import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, delay, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { 
  SalesOrder, 
  SalesOrderCreateRequest, 
  SalesOrderFilter,
  SalesOrderResponse,
  SalesOrderDeleteResponse,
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

  getSalesOrderById(id: number): Observable<SalesOrder> {
    return this.http.get<SalesOrder>(`${this.apiUrl}/salesorder/${id}`);
  }

  createSalesOrder(order: SalesOrderCreateRequest): Observable<SalesOrderResponse> {
    return this.http.post<SalesOrderResponse>(`${this.apiUrl}/salesorder/save/`, order);
  }

  updateSalesOrder(id: number, order: Partial<SalesOrderCreateRequest>): Observable<SalesOrderResponse> {
    return this.http.put<SalesOrderResponse>(`${this.apiUrl}/salesorder/update/${id}`, order);
  }

  deleteSalesOrder(id: number): Observable<SalesOrderDeleteResponse> {
    return this.http.delete<SalesOrderDeleteResponse>(`${this.apiUrl}/salesorder/delete/${id}`);
  }

  // =============================================
  // AUXILIARY RESOURCE ENDPOINTS
  // =============================================

  getBusinessPartners(companyId: number): Observable<BusinessPartner[]> {
    return this.http.get<BusinessPartner[]>(`${this.apiUrl}/businnespartner/list/${companyId}`);
  }

  getPaymentMethods(companyId: number): Observable<PaymentMethod[]> {
    return this.http.get<PaymentMethod[]>(`${this.apiUrl}/paymentmethod/list/${companyId}`);
  }

  getPaymentTerms(companyId: number): Observable<PaymentTerm[]> {
    return this.http.get<PaymentTerm[]>(`${this.apiUrl}/paymentterm/list/${companyId}`);
  }

  getBranches(companyId: number): Observable<Branch[]> {
    return this.http.get<Branch[]>(`${this.apiUrl}/branch/list/${companyId}`);
  }

  getFreights(companyId: number): Observable<Freight[]> {
    return this.http.get<Freight[]>(`${this.apiUrl}/freight/list/${companyId}`);
  }

  getUtilizations(companyId: number): Observable<Utilization[]> {
    return this.http.get<Utilization[]>(`${this.apiUrl}/utilization/list/${companyId}`);
  }

  // =============================================
  // PRODUCTS (mock data until backend ready)
  // =============================================

  private mockProducts: Product[] = [
    { id_product: 1, code: 'PROD001', name: 'Camiseta Básica Branca', description: 'Camiseta 100% algodão', price: 49.90, weight: 0.2, size: 1, stock: 150, category: 'Vestuário' },
    { id_product: 2, code: 'PROD002', name: 'Camiseta Básica Preta', description: 'Camiseta 100% algodão', price: 49.90, weight: 0.2, size: 1, stock: 120, category: 'Vestuário' },
    { id_product: 3, code: 'PROD003', name: 'Calça Jeans Masculina', description: 'Calça jeans tradicional', price: 129.90, weight: 0.5, size: 2, stock: 80, category: 'Vestuário' },
    { id_product: 4, code: 'PROD004', name: 'Calça Jeans Feminina', description: 'Calça jeans skinny', price: 139.90, weight: 0.45, size: 2, stock: 65, category: 'Vestuário' },
    { id_product: 5, code: 'PROD005', name: 'Tênis Esportivo', description: 'Tênis para corrida', price: 299.90, weight: 0.8, size: 3, stock: 45, category: 'Calçados' }
  ];

  searchProducts(query: string, limit: number = 10): Observable<Product[]> {
    const filteredProducts = this.mockProducts.filter(p => 
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.code.toLowerCase().includes(query.toLowerCase()) ||
      (p.description?.toLowerCase().includes(query.toLowerCase()))
    ).slice(0, limit);
    
    return of(filteredProducts).pipe(delay(300));
  }

  getProductById(id: number): Observable<Product | undefined> {
    const product = this.mockProducts.find(p => p.id_product === id);
    return of(product).pipe(delay(100));
  }

  getProductByCode(code: string): Observable<Product | undefined> {
    const product = this.mockProducts.find(p => p.code === code);
    return of(product).pipe(delay(100));
  }
}
