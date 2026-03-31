import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SalesOrderService } from './sales-order.service';
import { environment } from '../../environments/environment';
import { SalesOrderCreateRequest } from '../models/sales-order.model';

describe('SalesOrderService', () => {
  let service: SalesOrderService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        SalesOrderService
      ]
    });

    service = TestBed.inject(SalesOrderService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getSalesOrders', () => {
    it('should send GET to /salesorder/list/ without filters', () => {
      service.getSalesOrders().subscribe(orders => {
        expect(orders.length).toBe(1);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/salesorder/list/`);
      expect(req.request.method).toBe('GET');
      req.flush([{ id_sales_order: 1, redespacho: 0, data_lancamento: '2025-01-01', data_entrega: '2025-01-08', discount: 0, observation: '', id_company: 1, id_business_partner: 1, id_company_branch: 1 }]);
    });

    it('should include query params when filters provided', () => {
      service.getSalesOrders({
        startDate: '2025-01-01',
        endDate: '2025-01-31',
        businessPartnerId: 3
      }).subscribe();

      const req = httpMock.expectOne(r => r.url === `${environment.apiUrl}/salesorder/list/`);
      expect(req.request.params.get('start_date')).toBe('2025-01-01');
      expect(req.request.params.get('end_date')).toBe('2025-01-31');
      expect(req.request.params.get('business_partner_id')).toBe('3');
      req.flush([]);
    });
  });

  describe('getSalesOrderById', () => {
    it('should send GET to /salesorder/{id}', () => {
      service.getSalesOrderById(42).subscribe(order => {
        expect(order.id_sales_order).toBe(42);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/salesorder/42`);
      expect(req.request.method).toBe('GET');
      req.flush({ id_sales_order: 42, redespacho: 0, data_lancamento: '2025-01-01', data_entrega: '2025-01-08', discount: 0, observation: '', id_company: 1, id_business_partner: 1, id_company_branch: 1 });
    });
  });

  describe('createSalesOrder', () => {
    it('should send POST to /salesorder/save/ and return {status, message, id_sales_order}', () => {
      const order: SalesOrderCreateRequest = {
        redespacho: 0,
        data_lancamento: '2025-01-01',
        data_entrega: '2025-01-08',
        discount: 5,
        observation: 'test',
        id_business_partner: 1,
        id_company_branch: 1
      };

      service.createSalesOrder(order).subscribe(response => {
        expect(response.status).toBe('success');
        expect(response.message).toBe('Sales order created');
        expect(response.id_sales_order).toBe(100);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/salesorder/save/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(order);
      req.flush({ status: 'success', message: 'Sales order created', id_sales_order: 100 });
    });
  });

  describe('updateSalesOrder', () => {
    it('should send PUT to /salesorder/update/{id} and return {status, message, id_sales_order}', () => {
      const update = { discount: 10 };

      service.updateSalesOrder(42, update).subscribe(response => {
        expect(response.id_sales_order).toBe(42);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/salesorder/update/42`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(update);
      req.flush({ status: 'success', message: 'Updated', id_sales_order: 42 });
    });
  });

  describe('deleteSalesOrder', () => {
    it('should send DELETE to /salesorder/delete/{id} and return {message}', () => {
      service.deleteSalesOrder(42).subscribe(response => {
        expect(response.message).toBe('Sales order deleted');
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/salesorder/delete/42`);
      expect(req.request.method).toBe('DELETE');
      req.flush({ message: 'Sales order deleted' });
    });
  });

  describe('auxiliary resource endpoints', () => {
    it('should send GET to /businnespartner/list/{companyId}', () => {
      service.getBusinessPartners(1).subscribe(partners => {
        expect(partners.length).toBe(1);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/businnespartner/list/1`);
      expect(req.request.method).toBe('GET');
      req.flush([{ id_business_partner: 1, razao_social: 'Test', nome_fantasia: 'Test', cnpj: '123', email: 'a@b.com', phone: '123' }]);
    });

    it('should send GET to /paymentmethod/list/{companyId}', () => {
      service.getPaymentMethods(2).subscribe();
      const req = httpMock.expectOne(`${environment.apiUrl}/paymentmethod/list/2`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });

    it('should send GET to /paymentterm/list/{companyId}', () => {
      service.getPaymentTerms(2).subscribe();
      const req = httpMock.expectOne(`${environment.apiUrl}/paymentterm/list/2`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });

    it('should send GET to /branch/list/{companyId}', () => {
      service.getBranches(3).subscribe();
      const req = httpMock.expectOne(`${environment.apiUrl}/branch/list/3`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });

    it('should send GET to /freight/list/{companyId}', () => {
      service.getFreights(3).subscribe();
      const req = httpMock.expectOne(`${environment.apiUrl}/freight/list/3`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });

    it('should send GET to /utilization/list/{companyId}', () => {
      service.getUtilizations(3).subscribe();
      const req = httpMock.expectOne(`${environment.apiUrl}/utilization/list/3`);
      expect(req.request.method).toBe('GET');
      req.flush([]);
    });
  });

  describe('error handling', () => {
    it('should propagate 404 error on getSalesOrderById', () => {
      service.getSalesOrderById(999).subscribe({
        next: () => fail('should have errored'),
        error: (error) => {
          expect(error.status).toBe(404);
        }
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/salesorder/999`);
      req.flush({ detail: 'Sales order not found' }, { status: 404, statusText: 'Not Found' });
    });
  });
});
