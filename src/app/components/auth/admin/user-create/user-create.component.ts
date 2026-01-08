import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService, MenuItem } from 'primeng/api';

// PrimeNG Imports
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { DropdownModule } from 'primeng/dropdown';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { CheckboxModule } from 'primeng/checkbox';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { InputMaskModule } from 'primeng/inputmask';

// Services
import { AuthService } from 'app/services/auth.service';
import { UserService } from 'app/services/user.service';
import { UserRole } from 'app/models/user.model';

interface Company {
  id_company: number;
  razao_social: string;
  cnpj?: string;
}

interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  phone?: string;
  company_id?: number;
  active: boolean;
  // Campos da empresa (para superadmin)
  razao_social?: string;
  nome_fantasia?: string;
  cnpj?: string;
}

@Component({
  selector: 'app-user-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    PasswordModule,
    DropdownModule,
    CardModule,
    ToastModule,
    CheckboxModule,
    BreadcrumbModule,
    InputMaskModule
  ],
  providers: [MessageService],
  template: `
    <div class="user-create-container space-y-3">
      <p-toast></p-toast>

      <!-- Breadcrumb -->
      <p-breadcrumb [model]="breadcrumbItems" [home]="breadcrumbHome" styleClass="mb-3 border-none bg-transparent"></p-breadcrumb>

      <p-card styleClass="p-3 border-0 shadow-none">
        <ng-template pTemplate="header">
          <div class="flex items-center justify-between p-4">
            <div class="flex items-center gap-3">
              <i class="pi pi-user-plus text-xl"></i>
              <h2 class="text-xl font-semibold m-0">{{ getPageTitle() }}</h2>
            </div>
            <p-button 
              icon="pi pi-arrow-left" 
              label="Voltar"
              styleClass="p-button-text p-button-secondary"
              (onClick)="goBack()">
            </p-button>
          </div>
        </ng-template>

        <form [formGroup]="userForm" (ngSubmit)="onSubmit()">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <!-- Coluna Esquerda - Dados do Usuário -->
            <div class="space-y-4">
              <h3 class="text-lg font-medium text-gray-700 mb-4">Dados do Usuário</h3>
              
              <!-- Username -->
              <div class="flex flex-col gap-2">
                <label for="username" class="font-medium text-gray-700">Nome de Usuário *</label>
                <input
                  id="username"
                  type="text"
                  pInputText
                  formControlName="username"
                  placeholder="Digite o nome de usuário"
                  class="w-full"
                />
                <small class="text-red-500" *ngIf="userForm.get('username')?.invalid && userForm.get('username')?.touched">
                  Nome de usuário é obrigatório (mín. 3 caracteres)
                </small>
              </div>

              <!-- Email -->
              <div class="flex flex-col gap-2">
                <label for="email" class="font-medium text-gray-700">E-mail *</label>
                <input
                  id="email"
                  type="email"
                  pInputText
                  formControlName="email"
                  placeholder="usuario@empresa.com"
                  class="w-full"
                />
                <small class="text-red-500" *ngIf="userForm.get('email')?.invalid && userForm.get('email')?.touched">
                  E-mail válido é obrigatório
                </small>
              </div>

              <!-- Phone -->
              <div class="flex flex-col gap-2">
                <label for="phone" class="font-medium text-gray-700">Telefone</label>
                <input
                  id="phone"
                  type="tel"
                  pInputText
                  formControlName="phone"
                  placeholder="(11) 99999-9999"
                  class="w-full"
                />
              </div>

              <!-- Password -->
              <div class="flex flex-col gap-2">
                <label for="password" class="font-medium text-gray-700">Senha *</label>
                <p-password
                  formControlName="password"
                  placeholder="Digite uma senha forte"
                  [toggleMask]="true"
                  [feedback]="true"
                  styleClass="w-full"
                  inputStyleClass="w-full"
                />
                <small class="text-red-500" *ngIf="userForm.get('password')?.invalid && userForm.get('password')?.touched">
                  Senha é obrigatória (mín. 6 caracteres)
                </small>
              </div>

              <!-- Confirm Password -->
              <div class="flex flex-col gap-2">
                <label for="confirmPassword" class="font-medium text-gray-700">Confirmar Senha *</label>
                <p-password
                  formControlName="confirmPassword"
                  placeholder="Confirme a senha"
                  [toggleMask]="true"
                  [feedback]="false"
                  styleClass="w-full"
                  inputStyleClass="w-full"
                />
                <small class="text-red-500" *ngIf="passwordsDontMatch() && userForm.get('confirmPassword')?.touched">
                  As senhas não coincidem
                </small>
              </div>

              <!-- Active Status -->
              <div class="flex items-center gap-2 pt-2">
                <p-checkbox
                  formControlName="active"
                  [binary]="true"
                  inputId="active">
                </p-checkbox>
                <label for="active" class="font-medium text-gray-700">Usuário ativo</label>
              </div>
            </div>

            <!-- Coluna Direita - Dados da Empresa (apenas SuperAdmin) -->
            <div class="space-y-4" *ngIf="isSuperAdmin()">
              <h3 class="text-lg font-medium text-gray-700 mb-4">Dados da Empresa</h3>
              
              <!-- Razão Social -->
              <div class="flex flex-col gap-2">
                <label for="razao_social" class="font-medium text-gray-700">Razão Social *</label>
                <input
                  id="razao_social"
                  type="text"
                  pInputText
                  formControlName="razao_social"
                  placeholder="Digite a razão social"
                  class="w-full"
                />
                <small class="text-red-500" *ngIf="userForm.get('razao_social')?.invalid && userForm.get('razao_social')?.touched">
                  Razão social é obrigatória
                </small>
              </div>

              <!-- Nome Fantasia -->
              <div class="flex flex-col gap-2">
                <label for="nome_fantasia" class="font-medium text-gray-700">Nome Fantasia</label>
                <input
                  id="nome_fantasia"
                  type="text"
                  pInputText
                  formControlName="nome_fantasia"
                  placeholder="Digite o nome fantasia"
                  class="w-full"
                />
              </div>

              <!-- CNPJ -->
              <div class="flex flex-col gap-2">
                <label for="cnpj" class="font-medium text-gray-700">CNPJ *</label>
                <p-inputMask
                  id="cnpj"
                  formControlName="cnpj"
                  mask="99.999.999/9999-99"
                  placeholder="00.000.000/0000-00"
                  styleClass="w-full"
                />
                <small class="text-red-500" *ngIf="userForm.get('cnpj')?.invalid && userForm.get('cnpj')?.touched">
                  CNPJ é obrigatório
                </small>
              </div>

              <!-- Email da Empresa -->
              <div class="flex flex-col gap-2">
                <label for="company_email" class="font-medium text-gray-700">E-mail da Empresa *</label>
                <input
                  id="company_email"
                  type="email"
                  pInputText
                  formControlName="company_email"
                  placeholder="contato@empresa.com"
                  class="w-full"
                />
                <small class="text-red-500" *ngIf="userForm.get('company_email')?.invalid && userForm.get('company_email')?.touched">
                  E-mail válido é obrigatório
                </small>
              </div>

              <!-- Telefone da Empresa -->
              <div class="flex flex-col gap-2">
                <label for="company_phone" class="font-medium text-gray-700">Telefone da Empresa</label>
                <input
                  id="company_phone"
                  type="tel"
                  pInputText
                  formControlName="company_phone"
                  placeholder="(11) 99999-9999"
                  class="w-full"
                />
              </div>

              <div class="bg-blue-50 p-3 rounded-lg mt-4">
                <p class="text-sm text-blue-700 m-0">
                  <i class="pi pi-info-circle mr-2"></i>
                  O usuário será criado como <strong>Administrador</strong> da empresa cadastrada.
                </p>
              </div>
            </div>

            <!-- Coluna Direita - Info para Admin -->
            <div class="space-y-4" *ngIf="!isSuperAdmin()">
              <h3 class="text-lg font-medium text-gray-700 mb-4">Informações</h3>
              
              <div class="bg-gray-50 p-4 rounded-lg">
                <p class="text-sm text-gray-600 m-0 mb-2">
                  <i class="pi pi-info-circle mr-2"></i>
                  O usuário será criado com a função <strong>Usuário</strong> na sua empresa.
                </p>
                <p class="text-sm text-gray-500 m-0">
                  Empresa: <strong>{{ getCurrentCompanyName() }}</strong>
                </p>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex justify-end mt-6 pt-4 border-t border-gray-200">
            <p-button
              type="submit"
              label="Criar Usuário"
              [loading]="isLoading"
              [disabled]="!userForm.valid || passwordsDontMatch()"
              class="w-full md:w-auto">
            </p-button>
          </div>
        </form>
      </p-card>
    </div>
  `,
  styles: [`
    .user-create-container {
      padding: 1rem;
      background-color: white;
      border-radius: 0.5rem;
      min-height: calc(100vh - 70px - 2rem);
    }

    :host ::ng-deep .p-card {
      border: none !important;
      box-shadow: none !important;
    }

    :host ::ng-deep .p-password input {
      width: 100%;
    }

    :host ::ng-deep .p-dropdown {
      width: 100%;
    }

    :host ::ng-deep .p-inputmask {
      width: 100%;
    }
  `]
})
export class UserCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private router = inject(Router);
  private messageService = inject(MessageService);

  userForm!: FormGroup;
  isLoading = false;
  loadingCompanies = false;
  companies: Company[] = [];

  // Breadcrumb
  breadcrumbItems: MenuItem[] = [
    { label: 'Usuários', icon: 'pi pi-users', routerLink: '/user-management' },
    { label: 'Cadastrar' }
  ];
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/home' };

  ngOnInit() {
    this.initializeForm();
  }

  initializeForm() {
    const currentUser = this.authService.getCurrentUser();
    
    // Campos base do usuário
    const formConfig: any = {
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      active: [true]
    };

    // Se for superadmin, adicionar campos da empresa
    if (this.isSuperAdmin()) {
      formConfig.razao_social = ['', [Validators.required]];
      formConfig.nome_fantasia = [''];
      formConfig.cnpj = ['', [Validators.required]];
      formConfig.company_email = ['', [Validators.required, Validators.email]];
      formConfig.company_phone = [''];
    }

    this.userForm = this.fb.group(formConfig);
  }

  isSuperAdmin(): boolean {
    return this.authService.getCurrentUser()?.role === UserRole.SUPER_ADMIN;
  }

  getPageTitle(): string {
    return this.isSuperAdmin() ? 'Cadastrar Admin e Empresa' : 'Cadastrar Usuário';
  }

  getCurrentCompanyName(): string {
    // TODO: Buscar nome da empresa do usuário logado
    return 'Sua Empresa';
  }

  getCurrentUserRole(): string {
    return this.authService.getCurrentUser()?.role || 'USER';
  }

  passwordsDontMatch(): boolean {
    const password = this.userForm.get('password')?.value;
    const confirmPassword = this.userForm.get('confirmPassword')?.value;
    return password !== confirmPassword && !!confirmPassword;
  }

  onSubmit() {
    if (this.userForm.invalid || this.passwordsDontMatch()) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;

    const formValue = this.userForm.value;
    
    // Preparar dados para envio
    const createUserData: CreateUserRequest = {
      username: formValue.username,
      email: formValue.email,
      password: formValue.password,
      phone: formValue.phone || undefined,
      active: formValue.active
    };

    // Se for SuperAdmin, adicionar dados da empresa
    if (this.isSuperAdmin()) {
      createUserData.razao_social = formValue.razao_social;
      createUserData.nome_fantasia = formValue.nome_fantasia || formValue.razao_social;
      createUserData.cnpj = formValue.cnpj;
      // Os campos company_email e company_phone serão usados para criar a empresa
    }

    this.userService.createUser(createUserData as any).subscribe({
      next: (response) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sucesso',
          detail: this.isSuperAdmin() 
            ? 'Admin e empresa criados com sucesso!' 
            : 'Usuário criado com sucesso!'
        });

        setTimeout(() => {
          this.router.navigate(['/user-management']);
        }, 2000);
      },
      error: (error: any) => {
        console.error('Error creating user:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: error?.error?.detail || 'Erro ao criar usuário. Tente novamente.'
        });
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/user-management']);
  }

  private markFormGroupTouched() {
    Object.keys(this.userForm.controls).forEach(key => {
      const control = this.userForm.get(key);
      control?.markAsTouched();
    });
  }
}
