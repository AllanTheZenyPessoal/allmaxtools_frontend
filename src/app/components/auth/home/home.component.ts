import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ChartModule } from 'primeng/chart';
import { TagModule } from 'primeng/tag';
import { AvatarModule } from 'primeng/avatar';
import { ProgressBarModule } from 'primeng/progressbar';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { MenuItem } from 'primeng/api';

interface RecentOrder {
  id: string;
  customer: string;
  product: string;
  amount: number;
  status: string;
  date: string;
  progress: number;
}

interface Stats {
  totalRevenue: number;
  totalOrders: number;
  newCustomers: number;
  growthRate: number;
}

interface SalesData {
  labels: string[];
  datasets: any[];
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ 
    CommonModule,
    RouterModule,
    CardModule,
    ButtonModule,
    TableModule,
    ChartModule,
    TagModule,
    AvatarModule,
    ProgressBarModule,
    BreadcrumbModule
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  
  // Breadcrumb
  breadcrumbItems: MenuItem[] = [
    { label: 'Dashboard', icon: 'pi pi-home' }
  ];
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/home' };

  // Stats Cards Data
  stats: Stats = {
    totalRevenue: 125890.50,
    totalOrders: 1254,
    newCustomers: 382,
    growthRate: 12.5
  };
  
  // Chart Data
  salesChartData: SalesData = {
    labels: [],
    datasets: []
  };
  
  salesChartOptions: any;
  
  // Recent Orders
  recentOrders: RecentOrder[] = [
    { 
      id: '#5489', 
      customer: 'João Silva', 
      product: 'Produto A',
      amount: 2340, 
      status: 'Completo', 
      date: '2025-11-10',
      progress: 100
    },
    { 
      id: '#5490', 
      customer: 'Maria Santos', 
      product: 'Produto B',
      amount: 1890, 
      status: 'Pendente', 
      date: '2025-11-10',
      progress: 65
    },
    { 
      id: '#5491', 
      customer: 'Carlos Oliveira', 
      product: 'Produto C',
      amount: 4560, 
      status: 'Completo', 
      date: '2025-11-09',
      progress: 100
    },
    { 
      id: '#5492', 
      customer: 'Ana Costa', 
      product: 'Produto D',
      amount: 890, 
      status: 'Cancelado', 
      date: '2025-11-09',
      progress: 0
    },
    { 
      id: '#5493', 
      customer: 'Roberto Lima', 
      product: 'Produto E',
      amount: 3200, 
      status: 'Pendente', 
      date: '2025-11-08',
      progress: 45
    }
  ];

  ngOnInit() {
    this.initCharts();
  }
  
  initCharts() {
    // Sales Chart Data with Gray theme
    this.salesChartData = {
      labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
      datasets: [
        {
          label: 'Vendas 2025',
          data: [65000, 59000, 80000, 81000, 96000, 125890],
          fill: true,
          backgroundColor: 'rgba(75, 85, 99, 0.1)',
          borderColor: '#4b5563',
          tension: 0.4,
          pointBackgroundColor: '#4b5563',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#4b5563'
        }
      ]
    };
    
    // Chart Options
    this.salesChartOptions = {
      plugins: {
        legend: {
          labels: {
            color: '#64748b'
          }
        }
      },
      scales: {
        x: {
          ticks: {
            color: '#64748b'
          },
          grid: {
            color: '#e9ecef'
          }
        },
        y: {
          ticks: {
            color: '#64748b'
          },
          grid: {
            color: '#e9ecef'
          }
        }
      }
    };
  }
  
  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'completed': 'Concluído',
      'pending': 'Pendente',
      'cancelled': 'Cancelado'
    };
    return labels[status] || status;
  }
  
  getStatusSeverity(status: string): 'success' | 'warning' | 'danger' | 'info' {
    const severities: { [key: string]: 'success' | 'warning' | 'danger' | 'info' } = {
      'Completo': 'success',
      'Pendente': 'warning',
      'Cancelado': 'danger'
    };
    return severities[status] || 'info';
  }
}
