import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TabViewModule } from 'primeng/tabview';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { AvatarModule } from 'primeng/avatar';
import { FileUploadModule } from 'primeng/fileupload';
import { DividerModule } from 'primeng/divider';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { AuthService } from 'app/services';
import { UserService } from 'app/services/user.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TabViewModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    ToastModule,
    AvatarModule,
    FileUploadModule,
    DividerModule,
    ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="profile-container">
      <p-toast></p-toast>
      <p-confirmDialog></p-confirmDialog>

      <!-- Header com foto e nome -->
      <div class="profile-header">
        <div class="flex items-center gap-6">
          <div class="avatar-container">
            <p-avatar 
              [icon]="'pi pi-user'" 
              size="xlarge" 
              shape="circle"
              styleClass="profile-avatar">
            </p-avatar>
            <button 
              pButton 
              type="button" 
              icon="pi pi-camera" 
              class="p-button-rounded p-button-sm avatar-edit-btn"
              (click)="onUploadPhoto()">
            </button>
          </div>
          <div>
            <h1 class="text-2xl font-bold text-gray-800 m-0">{{ currentUser?.username }}</h1>
            <p class="text-gray-500 m-0">{{ currentUser?.email }}</p>
            <span class="role-badge mt-2">{{ getRoleLabel(currentUser?.role) }}</span>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <p-tabView styleClass="profile-tabs">
        <!-- Tab Informações Pessoais -->
        <p-tabPanel header="Informações Pessoais" leftIcon="pi pi-user">
          <form [formGroup]="profileForm" (ngSubmit)="saveProfile()">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div class="flex flex-col gap-2">
                <label for="username" class="font-semibold text-gray-700">Nome de Usuário</label>
                <input 
                  pInputText 
                  id="username"
                  formControlName="username"
                  placeholder="Digite seu nome de usuário"
                  class="w-full"
                />
                <small class="text-red-500" *ngIf="profileForm.get('username')?.invalid && profileForm.get('username')?.touched">
                  Nome de usuário é obrigatório
                </small>
              </div>

              <div class="flex flex-col gap-2">
                <label for="email" class="font-semibold text-gray-700">Email</label>
                <input 
                  pInputText 
                  id="email"
                  type="email"
                  formControlName="email"
                  placeholder="Digite seu email"
                  class="w-full"
                />
                <small class="text-red-500" *ngIf="profileForm.get('email')?.invalid && profileForm.get('email')?.touched">
                  Email válido é obrigatório
                </small>
              </div>

              <div class="flex flex-col gap-2">
                <label for="phone" class="font-semibold text-gray-700">Telefone</label>
                <input 
                  pInputText 
                  id="phone"
                  formControlName="phone"
                  placeholder="Digite seu telefone"
                  class="w-full"
                />
              </div>

            </div>

            <p-divider></p-divider>

            <h3 class="text-lg font-semibold text-gray-700 mb-4">Alterar Senha</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div class="flex flex-col gap-2">
                <label for="currentPassword" class="font-semibold text-gray-700">Senha Atual</label>
                <input 
                  pInputText 
                  id="currentPassword"
                  type="password"
                  formControlName="currentPassword"
                  placeholder="Digite sua senha atual"
                  class="w-full"
                />
              </div>

              <div class="flex flex-col gap-2">
                <label for="newPassword" class="font-semibold text-gray-700">Nova Senha</label>
                <input 
                  pInputText 
                  id="newPassword"
                  type="password"
                  formControlName="newPassword"
                  placeholder="Digite a nova senha"
                  class="w-full"
                />
                <small class="text-red-500" *ngIf="profileForm.get('newPassword')?.invalid && profileForm.get('newPassword')?.touched">
                  Mínimo de 6 caracteres
                </small>
              </div>

              <div class="flex flex-col gap-2">
                <label for="confirmPassword" class="font-semibold text-gray-700">Confirmar Nova Senha</label>
                <input 
                  pInputText 
                  id="confirmPassword"
                  type="password"
                  formControlName="confirmPassword"
                  placeholder="Confirme a nova senha"
                  class="w-full"
                />
                <small class="text-red-500" *ngIf="!passwordsMatch() && profileForm.get('confirmPassword')?.touched">
                  As senhas não coincidem
                </small>
              </div>
            </div>

            <div class="flex justify-end gap-3 mt-6">
              <p-button 
                label="Cancelar" 
                icon="pi pi-times" 
                styleClass="p-button-outlined"
                (onClick)="resetForm()">
              </p-button>
              <p-button 
                label="Salvar Alterações" 
                icon="pi pi-check" 
                type="submit"
                [loading]="loading"
                [disabled]="profileForm.invalid || (hasPasswordChange() && !passwordsMatch())">
              </p-button>
            </div>
          </form>

          <p-divider></p-divider>

          <!-- Zona de Perigo -->
          <div class="danger-zone">
            <h3 class="text-lg font-semibold text-red-600 mb-2">Zona de Perigo</h3>
            <p class="text-gray-600 mb-4">Ações irreversíveis relacionadas à sua conta.</p>
            <p-button 
              label="Excluir Minha Conta" 
              icon="pi pi-trash" 
              severity="danger"
              styleClass="p-button-outlined"
              (onClick)="confirmDeleteAccount()">
            </p-button>
          </div>
        </p-tabPanel>

        <!-- Tab Informações da Empresa -->
        <p-tabPanel header="Informações da Empresa" leftIcon="pi pi-building">
          <div class="company-info" *ngIf="companyInfo">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div class="info-card">
                <div class="info-label">Nome da Empresa</div>
                <div class="info-value">{{ companyInfo.name || 'Não informado' }}</div>
              </div>

              <div class="info-card">
                <div class="info-label">CNPJ</div>
                <div class="info-value">{{ companyInfo.cnpj || 'Não informado' }}</div>
              </div>

              <div class="info-card">
                <div class="info-label">Email da Empresa</div>
                <div class="info-value">{{ companyInfo.email || 'Não informado' }}</div>
              </div>

              <div class="info-card">
                <div class="info-label">Telefone</div>
                <div class="info-value">{{ companyInfo.phone || 'Não informado' }}</div>
              </div>

              <div class="info-card md:col-span-2">
                <div class="info-label">Endereço</div>
                <div class="info-value">{{ companyInfo.address || 'Não informado' }}</div>
              </div>

            </div>
          </div>

          <div class="no-company" *ngIf="!companyInfo">
            <i class="pi pi-building text-5xl text-gray-300 mb-4"></i>
            <p class="text-gray-500">Você não está vinculado a nenhuma empresa.</p>
          </div>
        </p-tabPanel>
      </p-tabView>
    </div>
  `,
  styles: [`
    .profile-container {
      padding: 1.5rem;
      background-color: white;
      border-radius: 0.5rem;
      min-height: calc(100vh - 70px - 4rem);
    }

    .profile-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 2rem;
      border-radius: 0.75rem;
      margin-bottom: 1.5rem;
      color: white;
    }

    .profile-header h1,
    .profile-header p {
      color: white;
    }

    .avatar-container {
      position: relative;
    }

    :host ::ng-deep .profile-avatar {
      width: 100px !important;
      height: 100px !important;
      font-size: 3rem !important;
      background-color: rgba(255, 255, 255, 0.2) !important;
      color: white !important;
    }

    .avatar-edit-btn {
      position: absolute;
      bottom: 0;
      right: 0;
      background-color: white !important;
      color: #667eea !important;
    }

    .role-badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      background-color: rgba(255, 255, 255, 0.2);
      border-radius: 1rem;
      font-size: 0.875rem;
      color: white;
    }

    :host ::ng-deep .profile-tabs .p-tabview-panels {
      padding: 1.5rem 0;
    }

    :host ::ng-deep .profile-tabs .p-tabview-nav {
      border-bottom: 2px solid #e5e7eb;
    }

    :host ::ng-deep .profile-tabs .p-tabview-nav-link {
      border: none !important;
      border-bottom: 2px solid transparent !important;
      margin-bottom: -2px;
    }

    :host ::ng-deep .profile-tabs .p-tabview-nav-link.p-highlight {
      border-bottom-color: #667eea !important;
      color: #667eea !important;
    }

    .danger-zone {
      background-color: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 0.5rem;
      padding: 1.5rem;
      margin-top: 1.5rem;
    }

    .info-card {
      background-color: #f9fafb;
      padding: 1rem;
      border-radius: 0.5rem;
      border: 1px solid #e5e7eb;
    }

    .info-label {
      font-size: 0.75rem;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.25rem;
    }

    .info-value {
      font-size: 1rem;
      color: #1f2937;
      font-weight: 500;
    }

    .no-company {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem;
      text-align: center;
    }
  `]
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private router = inject(Router);

  currentUser: any;
  companyInfo: any = null;
  loading = false;

  profileForm = this.fb.group({
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    currentPassword: [''],
    newPassword: ['', Validators.minLength(6)],
    confirmPassword: ['']
  });

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadUserProfile();
    this.loadCompanyInfo();
  }

  loadUserProfile() {
    if (this.currentUser) {
      this.profileForm.patchValue({
        username: this.currentUser.username,
        email: this.currentUser.email,
        phone: this.currentUser.phone || ''
      });
    }
  }

  loadCompanyInfo() {
    const companyId = this.authService.getUserCompanyId();
    if (companyId) {
      // TODO: Implementar chamada ao serviço de empresa
      // Por enquanto, dados mockados
      this.companyInfo = {
        name: 'Empresa Demo',
        cnpj: '00.000.000/0001-00',
        email: 'contato@empresa.com',
        phone: '(11) 9999-9999',
        address: 'Rua Exemplo, 123 - São Paulo, SP'
      };
    }
  }

  passwordsMatch(): boolean {
    const newPassword = this.profileForm.get('newPassword')?.value;
    const confirmPassword = this.profileForm.get('confirmPassword')?.value;
    return newPassword === confirmPassword;
  }

  hasPasswordChange(): boolean {
    const newPassword = this.profileForm.get('newPassword')?.value;
    return !!newPassword && newPassword.length > 0;
  }

  saveProfile() {
    if (this.profileForm.valid && (!this.hasPasswordChange() || this.passwordsMatch())) {
      this.loading = true;

      const updateData: any = {
        username: this.profileForm.value.username,
        email: this.profileForm.value.email,
        phone: this.profileForm.value.phone
      };

      // Se está alterando senha, incluir no update
      if (this.hasPasswordChange()) {
        updateData.password = this.profileForm.value.newPassword;
        updateData.currentPassword = this.profileForm.value.currentPassword;
      }

      this.userService.updateUser(this.currentUser.id, updateData).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Perfil atualizado com sucesso'
          });
          this.loading = false;
          // Limpar campos de senha
          this.profileForm.patchValue({
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
          });
        },
        error: (error: any) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: error?.error?.detail || 'Erro ao atualizar perfil'
          });
          this.loading = false;
        }
      });
    }
  }

  resetForm() {
    this.loadUserProfile();
    this.profileForm.patchValue({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  }

  onUploadPhoto() {
    // TODO: Implementar upload de foto
    this.messageService.add({
      severity: 'info',
      summary: 'Em breve',
      detail: 'Funcionalidade de upload de foto será implementada em breve'
    });
  }

  confirmDeleteAccount() {
    this.confirmationService.confirm({
      message: 'Tem certeza que deseja excluir sua conta? Esta ação é irreversível e todos os seus dados serão perdidos.',
      header: 'Excluir Conta',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.deleteAccount();
      }
    });
  }

  deleteAccount() {
    this.userService.deleteUser(this.currentUser.id).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Conta Excluída',
          detail: 'Sua conta foi excluída com sucesso'
        });
        setTimeout(() => {
          this.authService.logout();
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error: any) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Erro ao excluir conta'
        });
      }
    });
  }

  getRoleLabel(role: string): string {
    switch (role) {
      case 'superadmin':
        return 'Super Admin';
      case 'admin':
        return 'Admin';
      case 'user':
        return 'Usuário';
      default:
        return role || 'Usuário';
    }
  }
}
