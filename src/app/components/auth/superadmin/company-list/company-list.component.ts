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
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService, MenuItem, ConfirmationService } from 'primeng/api';
import { CompanyService } from 'app/services/company.service';
import { Company } from 'app/models/company.model';

@Component({
  selector: 'app-company-list',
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
    ConfirmDialogModule,
    InputTextModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="company-list-container space-y-3">
      <p-toast></p-toast>
      <p-confirmDialog></p-confirmDialog>

      <p-breadcrumb [model]="breadcrumbItems" [home]="breadcrumbHome" styleClass="mb-3 border-none bg-transparent"></p-breadcrumb>

      <p-card styleClass="p-3 border-0 shadow-none">
        <ng-template pTemplate="header">
          <div class="flex items-center justify-between p-4">
            <div class="flex items-center gap-3">
              <i class="pi pi-building text-xl"></i>
              <h2 class="text-xl font-semibold m-0">Lista de Empresas</h2>
            </div>
            <p-button
              label="Nova Empresa"
              icon="pi pi-plus"
              (onClick)="newCompany()">
            </p-button>
          </div>
        </ng-template>

        <!-- Search Filter -->
        <div class="mb-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div class="flex flex-col gap-2 md:col-span-3">
              <label class="font-medium text-sm">Buscar</label>
              <input type="text" pInputText [(ngModel)]="searchText"
                placeholder="Buscar por razão social, nome fantasia, CNPJ ou e-mail..."
                class="w-full" (input)="filterCompanies()" />
            </div>
            <div class="flex gap-2">
              <p-button label="Limpar" icon="pi pi-times" severity="secondary" [outlined]="true"
                (onClick)="clearFilter()"></p-button>
            </div>
          </div>
        </div>

        <!-- Table -->
        <p-table
          [value]="filteredCompanies"
          [loading]="loading"
          [paginator]="true"
          [rows]="10"
          [rowsPerPageOptions]="[10, 25, 50]"
          styleClass="p-datatable-striped text-sm w-full">

          <ng-template pTemplate="header">
            <tr>
              <th>ID</th>
              <th>Razão Social</th>
              <th>Nome Fantasia</th>
              <th>CNPJ</th>
              <th>E-mail</th>
              <th>Telefone</th>
              <th>Status</th>
              <th class="text-center" style="width: 120px;">Ações</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-company>
            <tr>
              <td class="font-medium">{{ company.id_company }}</td>
              <td>{{ company.razao_social }}</td>
              <td>{{ company.nome_fantasia }}</td>
              <td>{{ formatCnpj(company.cnpj) }}</td>
              <td>{{ company.email }}</td>
              <td>{{ company.phone }}</td>
              <td>
                <p-tag
                  [value]="company.active ? 'Ativa' : 'Inativa'"
                  [severity]="company.active ? 'success' : 'danger'">
                </p-tag>
              </td>
              <td class="text-center">
                <div class="flex justify-center gap-1">
                  <p-button
                    icon="pi pi-pencil"
                    [rounded]="true"
                    [text]="true"
                    severity="secondary"
                    pTooltip="Editar"
                    tooltipPosition="top"
                    (onClick)="editCompany(company)">
                  </p-button>
                  <p-button
                    icon="pi pi-trash"
                    [rounded]="true"
                    [text]="true"
                    severity="danger"
                    pTooltip="Excluir"
                    tooltipPosition="top"
                    (onClick)="deleteCompany(company)">
                  </p-button>
                </div>
              </td>
            </tr>
          </ng-template>

          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="8" class="text-center">
                <div class="flex flex-col items-center justify-center py-8 gap-3">
                  <i class="pi pi-building text-5xl text-gray-300"></i>
                  <p class="text-gray-500 m-0">Nenhuma empresa encontrada</p>
                  <p-button
                    label="Cadastrar Nova Empresa"
                    icon="pi pi-plus"
                    [outlined]="true"
                    (onClick)="newCompany()">
                  </p-button>
                </div>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </p-card>
    </div>
  `,
  styles: [`
    .company-list-container {
      padding: 1rem;
      background-color: white;
      border-radius: 0.5rem;
      min-height: calc(100vh - 70px - 2rem);
    }
    :host ::ng-deep .p-card { border: none !important; box-shadow: none !important; }
  `]
})
export class CompanyListComponent implements OnInit {
  private router = inject(Router);
  private companyService = inject(CompanyService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  companies: Company[] = [];
  filteredCompanies: Company[] = [];
  loading = false;
  searchText = '';

  breadcrumbItems: MenuItem[] = [
    { label: 'Empresas', icon: 'pi pi-building' },
    { label: 'Lista de Empresas' }
  ];
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/home' };

  ngOnInit() {
    this.loadCompanies();
  }

  loadCompanies() {
    this.loading = true;
    this.companyService.list().subscribe({
      next: (data) => {
        this.companies = data;
        this.filteredCompanies = data;
        this.loading = false;
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: error?.error?.detail || 'Erro ao carregar empresas'
        });
        this.companies = [];
        this.filteredCompanies = [];
        this.loading = false;
      }
    });
  }

  filterCompanies() {
    if (!this.searchText) {
      this.filteredCompanies = this.companies;
      return;
    }
    const query = this.searchText.toLowerCase();
    this.filteredCompanies = this.companies.filter(c =>
      c.razao_social.toLowerCase().includes(query) ||
      c.nome_fantasia.toLowerCase().includes(query) ||
      c.cnpj.includes(query) ||
      c.email.toLowerCase().includes(query)
    );
  }

  clearFilter() {
    this.searchText = '';
    this.filteredCompanies = this.companies;
  }

  newCompany() {
    this.router.navigate(['/company-create']);
  }

  editCompany(company: Company) {
    this.router.navigate(['/company-edit', company.id_company]);
  }

  deleteCompany(company: Company) {
    this.confirmationService.confirm({
      message: `Deseja realmente excluir a empresa "${company.razao_social}"?`,
      header: 'Confirmar Exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',
      accept: () => {
        this.companyService.delete(company.id_company).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Sucesso',
              detail: 'Empresa excluída com sucesso'
            });
            this.loadCompanies();
          },
          error: (error) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erro',
              detail: error?.error?.detail || 'Erro ao excluir empresa'
            });
          }
        });
      }
    });
  }

  formatCnpj(cnpj: string): string {
    if (!cnpj) return '-';
    const c = cnpj.replace(/\D/g, '');
    if (c.length !== 14) return cnpj;
    return c.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  }
}
