import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, MenuItem } from 'primeng/api';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AuthService } from 'app/services';
import { UserService } from 'app/services/user.service';
import { UserApi, UserRole } from 'app/models/user.model';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    ToastModule,
    TooltipModule,
    CardModule,
    TagModule,
    BreadcrumbModule
  ],
  providers: [MessageService],
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.css'
})
export class UserManagementComponent implements OnInit {
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private messageService = inject(MessageService);
  private router = inject(Router);

  users: UserApi[] = [];
  loading = false;

  // Breadcrumb
  breadcrumbItems: MenuItem[] = [
    { label: 'Usuários', icon: 'pi pi-users' },
    { label: 'Gerenciamento' }
  ];
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/home' };

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.userService.getUsers().subscribe({
      next: (users: UserApi[]) => {
        this.users = users;
        this.loading = false;
      },
      error: (error: unknown) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Erro ao carregar usuários'
        });
        this.loading = false;
      }
    });
  }

  editUserProfile(user: any) {
    this.router.navigate(['/perfil', user.id_user]);
  }

  getRoleSeverity(role: UserRole): "success" | "secondary" | "info" | "warning" | "danger" | "contrast" {
    switch (role) {
      case UserRole.SUPER_ADMIN:
        return 'danger';
      case UserRole.ADMIN:
        return 'warning';
      case UserRole.USER:
        return 'info';
      default:
        return 'secondary';
    }
  }

  getRoleLabel(role: UserRole): string {
    switch (role) {
      case UserRole.SUPER_ADMIN:
        return 'Super Admin';
      case UserRole.ADMIN:
        return 'Admin';
      case UserRole.USER:
        return 'Usuário';
      default:
        return role;
    }
  }
}
