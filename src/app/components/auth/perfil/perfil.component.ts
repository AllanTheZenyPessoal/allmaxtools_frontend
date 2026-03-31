import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TabViewModule } from 'primeng/tabview';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { AvatarModule } from 'primeng/avatar';
import { DividerModule } from 'primeng/divider';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { MessageService, ConfirmationService, MenuItem } from 'primeng/api';
import { AuthService } from 'app/services';
import { UserService } from 'app/services/user.service';
import { CompanyService } from 'app/services/company.service';

@Component({
  selector: 'app-perfil',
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
    DividerModule,
    ConfirmDialogModule,
    BreadcrumbModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.css'
})
export class PerfilComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private companyService = inject(CompanyService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  currentUser: any;
  companyInfo: any = null;
  loading = false;
  isEditingOtherUser = false;
  editingUserId: number | null = null;

  // Breadcrumb
  breadcrumbItems: MenuItem[] = [];
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/home' };

  profileForm = this.fb.group({
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    currentPassword: [''],
    newPassword: ['', Validators.minLength(6)],
    confirmPassword: ['']
  });

  ngOnInit() {
    // Verificar se está editando outro usuário
    const userId = this.route.snapshot.paramMap.get('userId');
    
    if (userId) {
      // Editando outro usuário
      this.isEditingOtherUser = true;
      this.editingUserId = +userId;
      this.breadcrumbItems = [
        { label: 'Usuários', icon: 'pi pi-users', routerLink: '/user-management' },
        { label: 'Editar Usuário' }
      ];
      this.loadOtherUserProfile(+userId);
    } else {
      // Editando próprio perfil
      this.breadcrumbItems = [
        { label: 'Meu Perfil', icon: 'pi pi-user' }
      ];
      this.currentUser = this.authService.getCurrentUser();
      this.loadUserProfile();
      this.loadCompanyInfo();
    }
  }

  loadOtherUserProfile(userId: number) {
    this.loading = true;
    this.userService.getUserById(userId).subscribe({
      next: (user: any) => {
        this.currentUser = {
          id: user.id_user,
          username: user.username,
          email: user.email,
          phone: user.phone,
          role: user.role,
          companyId: user.company_id
        };
        this.profileForm.patchValue({
          username: user.username,
          email: user.email,
          phone: user.phone || ''
        });
        this.loadCompanyInfoForUser(user.company_id);
        this.loading = false;
      },
      error: (error: any) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Erro ao carregar dados do usuário'
        });
        this.loading = false;
        this.router.navigate(['/user-management']);
      }
    });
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

  loadCompanyInfoForUser(companyId: number | null) {
    if (companyId) {
      this.companyService.getById(companyId).subscribe({
        next: (company) => {
          this.companyInfo = {
            name: company.nome_fantasia || company.razao_social,
            cnpj: company.cnpj,
            email: company.email,
            phone: company.phone
          };
        },
        error: () => { this.companyInfo = null; }
      });
    } else {
      this.companyInfo = null;
    }
  }

  loadCompanyInfo() {
    const companyId = this.authService.getUserCompanyId();
    if (companyId) {
      this.companyService.getById(companyId).subscribe({
        next: (company) => {
          this.companyInfo = {
            name: company.nome_fantasia || company.razao_social,
            cnpj: company.cnpj,
            email: company.email,
            phone: company.phone
          };
        },
        error: () => { this.companyInfo = null; }
      });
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

      if (this.hasPasswordChange()) {
        updateData.password = this.profileForm.value.newPassword;
        updateData.currentPassword = this.profileForm.value.currentPassword;
      }

      const userId = this.isEditingOtherUser ? this.editingUserId! : this.currentUser.id;
      
      this.userService.updateUser(userId, updateData).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Perfil atualizado com sucesso'
          });
          this.loading = false;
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

  goBack() {
    this.router.navigate(['/user-management']);
  }

  onUploadPhoto() {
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
    this.userService.deleteUser(this.currentUser.id as number).subscribe({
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
