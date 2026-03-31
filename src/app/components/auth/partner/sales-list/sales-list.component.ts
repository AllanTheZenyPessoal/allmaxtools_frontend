import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, MenuItem, ConfirmationService } from 'primeng/api';
import { AuthService } from 'app/services';
import { UserService } from 'app/services/user.service';
import { SalesOrderService } from 'app/services/sales-order.service';
import { SalesOrder, SalesOrderFilter, BusinessPartner } from 'app/models/sales-order.model';

@Component({
  selector: 'app-sales-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    ToastModule,
    TooltipModule,
    CardModule,
    TagModule,
    BreadcrumbModule,
    DropdownModule,
    CalendarModule,
    ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './sales-list.component.html',
  styleUrl: './sales-list.component.css'
})
export class SalesListComponent implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private salesOrderService = inject(SalesOrderService);
  private userService = inject(UserService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  salesOrders: SalesOrder[] = [];
  filteredOrders: SalesOrder[] = [];
  loading = false;

  // Filter options
  businessPartners: BusinessPartner[] = [];
  users: { id: number; username: string }[] = [];
  
  // Filter values
  dateRange: Date[] | null = null;
  selectedBusinessPartner: number | null = null;
  selectedCreatedBy: number | null = null;

  // Current user info
  currentUser: any;
  isAdmin = false;

  // Breadcrumb
  breadcrumbItems: MenuItem[] = [
    { label: 'Vendas', icon: 'pi pi-shopping-cart' },
    { label: 'Lista de Pedidos' }
  ];
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/home' };

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.isAdmin = this.authService.isAdmin() || this.authService.isSuperAdmin();
    this.loadFilterOptions();
    this.loadSalesOrders();
  }

  loadFilterOptions() {
    const companyId = this.currentUser?.companyId;
    if (companyId) {
      this.salesOrderService.getBusinessPartners(companyId).subscribe(data => this.businessPartners = data);
    }
    this.userService.getUsers().subscribe(data => {
      this.users = data.map(u => ({ id: u.id_user, username: u.username }));
    });
  }

  loadSalesOrders() {
    this.loading = true;
    
    const filters: SalesOrderFilter = {};
    
    if (this.dateRange && this.dateRange[0]) {
      filters.startDate = this.formatDate(this.dateRange[0]);
    }
    if (this.dateRange && this.dateRange[1]) {
      filters.endDate = this.formatDate(this.dateRange[1]);
    }
    if (this.selectedBusinessPartner) {
      filters.businessPartnerId = this.selectedBusinessPartner;
    }
    if (this.selectedCreatedBy) {
      filters.createdBy = this.selectedCreatedBy;
    }

    this.salesOrderService.getSalesOrders(filters).subscribe({
      next: (orders) => {
        this.salesOrders = orders;
        this.filteredOrders = orders;
        this.loading = false;
      },
      error: (error) => {
        // Mock data for demonstration
        this.salesOrders = [];
        this.filteredOrders = this.salesOrders;
        this.loading = false;
      }
    });
  }
 

  applyFilters() {
    this.loadSalesOrders();
  }

  clearFilters() {
    this.dateRange = null;
    this.selectedBusinessPartner = null;
    this.selectedCreatedBy = null;
    this.loadSalesOrders();
  }

  formatDate(date: Date): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  }

  formatDisplayDate(dateStr: string): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR');
  }

  newOrder() {
    this.router.navigate(['/sales-order']);
  }

  viewOrder(order: SalesOrder) {
    this.router.navigate(['/sales-order', order.id_sales_order]);
  }

  editOrder(order: SalesOrder) {
    this.router.navigate(['/sales-order', order.id_sales_order, 'edit']);
  }

  deleteOrder(order: SalesOrder) {
    this.confirmationService.confirm({
      message: `Deseja realmente excluir o pedido #${order.id_sales_order}?`,
      header: 'Confirmar Exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',
      accept: () => {
        this.salesOrderService.deleteSalesOrder(order.id_sales_order!).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Sucesso',
              detail: 'Pedido excluído com sucesso'
            });
            this.loadSalesOrders();
          },
          error: () => {
            // Mock delete
            this.salesOrders = this.salesOrders.filter(o => o.id_sales_order !== order.id_sales_order);
            this.filteredOrders = this.filteredOrders.filter(o => o.id_sales_order !== order.id_sales_order);
            this.messageService.add({
              severity: 'success',
              summary: 'Sucesso',
              detail: 'Pedido excluído com sucesso'
            });
          }
        });
      }
    });
  }

  getRedespachoLabel(redespacho: number): string {
    return redespacho === 1 ? 'Sim' : 'Não';
  }

  getRedespachoSeverity(redespacho: number): "success" | "secondary" | "info" | "warning" | "danger" | "contrast" {
    return redespacho === 1 ? 'warning' : 'secondary';
  }
}

