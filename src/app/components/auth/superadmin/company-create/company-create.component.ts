import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService, MenuItem } from 'primeng/api';

// PrimeNG Imports
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { InputMaskModule } from 'primeng/inputmask';
import { CheckboxModule } from 'primeng/checkbox';
import { BreadcrumbModule } from 'primeng/breadcrumb';

// Services
import { AuthService } from 'app/services/auth.service';
import { CompanyService } from 'app/services/company.service';

@Component({
  selector: 'app-company-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    CardModule,
    ToastModule,
    InputMaskModule,
    CheckboxModule,
    BreadcrumbModule
  ],
  providers: [MessageService],
  template: `
    <div class="company-create-container space-y-3">
      <p-toast></p-toast>

      <!-- Breadcrumb -->
      <p-breadcrumb [model]="breadcrumbItems" [home]="breadcrumbHome" styleClass="mb-3 border-none bg-transparent"></p-breadcrumb>

      <p-card styleClass="p-3 border-0 shadow-none">
        <ng-template pTemplate="header">
          <div class="flex items-center justify-between p-4">
            <div class="flex items-center gap-3">
              <i class="pi pi-building text-xl"></i>
              <h2 class="text-xl font-semibold m-0">Cadastro de Empresa</h2>
            </div>
            <p-button 
              icon="pi pi-arrow-left" 
              label="Voltar"
              styleClass="p-button-text p-button-secondary"
              (onClick)="goBack()">
            </p-button>
          </div>
        </ng-template>

        <form [formGroup]="companyForm" (ngSubmit)="onSubmit()">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <!-- Coluna Esquerda - Dados da Empresa -->
            <div class="space-y-4">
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
                <small class="text-red-500" *ngIf="companyForm.get('razao_social')?.invalid && companyForm.get('razao_social')?.touched">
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
                <small class="text-red-500" *ngIf="companyForm.get('cnpj')?.invalid && companyForm.get('cnpj')?.touched">
                  CNPJ é obrigatório
                </small>
              </div>

              <!-- Inscrição Estadual -->
              <div class="flex flex-col gap-2">
                <label for="inscricao_estadual" class="font-medium text-gray-700">Inscrição Estadual</label>
                <input
                  id="inscricao_estadual"
                  type="text"
                  pInputText
                  formControlName="inscricao_estadual"
                  placeholder="Digite a inscrição estadual"
                  class="w-full"
                />
              </div>

              <!-- Active Status -->
              <div class="flex items-center gap-2 pt-2">
                <p-checkbox
                  formControlName="active"
                  [binary]="true"
                  inputId="active">
                </p-checkbox>
                <label for="active" class="font-medium text-gray-700">Empresa ativa</label>
              </div>
            </div>

            <!-- Coluna Direita - Contato e Endereço -->
            <div class="space-y-4">
              <h3 class="text-lg font-medium text-gray-700 mb-4">Contato e Endereço</h3>
              
              <!-- Email -->
              <div class="flex flex-col gap-2">
                <label for="email" class="font-medium text-gray-700">E-mail *</label>
                <input
                  id="email"
                  type="email"
                  pInputText
                  formControlName="email"
                  placeholder="contato@empresa.com"
                  class="w-full"
                />
                <small class="text-red-500" *ngIf="companyForm.get('email')?.invalid && companyForm.get('email')?.touched">
                  E-mail válido é obrigatório
                </small>
              </div>

              <!-- Telefone -->
              <div class="flex flex-col gap-2">
                <label for="phone" class="font-medium text-gray-700">Telefone</label>
                <p-inputMask
                  id="phone"
                  formControlName="phone"
                  mask="(99) 99999-9999"
                  placeholder="(00) 00000-0000"
                  styleClass="w-full"
                />
              </div>

              <!-- Endereço -->
              <div class="flex flex-col gap-2">
                <label for="address" class="font-medium text-gray-700">Endereço</label>
                <input
                  id="address"
                  type="text"
                  pInputText
                  formControlName="address"
                  placeholder="Rua, número, bairro"
                  class="w-full"
                />
              </div>

              <!-- Cidade -->
              <div class="flex flex-col gap-2">
                <label for="city" class="font-medium text-gray-700">Cidade</label>
                <input
                  id="city"
                  type="text"
                  pInputText
                  formControlName="city"
                  placeholder="Digite a cidade"
                  class="w-full"
                />
              </div>

              <!-- Estado -->
              <div class="flex flex-col gap-2">
                <label for="state" class="font-medium text-gray-700">Estado</label>
                <input
                  id="state"
                  type="text"
                  pInputText
                  formControlName="state"
                  placeholder="Digite o estado"
                  class="w-full"
                />
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
            <p-button
              label="Cancelar"
              icon="pi pi-times"
              styleClass="p-button-outlined"
              (onClick)="onCancel()">
            </p-button>
            <p-button
              type="submit"
              label="Criar Empresa"
              icon="pi pi-check"
              [loading]="isLoading"
              [disabled]="!companyForm.valid">
            </p-button>
          </div>
        </form>
      </p-card>
    </div>
  `,
  styles: [`
    .company-create-container {
      padding: 1rem;
      background-color: white;
      border-radius: 0.5rem;
      min-height: calc(100vh - 70px - 2rem);
    }

    :host ::ng-deep .p-card {
      border: none !important;
      box-shadow: none !important;
    }

    :host ::ng-deep .p-inputmask {
      width: 100%;
    }
  `]
})
export class CompanyCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private companyService = inject(CompanyService);
  private router = inject(Router);
  private messageService = inject(MessageService);

  companyForm!: FormGroup;
  isLoading = false;

  // Breadcrumb
  breadcrumbItems: MenuItem[] = [
    { label: 'Empresas', icon: 'pi pi-building' },
    { label: 'Cadastrar' }
  ];
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/home' };

  ngOnInit() {
    this.initializeForm();
  }

  initializeForm() {
    this.companyForm = this.fb.group({
      razao_social: ['', [Validators.required]],
      nome_fantasia: [''],
      cnpj: ['', [Validators.required]],
      inscricao_estadual: [''],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      address: [''],
      city: [''],
      state: [''],
      active: [true]
    });
  }

  onSubmit() {
    if (this.companyForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;

    const formValue = this.companyForm.value;

    const requestBody = {
      CompanyBase: {
        razao_social: formValue.razao_social,
        nome_fantasia: formValue.nome_fantasia,
        cnpj: formValue.cnpj?.replace(/[^\d]/g, ''),
        email: formValue.email,
        phone: formValue.phone?.replace(/[^\d]/g, ''),
        id_address: null,
        active: formValue.active ?? true
      },
      AddressBase: {
        cep: '',
        city: formValue.city || '',
        estate: formValue.state || '',
        adress: formValue.address || '',
        number: 0,
        neighborhood: '',
        complement: null
      }
    };

    this.companyService.create(requestBody).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sucesso',
          detail: 'Empresa criada com sucesso!'
        });
        this.isLoading = false;
        setTimeout(() => {
          this.router.navigate(['/home']);
        }, 2000);
      },
      error: (error: any) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: error?.error?.detail || 'Erro ao criar empresa'
        });
        this.isLoading = false;
      }
    });
  }

  onCancel() {
    this.router.navigate(['/home']);
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  private markFormGroupTouched() {
    Object.keys(this.companyForm.controls).forEach(key => {
      const control = this.companyForm.get(key);
      control?.markAsTouched();
    });
  }
}
