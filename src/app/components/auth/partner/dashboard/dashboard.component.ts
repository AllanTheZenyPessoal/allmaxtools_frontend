import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    ChartModule,
    TableModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  // Dados de exemplo para o dashboard
  salesData: any;
  recentOrders: any[] = [];

  constructor() {
    this.initChartData();
    this.initRecentOrders();
  }

  initChartData() {
    this.salesData = {
      labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
      datasets: [
        {
          label: 'Vendas 2024',
          data: [65, 59, 80, 81, 56, 55],
          backgroundColor: '#06b6d4', // Cyan
          borderColor: '#0891b2',
          tension: 0.4
        }
      ]
    };
  }

  initRecentOrders() {
    this.recentOrders = [
      { id: '001', cliente: 'Cliente A', valor: 'R$ 1.500,00', status: 'Aprovado' },
      { id: '002', cliente: 'Cliente B', valor: 'R$ 2.300,00', status: 'Pendente' },
      { id: '003', cliente: 'Cliente C', valor: 'R$ 890,00', status: 'Aprovado' }
    ];
  }
}
