import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { SidebarModule } from 'primeng/sidebar';
import { MenuModule } from 'primeng/menu';
import { Menu } from 'primeng/menu';
import { AvatarModule } from 'primeng/avatar';
import { BadgeModule } from 'primeng/badge';
import { RippleModule } from 'primeng/ripple';
import { TooltipModule } from 'primeng/tooltip';
import { MenuItem } from 'primeng/api';
import { AuthService } from 'app/services';
import { UserRole } from 'app/models/user.model';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-nav',
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.css',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ButtonModule,
    SidebarModule,
    MenuModule,
    AvatarModule,
    BadgeModule,
    RippleModule,
    TooltipModule
  ]
})
export class NavComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  
  @ViewChild('profileMenu') profileMenu!: Menu;
  
  // Layout control
  sidebarVisible = true;
  sidebarCollapsed = false;
  
  // User info
  currentUser: any;
  userName = 'Developer';
  userRole = 'Partner';
  
  // Profile menu
  profileMenuVisible = false;
  profileMenuItems: MenuItem[] = [];
  
  // Navigation menu items
  menuItems: MenuItem[] = [];
  collapsedMenuItems: MenuItem[] = [];
  
  ngOnInit() {
    // Get current user
    this.currentUser = this.authService.getCurrentUser();
    if (this.currentUser) {
      this.userName = this.currentUser.username || 'User';
      this.userRole = this.getRoleLabel(this.currentUser.role);
    }
    
    // Setup menus
    this.setupNavigationMenu();
    this.setupCollapsedNavigationMenu();
    this.setupProfileMenu();
    
    // Listen to route changes
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.closeProfileMenu();
      });
  }
  
  setupNavigationMenu() {
    const role = this.currentUser?.role;
    
    // Debug logging
    console.log('🔍 Nav Debug - Current user:', this.currentUser);
    console.log('🔍 Nav Debug - User role:', role);
    console.log('🔍 Nav Debug - UserRole.ADMIN:', UserRole.ADMIN);
    console.log('🔍 Nav Debug - UserRole.SUPER_ADMIN:', UserRole.SUPER_ADMIN);
    
    // Common menu items
    this.menuItems = [
      {
        label: 'Home',
        icon: 'pi pi-home',
        items: [
          {
            label: 'Home',
            icon: 'pi pi-users',
            routerLink: ['/home']
          },
        ]
      }
    ];
    
    // // Partner menu items
    // if (role === UserRole.PARTNER || role === UserRole.SUPER_ADMIN) {
    //   this.menuItems.push(
    //     {
    //       label: 'Vendas',
    //       icon: 'pi pi-shopping-cart',
    //       items: [
    //         {
    //           label: 'Novo Pedido',
    //           icon: 'pi pi-plus',
    //           routerLink: ['/sales-order']
    //         },
    //         {
    //           label: 'Lista de Pedidos',
    //           icon: 'pi pi-list',
    //           routerLink: ['/sales-list']
    //         }
    //       ]
    //     },
    //     {
    //       label: 'Parceiros',
    //       icon: 'pi pi-users',
    //       items: [
    //         {
    //           label: 'Novo Parceiro',
    //           icon: 'pi pi-user-plus',
    //           routerLink: ['/business-partner']
    //         },
    //         {
    //           label: 'Lista de Parceiros',
    //           icon: 'pi pi-list',
    //           routerLink: ['/partner-list']
    //         }
    //       ]
    //     },
    //     {
    //       label: 'Dashboard Partner',
    //       icon: 'pi pi-chart-line',
    //       routerLink: ['/partner-dashboard']
    //     }
    //   );
    // }

    // Sales menu items (Admin, User and SuperAdmin)
    if (role === UserRole.ADMIN || role === UserRole.USER || role === UserRole.SUPER_ADMIN) {
      this.menuItems.push(
        {
          label: 'Vendas',
          icon: 'pi pi-shopping-cart',
          items: [
            {
              label: 'Novo Pedido',
              icon: 'pi pi-plus',
              routerLink: ['/sales-order']
            },
            {
              label: 'Lista de Pedidos',
              icon: 'pi pi-list',
              routerLink: ['/sales-list']
            }
          ]
        }
      );
    }

    // Parceiros menu items (Admin, User and SuperAdmin)
    if (role === UserRole.ADMIN || role === UserRole.USER || role === UserRole.SUPER_ADMIN) {
      this.menuItems.push(
        {
          label: 'Parceiros',
          icon: 'pi pi-users',
          items: [
            {
              label: 'Novo Parceiro',
              icon: 'pi pi-user-plus',
              routerLink: ['/business-partner']
            },
            {
              label: 'Lista de Parceiros',
              icon: 'pi pi-list',
              routerLink: ['/partner-list']
            }
          ]
        }
      );
    }
    
    // Admin menu items (company-specific user management)
    console.log('🔍 Nav Debug - Checking ADMIN role:', role === UserRole.ADMIN);
    if (role === UserRole.ADMIN) {
      console.log('✅ Nav Debug - Adding ADMIN menu items');
      this.menuItems.push(
        {
          label: 'Gerenciamento',
          icon: 'pi pi-cog',
          items: [
            {
              label: 'Gerenciar Usuários',
              icon: 'pi pi-users',
              routerLink: ['/user-management']
            },
            {
              label: 'Cadastrar Usuário',
              icon: 'pi pi-user-plus',
              routerLink: ['/user-create']
            }
          ]
        }
      );
    }

    // SuperAdmin menu items
    console.log('🔍 Nav Debug - Checking SUPER_ADMIN role:', role === UserRole.SUPER_ADMIN);
    if (role === UserRole.SUPER_ADMIN) {
      console.log('✅ Nav Debug - Adding SUPER_ADMIN menu items');
      this.menuItems.push(
        {
          label: 'Empresas',
          icon: 'pi pi-building',
          items: [
            {
              label: 'Nova Empresa',
              icon: 'pi pi-plus',
              routerLink: ['/company-create']
            },
            {
              label: 'Lista de Empresas',
              icon: 'pi pi-list',
              routerLink: ['/company-list']
            }
          ]
        },
        {
          label: 'Administração',
          icon: 'pi pi-cog',
          items: [
            {
              label: 'Gerenciar Usuários',
              icon: 'pi pi-users',
              routerLink: ['/user-management']
            },
            {
              label: 'Cadastrar Usuário',
              icon: 'pi pi-user-plus',
              routerLink: ['/user-create']
            }
          ]
        }
      );
    }
  }

  setupCollapsedNavigationMenu() {
    const role = this.currentUser?.role;
    
    // Common menu items - only icons, no submenus
    this.collapsedMenuItems = [
      {
        icon: 'pi pi-home',
        routerLink: ['/home'],
        title: 'Dashboard'
      }
    ];

    // Sales menu items (Admin, User and SuperAdmin)
    if (role === UserRole.ADMIN || role === UserRole.USER || role === UserRole.SUPER_ADMIN) {
      this.collapsedMenuItems.push(
        {
          icon: 'pi pi-plus',
          routerLink: ['/sales-order'],
          title: 'Novo Pedido'
        },
        {
          icon: 'pi pi-list',
          routerLink: ['/sales-list'],
          title: 'Lista de Pedidos'
        }
      );
    }

    // Parceiros collapsed menu items (Admin, User and SuperAdmin)
    if (role === UserRole.ADMIN || role === UserRole.USER || role === UserRole.SUPER_ADMIN) {
      this.collapsedMenuItems.push(
        {
          icon: 'pi pi-user-plus',
          routerLink: ['/business-partner'],
          title: 'Novo Parceiro'
        },
        {
          icon: 'pi pi-users',
          routerLink: ['/partner-list'],
          title: 'Lista de Parceiros'
        }
      );
    }

    // Partner menu items - flatten submenus to individual items
    if (role === UserRole.PARTNER) {
      this.collapsedMenuItems.push(
        // {
        //   icon: 'pi pi-plus',
        //   routerLink: ['/sales-order'],
        //   title: 'Novo Pedido'
        // },
        // {
        //   icon: 'pi pi-list',
        //   routerLink: ['/sales-list'],
        //   title: 'Lista de Pedidos'
        // },
        {
          icon: 'pi pi-user-plus',
          routerLink: ['/business-partner'],
          title: 'Novo Parceiro'
        },
        {
          icon: 'pi pi-users',
          routerLink: ['/partner-list'],
          title: 'Lista de Parceiros'
        },
        // {
        //   icon: 'pi pi-chart-line',
        //   routerLink: ['/partner-dashboard'],
        //   title: 'Dashboard Partner'
        // }
      );
    }

    // Admin collapsed menu items
    if (role === UserRole.ADMIN) {
      this.collapsedMenuItems.push(
        {
          icon: 'pi pi-users',
          routerLink: ['/user-management'],
          title: 'Gerenciar Usuários'
        },
        {
          icon: 'pi pi-user-plus',
          routerLink: ['/user-create'],
          title: 'Cadastrar Usuário'
        }
      );
    }
    
    // SuperAdmin menu items
    if (role === UserRole.SUPER_ADMIN) {
      this.collapsedMenuItems.push(
        {
          icon: 'pi pi-building',
          routerLink: ['/company-list'],
          title: 'Empresas'
        },
        {
          icon: 'pi pi-users',
          routerLink: ['/user-management'],
          title: 'Gerenciar Usuários'
        },
        {
          icon: 'pi pi-user-plus',
          routerLink: ['/user-create'],
          title: 'Cadastrar Usuário'
        }
      );
    }
  }
  
  setupProfileMenu() {
    this.profileMenuItems = [
      {
        label: 'Meu Perfil',
        icon: 'pi pi-user',
        routerLink: ['/perfil']
      },
      {
        separator: true
      },
      {
        label: 'Sair',
        icon: 'pi pi-sign-out',
        command: () => this.logout()
      }
    ];
  }
  
  getRoleLabel(role: string): string {
    const roleLabels: { [key: string]: string } = {
      [UserRole.SUPER_ADMIN]: 'Super Admin',
      [UserRole.ADMIN]: 'Administrador',
      [UserRole.PARTNER]: 'Partner',
      [UserRole.COMPANY_ADMIN]: 'Admin',
      [UserRole.USER]: 'Usuário'
    };
    return roleLabels[role] || 'Usuário';
  }
  
  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }
  
  toggleProfileMenu(event: Event) {
    this.profileMenu.toggle(event);
  }
  
  closeProfileMenu() {
    this.profileMenu.hide();
  }

  navigateToRoute(routerLink: string[]) {
    if (routerLink && routerLink.length > 0) {
      this.router.navigate(routerLink);
    }
  }
  
  logout() {
    this.authService.logout();
  }

  // Debug methods
  getDebugToken(): string {
    const token = localStorage.getItem('access_token');
    if (!token) return 'NO TOKEN';
    return token.length > 50 ? token.substring(0, 50) + '...' : token;
  }

  getJWTPayload(): string {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return 'NO TOKEN';
      
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      
      const payload = JSON.parse(jsonPayload);
      return JSON.stringify({
        role: payload.role,
        username: payload.username,
        exp: new Date(payload.exp * 1000).toLocaleString()
      });
    } catch (error) {
      return 'INVALID JWT: ' + (error as any)?.message;
    }
  }
}
