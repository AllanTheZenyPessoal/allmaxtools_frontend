import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MessageService, MenuItem, ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { InputMaskModule } from 'primeng/inputmask';
import { CheckboxModule } from 'primeng/checkbox';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { DialogModule } from 'primeng/dialog';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CompanyService } from 'app/services/company.service';
import { UserService } from 'app/services/user.service';
import { Company, CompanyUpdateRequest } from 'app/models/company.model';
import { UserApi, UserRole } from 'app/models/user.model';

@Component({
  selector: 'app-company-edit',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    CardModule,
    ToastModule,
    InputMaskModule,
    CheckboxModule,
    BreadcrumbModule,
    TableModule,
    TagModule,
    TooltipModule,
    DialogModule,
    ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="company-edit-container space-y-3">
      <p-toast></p-toast>
      <p-confirmDialog></p-confirmDialog>

      <p-breadcrumb [model]="breadcrumbItems" [home]="breadcrumbHome" styleClass="mb-3 border-none bg-transparent"></p-breadcrumb>

      <p-card styleClass="p-3 border-0 shadow-none">
        <ng-template pTemplate="header">
          <div class="flex items-center justify-between p-4">
            <div class="flex items-center gap-3">
              <i class="pi pi-building text-xl"></i>
              <h2 class="text-xl font-semibold m-0">Editar Empresa</h2>
            </div>
            <p-button
              icon="pi pi-arrow-left"
              label="Voltar"
              styleClass="p-button-text p-button-secondary"
              (onClick)="goBack()">
            </p-button>
          </div>
        </ng-template>

        <form [formGroup]="companyForm" (ngSubmit)="onSubmit()" *ngIf="!loadingData">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-4">
              <h3 class="text-lg font-medium text-gray-700 mb-4">Dados da Empresa</h3>

              <div class="flex flex-col gap-2">
                <label for="razao_social" class="font-medium text-gray-700">Razão Social *</label>
                <input id="razao_social" type="text" pInputText formControlName="razao_social"
                  placeholder="Digite a razão social" class="w-full" />
                <small class="text-red-500" *ngIf="companyForm.get('razao_social')?.invalid && companyForm.get('razao_social')?.touched">
                  Razão social é obrigatória
                </small>
              </div>

              <div class="flex flex-col gap-2">
                <label for="nome_fantasia" class="font-medium text-gray-700">Nome Fantasia</label>
                <input id="nome_fantasia" type="text" pInputText formControlName="nome_fantasia"
                  placeholder="Digite o nome fantasia" class="w-full" />
              </div>

              <div class="flex flex-col gap-2">
                <label for="cnpj" class="font-medium text-gray-700">CNPJ *</label>
                <p-inputMask id="cnpj" formControlName="cnpj" mask="99.999.999/9999-99"
                  placeholder="00.000.000/0000-00" styleClass="w-full" />
                <small class="text-red-500" *ngIf="companyForm.get('cnpj')?.invalid && companyForm.get('cnpj')?.touched">
                  CNPJ é obrigatório
                </small>
              </div>

              <div class="flex items-center gap-2 pt-2">
                <p-checkbox formControlName="active" [binary]="true" inputId="active"></p-checkbox>
                <label for="active" class="font-medium text-gray-700">Empresa ativa</label>
              </div>
            </div>

            <div class="space-y-4">
              <h3 class="text-lg font-medium text-gray-700 mb-4">Contato</h3>

              <div class="flex flex-col gap-2">
                <label for="email" class="font-medium text-gray-700">E-mail *</label>
                <input id="email" type="email" pInputText formControlName="email"
                  placeholder="contato&#64;empresa.com" class="w-full" />
                <small class="text-red-500" *ngIf="companyForm.get('email')?.invalid && companyForm.get('email')?.touched">
                  E-mail válido é obrigatório
                </small>
              </div>

              <div class="flex flex-col gap-2">
                <label for="phone" class="font-medium text-gray-700">Telefone</label>
                <p-inputMask id="phone" formControlName="phone" mask="(99) 99999-9999"
                  placeholder="(00) 00000-0000" styleClass="w-full" />
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
            <p-button label="Cancelar" icon="pi pi-times" styleClass="p-button-outlined"
              (onClick)="onCancel()"></p-button>
            <p-button type="submit" label="Salvar Alterações" icon="pi pi-check"
              [loading]="isLoading" [disabled]="!companyForm.valid || !companyForm.dirty"></p-button>
          </div>
        </form>

        <div *ngIf="loadingData" class="flex justify-center items-center py-16">
          <i class="pi pi-spin pi-spinner text-4xl text-gray-400"></i>
        </div>
      </p-card>

      <!-- Usuários Vinculados -->
      <p-card styleClass="p-3 border-0 shadow-none" *ngIf="!loadingData">
        <ng-template pTemplate="header">
          <div class="flex items-center justify-between p-4">
            <div class="flex items-center gap-3">
              <i class="pi pi-users text-xl"></i>
              <h2 class="text-xl font-semibold m-0">Usuários Vinculados</h2>
            </div>
            <p-button
              label="Vincular Usuário"
              icon="pi pi-user-plus"
              (onClick)="openAttachDialog()">
            </p-button>
          </div>
        </ng-template>

        <p-table
          [value]="linkedUsers"
          [loading]="loadingUsers"
          [paginator]="linkedUsers.length > 5"
          [rows]="5"
          styleClass="p-datatable-striped text-sm w-full">

          <ng-template pTemplate="header">
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Papel</th>
              <th>Status</th>
              <th class="text-center" style="width: 100px;">Ações</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-user>
            <tr>
              <td class="font-medium">{{ user.id_user }}</td>
              <td>{{ user.username }}</td>
              <td>{{ user.email }}</td>
              <td>
                <p-tag [value]="getRoleLabel(user.role)" [severity]="getRoleSeverity(user.role)"></p-tag>
              </td>
              <td>
                <p-tag [value]="user.active ? 'Ativo' : 'Inativo'" [severity]="user.active ? 'success' : 'danger'"></p-tag>
              </td>
              <td class="text-center">
                <p-button
                  icon="pi pi-link"
                  [rounded]="true"
                  [text]="true"
                  severity="danger"
                  pTooltip="Desvincular"
                  tooltipPosition="top"
                  (onClick)="confirmDetach(user)">
                </p-button>
              </td>
            </tr>
          </ng-template>

          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="6" class="text-center">
                <div class="flex flex-col items-center justify-center py-6 gap-2">
                  <i class="pi pi-users text-4xl text-gray-300"></i>
                  <p class="text-gray-500 m-0">Nenhum usuário vinculado a esta empresa</p>
                </div>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </p-card>

      <!-- Dialog Vincular Usuário -->
      <p-dialog
        header="Vincular Usuário à Empresa"
        [(visible)]="attachDialogVisible"
        [modal]="true"
        [style]="{ width: '700px' }"
        [closable]="true">

        <div class="mb-4">
          <div class="flex flex-col gap-2">
            <label class="font-medium text-sm">Buscar usuário sem empresa</label>
            <input type="text" pInputText [(ngModel)]="userSearchText"
              placeholder="Buscar por nome ou e-mail..."
              class="w-full" (input)="filterAvailableUsers()" />
          </div>
        </div>

        <p-table
          [value]="filteredAvailableUsers"
          [loading]="loadingAvailableUsers"
          [paginator]="filteredAvailableUsers.length > 5"
          [rows]="5"
          styleClass="p-datatable-striped text-sm w-full">

          <ng-template pTemplate="header">
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Papel</th>
              <th class="text-center" style="width: 100px;">Ação</th>
            </tr>
          </ng-template>

          <ng-template pTemplate="body" let-user>
            <tr>
              <td class="font-medium">{{ user.id_user }}</td>
              <td>{{ user.username }}</td>
              <td>{{ user.email }}</td>
              <td>
                <p-tag [value]="getRoleLabel(user.role)" [severity]="getRoleSeverity(user.role)"></p-tag>
              </td>
              <td class="text-center">
                <p-button
                  icon="pi pi-link"
                  [rounded]="true"
                  [text]="true"
                  severity="success"
                  pTooltip="Vincular"
                  tooltipPosition="top"
                  (onClick)="attachUser(user)">
                </p-button>
              </td>
            </tr>
          </ng-template>

          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="5" class="text-center">
                <p class="text-gray-500 py-4 m-0">Nenhum usuário disponível para vincular</p>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </p-dialog>
    </div>
  `,
  styles: [`
    .company-edit-container {
      padding: 1rem;
      background-color: white;
      border-radius: 0.5rem;
      min-height: calc(100vh - 70px - 2rem);
    }
    :host ::ng-deep .p-card { border: none !important; box-shadow: none !important; }
    :host ::ng-deep .p-inputmask { width: 100%; }
  `]
})
export class CompanyEditComponent implements OnInit {
  private fb = inject(FormBuilder);
  private companyService = inject(CompanyService);
  private userService = inject(UserService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  companyForm!: FormGroup;
  companyId!: number;
  isLoading = false;
  loadingData = true;

  // User management
  linkedUsers: UserApi[] = [];
  availableUsers: UserApi[] = [];
  filteredAvailableUsers: UserApi[] = [];
  loadingUsers = false;
  loadingAvailableUsers = false;
  attachDialogVisible = false;
  userSearchText = '';

  breadcrumbItems: MenuItem[] = [
    { label: 'Empresas', icon: 'pi pi-building', routerLink: '/company-list' },
    { label: 'Editar' }
  ];
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/home' };

  ngOnInit() {
    this.initializeForm();
    this.companyId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.companyId) {
      this.loadCompany();
      this.loadLinkedUsers();
    } else {
      this.router.navigate(['/company-list']);
    }
  }

  initializeForm() {
    this.companyForm = this.fb.group({
      razao_social: ['', [Validators.required]],
      nome_fantasia: [''],
      cnpj: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      active: [true]
    });
  }

  loadCompany() {
    this.loadingData = true;
    this.companyService.getById(this.companyId).subscribe({
      next: (company: Company) => {
        this.companyForm.patchValue({
          razao_social: company.razao_social,
          nome_fantasia: company.nome_fantasia,
          cnpj: company.cnpj,
          email: company.email,
          phone: company.phone,
          active: company.active
        });
        this.companyForm.markAsPristine();
        this.loadingData = false;
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: error?.error?.detail || 'Erro ao carregar dados da empresa'
        });
        this.loadingData = false;
        setTimeout(() => this.router.navigate(['/company-list']), 2000);
      }
    });
  }

  onSubmit() {
    if (this.companyForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;
    const formValue = this.companyForm.value;

    const requestBody: CompanyUpdateRequest = {
      razao_social: formValue.razao_social,
      nome_fantasia: formValue.nome_fantasia,
      cnpj: formValue.cnpj?.replace(/[^\d]/g, ''),
      email: formValue.email,
      phone: formValue.phone?.replace(/[^\d]/g, ''),
      active: formValue.active
    };

    this.companyService.update(this.companyId, requestBody).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sucesso',
          detail: 'Empresa atualizada com sucesso!'
        });
        this.isLoading = false;
        setTimeout(() => this.router.navigate(['/company-list']), 2000);
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: error?.error?.detail || 'Erro ao atualizar empresa'
        });
        this.isLoading = false;
      }
    });
  }

  onCancel() {
    this.router.navigate(['/company-list']);
  }

  goBack() {
    this.router.navigate(['/company-list']);
  }

  private markFormGroupTouched() {
    Object.keys(this.companyForm.controls).forEach(key => {
      this.companyForm.get(key)?.markAsTouched();
    });
  }

  // === User management ===

  loadLinkedUsers() {
    this.loadingUsers = true;
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.linkedUsers = users.filter(u => u.company_id === this.companyId);
        this.loadingUsers = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao carregar usuários' });
        this.loadingUsers = false;
      }
    });
  }

  openAttachDialog() {
    this.attachDialogVisible = true;
    this.userSearchText = '';
    this.loadAvailableUsers();
  }

  loadAvailableUsers() {
    this.loadingAvailableUsers = true;
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.availableUsers = users.filter(u => !u.company_id);
        this.filteredAvailableUsers = this.availableUsers;
        this.loadingAvailableUsers = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Erro', detail: 'Erro ao carregar usuários disponíveis' });
        this.loadingAvailableUsers = false;
      }
    });
  }

  filterAvailableUsers() {
    if (!this.userSearchText) {
      this.filteredAvailableUsers = this.availableUsers;
      return;
    }
    const q = this.userSearchText.toLowerCase();
    this.filteredAvailableUsers = this.availableUsers.filter(u =>
      u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }

  attachUser(user: UserApi) {
    this.companyService.attachUser({ id_company: this.companyId, id_user: user.id_user }).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: `Usuário "${user.username}" vinculado com sucesso` });
        this.attachDialogVisible = false;
        this.loadLinkedUsers();
      },
      error: (error) => {
        this.messageService.add({ severity: 'error', summary: 'Erro', detail: error?.error?.detail || 'Erro ao vincular usuário' });
      }
    });
  }

  confirmDetach(user: UserApi) {
    this.confirmationService.confirm({
      message: `Deseja realmente desvincular o usuário "${user.username}" desta empresa?`,
      header: 'Confirmar Desvinculação',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',
      accept: () => {
        this.companyService.detachUser({ id_company: this.companyId, id_user: user.id_user }).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Sucesso', detail: `Usuário "${user.username}" desvinculado com sucesso` });
            this.loadLinkedUsers();
          },
          error: (error) => {
            this.messageService.add({ severity: 'error', summary: 'Erro', detail: error?.error?.detail || 'Erro ao desvincular usuário' });
          }
        });
      }
    });
  }

  getRoleLabel(role: string): string {
    const labels: Record<string, string> = {
      [UserRole.SUPER_ADMIN]: 'Super Admin',
      [UserRole.ADMIN]: 'Admin',
      [UserRole.USER]: 'Usuário',
      [UserRole.PARTNER]: 'Parceiro'
    };
    return labels[role] || role;
  }

  getRoleSeverity(role: string): 'success' | 'secondary' | 'info' | 'warning' | 'danger' | 'contrast' {
    switch (role) {
      case UserRole.SUPER_ADMIN: return 'danger';
      case UserRole.ADMIN: return 'warning';
      case UserRole.USER: return 'info';
      default: return 'secondary';
    }
  }
}
