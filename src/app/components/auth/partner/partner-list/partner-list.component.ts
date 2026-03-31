import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { CardModule } from 'primeng/card';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService, MenuItem, ConfirmationService } from 'primeng/api';
import { AuthService } from 'app/services';
import { BusinessPartnerService } from 'app/services/business-partner.service';
import { BusinessPartnerFull } from 'app/models/business-partner.model';

@Component({
  selector: 'app-partner-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    ToastModule,
    TooltipModule,
    CardModule,
    BreadcrumbModule,
    ConfirmDialogModule,
    InputTextModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './partner-list.component.html',
  styleUrl: './partner-list.component.css'
})
export class PartnerListComponent implements OnInit {
  private router = inject(Router);
  private authService = inject(AuthService);
  private bpService = inject(BusinessPartnerService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  partners: BusinessPartnerFull[] = [];
  filteredPartners: BusinessPartnerFull[] = [];
  loading = false;
  searchText = '';

  breadcrumbItems: MenuItem[] = [
    { label: 'Parceiros', icon: 'pi pi-users' },
    { label: 'Lista de Parceiros' }
  ];
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/home' };

  ngOnInit() {
    this.loadPartners();
  }

  loadPartners() {
    this.loading = true;
    const companyId = this.authService.getUserCompanyId();
    if (!companyId) {
      this.loading = false;
      return;
    }

    this.bpService.list(companyId).subscribe({
      next: (data) => {
        this.partners = data;
        this.filteredPartners = data;
        this.loading = false;
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: error?.error?.detail || 'Erro ao carregar parceiros'
        });
        this.partners = [];
        this.filteredPartners = [];
        this.loading = false;
      }
    });
  }

  filterPartners() {
    if (!this.searchText) {
      this.filteredPartners = this.partners;
      return;
    }
    const query = this.searchText.toLowerCase();
    this.filteredPartners = this.partners.filter(p =>
      p.razao_social.toLowerCase().includes(query) ||
      p.nome_fantasia.toLowerCase().includes(query) ||
      p.cnpj.includes(query) ||
      p.email.toLowerCase().includes(query)
    );
  }

  clearFilter() {
    this.searchText = '';
    this.filteredPartners = this.partners;
  }

  newPartner() {
    this.router.navigate(['/business-partner']);
  }

  viewPartner(partner: BusinessPartnerFull) {
    this.router.navigate(['/business-partner', partner.IdBusinessPartner]);
  }

  editPartner(partner: BusinessPartnerFull) {
    this.router.navigate(['/business-partner', partner.IdBusinessPartner, 'edit']);
  }

  deletePartner(partner: BusinessPartnerFull) {
    this.confirmationService.confirm({
      message: `Deseja realmente excluir o parceiro "${partner.nome_fantasia}"?`,
      header: 'Confirmar Exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',
      accept: () => {
        this.bpService.delete(partner.IdBusinessPartner).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Sucesso',
              detail: 'Parceiro excluído com sucesso'
            });
            this.loadPartners();
          },
          error: (error) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erro',
              detail: error?.error?.detail || 'Erro ao excluir parceiro'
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
