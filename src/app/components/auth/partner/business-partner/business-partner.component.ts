import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputMaskModule } from 'primeng/inputmask';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { MessageService, MenuItem } from 'primeng/api';
import { AuthService } from 'app/services';
import { BusinessPartnerService } from 'app/services/business-partner.service';
import { BusinessPartnerFull, BusinessPartnerCreateRequest } from 'app/models/business-partner.model';

@Component({
  selector: 'app-business-partner',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    InputMaskModule,
    InputNumberModule,
    TextareaModule,
    ToastModule,
    BreadcrumbModule
  ],
  providers: [MessageService],
  template: `
    <div class="bp-container space-y-3">
      <p-toast></p-toast>

      <p-breadcrumb [model]="breadcrumbItems" [home]="breadcrumbHome" styleClass="mb-3 border-none bg-transparent"></p-breadcrumb>

      <p-card styleClass="p-3 border-0 shadow-none">
        <ng-template pTemplate="header">
          <div class="flex items-center justify-between p-4">
            <div class="flex items-center gap-3">
              <i [class]="pageIcon + ' text-xl'"></i>
              <h2 class="text-xl font-semibold m-0">{{ pageTitle }}</h2>
            </div>
            <p-button
              icon="pi pi-arrow-left"
              label="Voltar"
              styleClass="p-button-text p-button-secondary"
              (onClick)="goBack()">
            </p-button>
          </div>
        </ng-template>

        <form [formGroup]="bpForm" (ngSubmit)="onSubmit()">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

            <!-- Coluna Esquerda - Dados do Parceiro -->
            <div class="space-y-4">
              <h3 class="text-lg font-medium text-gray-700 mb-4">Dados do Parceiro</h3>

              <div class="flex flex-col gap-2">
                <label for="razao_social" class="font-medium text-gray-700">Razão Social *</label>
                <input id="razao_social" type="text" pInputText formControlName="razao_social"
                  placeholder="Digite a razão social" class="w-full" />
                <small class="text-red-500" *ngIf="bpForm.get('razao_social')?.invalid && bpForm.get('razao_social')?.touched">
                  Razão social é obrigatória
                </small>
              </div>

              <div class="flex flex-col gap-2">
                <label for="nome_fantasia" class="font-medium text-gray-700">Nome Fantasia *</label>
                <input id="nome_fantasia" type="text" pInputText formControlName="nome_fantasia"
                  placeholder="Digite o nome fantasia" class="w-full" />
                <small class="text-red-500" *ngIf="bpForm.get('nome_fantasia')?.invalid && bpForm.get('nome_fantasia')?.touched">
                  Nome fantasia é obrigatório
                </small>
              </div>

              <div class="flex flex-col gap-2">
                <label for="cnpj" class="font-medium text-gray-700">CNPJ *</label>
                <p-inputMask id="cnpj" formControlName="cnpj" mask="99.999.999/9999-99"
                  placeholder="00.000.000/0000-00" styleClass="w-full" />
                <small class="text-red-500" *ngIf="bpForm.get('cnpj')?.invalid && bpForm.get('cnpj')?.touched">
                  CNPJ é obrigatório
                </small>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-2">
                  <label for="inscricao_estadual" class="font-medium text-gray-700">Inscrição Estadual</label>
                  <input id="inscricao_estadual" type="text" pInputText formControlName="inscricao_estadual"
                    placeholder="Inscrição estadual" class="w-full" />
                </div>
                <div class="flex flex-col gap-2">
                  <label for="inscricao_municipal" class="font-medium text-gray-700">Inscrição Municipal</label>
                  <input id="inscricao_municipal" type="text" pInputText formControlName="inscricao_municipal"
                    placeholder="Inscrição municipal" class="w-full" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-2">
                  <label for="cnae" class="font-medium text-gray-700">CNAE</label>
                  <input id="cnae" type="text" pInputText formControlName="cnae"
                    placeholder="Código CNAE" class="w-full" />
                </div>
                <div class="flex flex-col gap-2">
                  <label for="suframa" class="font-medium text-gray-700">SUFRAMA</label>
                  <input id="suframa" type="text" pInputText formControlName="suframa"
                    placeholder="Código SUFRAMA" class="w-full" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-2">
                  <label for="regime_especial" class="font-medium text-gray-700">Regime Especial</label>
                  <p-inputNumber id="regime_especial" formControlName="regime_especial"
                    placeholder="0" styleClass="w-full" [useGrouping]="false" />
                </div>
                <div class="flex flex-col gap-2">
                  <label for="sugestao_limite_credito" class="font-medium text-gray-700">Limite de Crédito</label>
                  <p-inputNumber id="sugestao_limite_credito" formControlName="sugestao_limite_credito"
                    mode="currency" currency="BRL" locale="pt-BR" styleClass="w-full" />
                </div>
              </div>
            </div>

            <!-- Coluna Direita - Contato e Endereço -->
            <div class="space-y-4">
              <h3 class="text-lg font-medium text-gray-700 mb-4">Contato</h3>

              <div class="flex flex-col gap-2">
                <label for="email" class="font-medium text-gray-700">E-mail *</label>
                <input id="email" type="email" pInputText formControlName="email"
                  placeholder="parceiro@empresa.com" class="w-full" />
                <small class="text-red-500" *ngIf="bpForm.get('email')?.invalid && bpForm.get('email')?.touched">
                  E-mail válido é obrigatório
                </small>
              </div>

              <div class="flex flex-col gap-2">
                <label for="phone" class="font-medium text-gray-700">Telefone *</label>
                <p-inputMask id="phone" formControlName="phone" mask="(99) 99999-9999"
                  placeholder="(00) 00000-0000" styleClass="w-full" />
                <small class="text-red-500" *ngIf="bpForm.get('phone')?.invalid && bpForm.get('phone')?.touched">
                  Telefone é obrigatório
                </small>
              </div>

              <div class="flex flex-col gap-2">
                <label for="observation" class="font-medium text-gray-700">Observação</label>
                <textarea pTextarea id="observation" formControlName="observation"
                  placeholder="Observações sobre o parceiro" rows="3" class="w-full"></textarea>
              </div>

              <h3 class="text-lg font-medium text-gray-700 mb-4 mt-6">Endereço</h3>

              <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-2">
                  <label for="cep" class="font-medium text-gray-700">CEP</label>
                  <p-inputMask id="cep" formControlName="cep" mask="99999-999"
                    placeholder="00000-000" styleClass="w-full" />
                </div>
                <div class="flex flex-col gap-2">
                  <label for="estate" class="font-medium text-gray-700">Estado</label>
                  <input id="estate" type="text" pInputText formControlName="estate"
                    placeholder="UF" class="w-full" maxlength="2" />
                </div>
              </div>

              <div class="flex flex-col gap-2">
                <label for="city" class="font-medium text-gray-700">Cidade</label>
                <input id="city" type="text" pInputText formControlName="city"
                  placeholder="Cidade" class="w-full" />
              </div>

              <div class="flex flex-col gap-2">
                <label for="adress" class="font-medium text-gray-700">Endereço</label>
                <input id="adress" type="text" pInputText formControlName="adress"
                  placeholder="Rua, Avenida..." class="w-full" />
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-2">
                  <label for="number" class="font-medium text-gray-700">Número</label>
                  <p-inputNumber id="number" formControlName="number"
                    placeholder="Nº" styleClass="w-full" [useGrouping]="false" />
                </div>
                <div class="flex flex-col gap-2">
                  <label for="neighborhood" class="font-medium text-gray-700">Bairro</label>
                  <input id="neighborhood" type="text" pInputText formControlName="neighborhood"
                    placeholder="Bairro" class="w-full" />
                </div>
              </div>

              <div class="flex flex-col gap-2">
                <label for="complement" class="font-medium text-gray-700">Complemento</label>
                <input id="complement" type="text" pInputText formControlName="complement"
                  placeholder="Apto, Sala..." class="w-full" />
              </div>
            </div>
          </div>

          <!-- Actions -->
          @if (!isReadOnly) {
            <div class="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
              <p-button label="Cancelar" icon="pi pi-times" styleClass="p-button-outlined"
                (onClick)="goBack()"></p-button>
              <p-button type="submit" [label]="submitButtonLabel" icon="pi pi-check"
                [loading]="isLoading" [disabled]="!bpForm.valid"></p-button>
            </div>
          }
        </form>
      </p-card>
    </div>
  `,
  styles: [`
    .bp-container {
      padding: 1rem;
      background-color: white;
      border-radius: 0.5rem;
      min-height: calc(100vh - 70px - 2rem);
    }
    :host ::ng-deep .p-card { border: none !important; box-shadow: none !important; }
    :host ::ng-deep .p-inputmask { width: 100%; }
  `]
})
export class BusinessPartnerComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);
  private bpService = inject(BusinessPartnerService);
  private messageService = inject(MessageService);

  bpForm!: FormGroup;
  isLoading = false;
  mode: 'create' | 'view' | 'edit' = 'create';
  partnerId: number | null = null;

  breadcrumbItems: MenuItem[] = [];
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/home' };

  get pageTitle(): string {
    switch (this.mode) {
      case 'view': return 'Visualizar Parceiro de Negócio';
      case 'edit': return 'Editar Parceiro de Negócio';
      default: return 'Novo Parceiro de Negócio';
    }
  }

  get pageIcon(): string {
    switch (this.mode) {
      case 'view': return 'pi pi-eye';
      case 'edit': return 'pi pi-pencil';
      default: return 'pi pi-user-plus';
    }
  }

  get submitButtonLabel(): string {
    return this.mode === 'edit' ? 'Salvar Alterações' : 'Cadastrar Parceiro';
  }

  get isReadOnly(): boolean {
    return this.mode === 'view';
  }

  ngOnInit() {
    this.initForm();

    this.route.params.subscribe(params => {
      if (params['id']) {
        this.partnerId = +params['id'];
        this.route.url.subscribe(url => {
          const isEdit = url.some(segment => segment.path === 'edit');
          this.mode = isEdit ? 'edit' : 'view';
          this.updateBreadcrumb();
          this.loadPartner(this.partnerId!);
        });
      } else {
        this.mode = 'create';
        this.updateBreadcrumb();
      }
    });
  }

  private initForm() {
    this.bpForm = this.fb.group({
      razao_social: ['', [Validators.required]],
      nome_fantasia: ['', [Validators.required]],
      cnpj: ['', [Validators.required]],
      inscricao_estadual: [''],
      inscricao_municipal: [''],
      cnae: [''],
      suframa: [''],
      regime_especial: [null],
      sugestao_limite_credito: [null],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
      observation: [''],
      // Address fields
      cep: [''],
      city: [''],
      estate: [''],
      adress: [''],
      number: [null],
      neighborhood: [''],
      complement: ['']
    });
  }

  updateBreadcrumb() {
    this.breadcrumbItems = [
      { label: 'Parceiros', icon: 'pi pi-users' },
      { label: 'Lista de Parceiros', routerLink: '/partner-list' }
    ];

    if (this.partnerId) {
      this.breadcrumbItems.push({
        label: `Parceiro #${this.partnerId}`,
        routerLink: this.mode === 'edit' ? ['/business-partner', this.partnerId] : undefined
      });
      if (this.mode === 'edit') {
        this.breadcrumbItems.push({ label: 'Editar' });
      }
    } else {
      this.breadcrumbItems.push({ label: 'Novo Parceiro' });
    }
  }

  loadPartner(id: number) {
    this.isLoading = true;
    this.bpService.getById(id).subscribe({
      next: (bp) => {
        this.populateForm(bp);
        this.isLoading = false;
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: error?.error?.detail || 'Erro ao carregar parceiro'
        });
        this.isLoading = false;
      }
    });
  }

  private populateForm(bp: BusinessPartnerFull) {
    this.bpForm.patchValue({
      razao_social: bp.razao_social,
      nome_fantasia: bp.nome_fantasia,
      cnpj: bp.cnpj,
      inscricao_estadual: bp.inscricao_estadual || '',
      inscricao_municipal: bp.inscricao_municipal || '',
      cnae: bp.cnae || '',
      suframa: bp.suframa || '',
      regime_especial: bp.regime_especial,
      sugestao_limite_credito: bp.sugestao_limite_credito,
      email: bp.email,
      phone: bp.phone,
      observation: bp.observation || ''
    });

    if (this.isReadOnly) {
      this.bpForm.disable();
    }
  }

  onSubmit() {
    if (this.bpForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;
    const formValue = this.bpForm.value;
    const companyId = this.authService.getUserCompanyId();

    const requestBody: BusinessPartnerCreateRequest = {
      razao_social: formValue.razao_social,
      nome_fantasia: formValue.nome_fantasia,
      cnpj: formValue.cnpj?.replace(/[^\d]/g, ''),
      inscricao_estadual: formValue.inscricao_estadual || '',
      inscricao_municipal: formValue.inscricao_municipal || '',
      cnae: formValue.cnae || undefined,
      suframa: formValue.suframa || undefined,
      regime_especial: formValue.regime_especial ?? undefined,
      sugestao_limite_credito: formValue.sugestao_limite_credito ?? 0,
      email: formValue.email,
      phone: formValue.phone?.replace(/[^\d]/g, ''),
      observation: formValue.observation || undefined,
      id_address: (formValue.cep || formValue.city || formValue.adress) ? {
        cep: formValue.cep?.replace(/[^\d]/g, '') || '',
        city: formValue.city || '',
        estate: formValue.estate || '',
        adress: formValue.adress || '',
        number: formValue.number || 0,
        neighborhood: formValue.neighborhood || '',
        complement: formValue.complement || null
      } : null,
      id_company: companyId!
    };

    if (this.mode === 'edit' && this.partnerId) {
      this.bpService.update(this.partnerId, requestBody).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Parceiro atualizado com sucesso!'
          });
          this.isLoading = false;
          setTimeout(() => this.router.navigate(['/business-partner', this.partnerId]), 1500);
        },
        error: (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: error?.error?.detail || 'Erro ao atualizar parceiro'
          });
          this.isLoading = false;
        }
      });
    } else {
      this.bpService.create(requestBody).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Parceiro cadastrado com sucesso!'
          });
          this.isLoading = false;
          setTimeout(() => this.router.navigate(['/partner-list']), 1500);
        },
        error: (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: error?.error?.detail || 'Erro ao cadastrar parceiro'
          });
          this.isLoading = false;
        }
      });
    }
  }

  goBack() {
    if (this.partnerId) {
      this.router.navigate(['/business-partner', this.partnerId]);
    } else {
      this.router.navigate(['/partner-list']);
    }
  }

  private markFormGroupTouched() {
    Object.keys(this.bpForm.controls).forEach(key => {
      this.bpForm.get(key)?.markAsTouched();
    });
  }
}
