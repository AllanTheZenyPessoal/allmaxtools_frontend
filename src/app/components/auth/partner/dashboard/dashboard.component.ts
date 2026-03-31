import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';
import { MessageModule } from 'primeng/message';
import { forkJoin } from 'rxjs';
import { SalesOrderService, BusinessPartnerService, AuthService } from 'app/services';
import { SalesOrder } from 'app/models/sales-order.model';
import { BusinessPartnerFull } from 'app/models/business-partner.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    CardModule,
    ButtonModule,
    ChartModule,
    TableModule,
    SkeletonModule,
    TagModule,
    MessageModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private salesOrderService = inject(SalesOrderService);
  private businessPartnerService = inject(BusinessPartnerService);
  private authService = inject(AuthService);

  loading = true;
  error = '';

  totalOrders = 0;
  monthOrders = 0;
  activeClients = 0;

  salesChartData: any;
  salesChartOptions: any;
  recentOrders: SalesOrder[] = [];

  private allOrders: SalesOrder[] = [];
  private allPartners: BusinessPartnerFull[] = [];

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    this.loading = true;
    this.error = '';

    const currentUser = this.authService.getCurrentUser();
    const companyId = currentUser?.companyId;

    const orders$ = this.salesOrderService.getSalesOrders();
    const partners$ = companyId
      ? this.businessPartnerService.list(companyId)
      : null;

    const sources: Record<string, any> = { orders: orders$ };
    if (partners$) {
      sources['partners'] = partners$;
    }

    forkJoin(sources).subscribe({
      next: (results: any) => {
        this.allOrders = results.orders || [];
        this.allPartners = results.partners || [];
        this.computeMetrics();
        this.buildChart();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar dados do dashboard:', err);
        this.error = err?.error?.detail || 'Erro ao carregar dados do dashboard.';
        this.loading = false;
      }
    });
  }

  private computeMetrics(): void {
    this.totalOrders = this.allOrders.length;

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    this.monthOrders = this.allOrders.filter(o => {
      const d = new Date(o.created_at || o.data_lancamento);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    }).length;

    this.activeClients = this.allPartners.length;

    // Most recent 5 orders (API already returns DESC)
    this.recentOrders = this.allOrders.slice(0, 5);
  }

  private buildChart(): void {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const now = new Date();

    // Last 6 months
    const labels: string[] = [];
    const data: number[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = d.getMonth();
      const year = d.getFullYear();
      labels.push(`${months[month]}/${year.toString().slice(2)}`);
      data.push(
        this.allOrders.filter(o => {
          const od = new Date(o.created_at || o.data_lancamento);
          return od.getMonth() === month && od.getFullYear() === year;
        }).length
      );
    }

    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--p-text-color') || '#495057';
    const surfaceBorder = documentStyle.getPropertyValue('--p-content-border-color') || '#dee2e6';

    this.salesChartData = {
      labels,
      datasets: [
        {
          label: 'Pedidos',
          data,
          fill: true,
          backgroundColor: 'rgba(6, 182, 212, 0.15)',
          borderColor: '#06b6d4',
          tension: 0.4,
          pointBackgroundColor: '#06b6d4'
        }
      ]
    };

    this.salesChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: textColor } }
      },
      scales: {
        x: {
          ticks: { color: textColor },
          grid: { color: surfaceBorder }
        },
        y: {
          beginAtZero: true,
          ticks: { color: textColor, stepSize: 1 },
          grid: { color: surfaceBorder }
        }
      }
    };
  }

  formatDate(dateStr: string | undefined): string {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR');
  }
}
