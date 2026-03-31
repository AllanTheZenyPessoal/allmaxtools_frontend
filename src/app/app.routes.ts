import { Routes } from '@angular/router';
import { LoginComponent } from './components/noauth/login/login.component';
import { RegisterComponent } from './components/auth/superadmin/register/register.component';
import { HomeComponent } from './components/auth/home/home.component'; 
import { NavComponent } from './components/auth/nav/nav.component';
import { PerfilComponent } from './components/auth/perfil/perfil.component'; 
import { UserManagementComponent } from './components/auth/superadmin/user-management/user-management.component';
import { UserCreateComponent } from './components/auth/admin/user-create/user-create.component';
import { DashboardComponent } from './components/auth/partner/dashboard/dashboard.component';
import { SalesOrderComponent } from './components/auth/partner/sales-order/sales-order.component';
import { SalesListComponent } from './components/auth/partner/sales-list/sales-list.component';
import { BusinessPartnerComponent } from './components/auth/partner/business-partner/business-partner.component';
import { PartnerListComponent } from './components/auth/partner/partner-list/partner-list.component';
import { CompanyCreateComponent } from './components/auth/superadmin/company-create/company-create.component';
import { CompanyListComponent } from './components/auth/superadmin/company-list/company-list.component';
import { CompanyEditComponent } from './components/auth/superadmin/company-edit/company-edit.component';
import { authGuard } from './guards/auth.guard';
import { superAdminGuard, partnerGuard, adminGuard, salesGuard } from './guards/role.guard'; 


export const routes: Routes = [
    // Public welcome page (Twitch-style: browse freely, login via dialog)
    { 
        path: '',
        pathMatch: 'full',
        data: { title: 'Bem-vindo' },
        component: LoginComponent
    },
    // Backward-compat alias
    { path: 'login', redirectTo: '', pathMatch: 'full' },
    
    // Protected routes with navigation layout
    { 
        path: '',
        data: { title: '' },
        component: NavComponent,
        canActivate: [authGuard],
        children: [
            { path: '', redirectTo: 'home', pathMatch: 'full' },
            { path: 'home', data: { title: 'Dashboard' }, component: HomeComponent }, 
            { path: 'perfil', data: { title: 'Meu Perfil' }, component: PerfilComponent },
            { 
                path: 'perfil/:userId', 
                data: { title: 'Editar Usuário' }, 
                component: PerfilComponent,
                canActivate: [adminGuard]
            },
            
            // SuperAdmin routes
            { 
                path: 'register', 
                data: { title: 'Cadastro de Usuário' }, 
                component: RegisterComponent,
                canActivate: [superAdminGuard]
            },
            
            // Admin and SuperAdmin routes
            { 
                path: 'user-management', 
                data: { title: 'Gerenciar Usuários' }, 
                component: UserManagementComponent,
                canActivate: [adminGuard]
            },
            { 
                path: 'user-create', 
                data: { title: 'Cadastrar Usuário' }, 
                component: UserCreateComponent,
                canActivate: [adminGuard]
            },
            
            // Partner routes (Partner and SuperAdmin can access)
            { 
                path: 'partner-dashboard', 
                data: { title: 'Dashboard Parceiro' }, 
                component: DashboardComponent,
                canActivate: [partnerGuard]
            },
            // Sales routes (Admin, User and SuperAdmin can access)
            { 
                path: 'sales-order', 
                data: { title: 'Novo Pedido' }, 
                component: SalesOrderComponent,
                canActivate: [salesGuard]
            },
            { 
                path: 'sales-order/:id', 
                data: { title: 'Visualizar Pedido' }, 
                component: SalesOrderComponent,
                canActivate: [salesGuard]
            },
            { 
                path: 'sales-order/:id/edit', 
                data: { title: 'Editar Pedido' }, 
                component: SalesOrderComponent,
                canActivate: [salesGuard]
            },
            { 
                path: 'sales-list', 
                data: { title: 'Lista de Vendas' }, 
                component: SalesListComponent,
                canActivate: [salesGuard]
            },
            { 
                path: 'business-partner', 
                data: { title: 'Novo Parceiro' }, 
                component: BusinessPartnerComponent,
                canActivate: [partnerGuard]
            },
            { 
                path: 'business-partner/:id', 
                data: { title: 'Visualizar Parceiro' }, 
                component: BusinessPartnerComponent,
                canActivate: [partnerGuard]
            },
            { 
                path: 'business-partner/:id/edit', 
                data: { title: 'Editar Parceiro' }, 
                component: BusinessPartnerComponent,
                canActivate: [partnerGuard]
            },
            { 
                path: 'partner-list', 
                data: { title: 'Lista de Parceiros' }, 
                component: PartnerListComponent,
                canActivate: [partnerGuard]
            },

            // Company routes (SuperAdmin only)
            { 
                path: 'company-create', 
                data: { title: 'Nova Empresa' }, 
                component: CompanyCreateComponent,
                canActivate: [superAdminGuard]
            },
            { 
                path: 'company-list', 
                data: { title: 'Lista de Empresas' }, 
                component: CompanyListComponent,
                canActivate: [superAdminGuard]
            },
            { 
                path: 'company-edit/:id', 
                data: { title: 'Editar Empresa' }, 
                component: CompanyEditComponent,
                canActivate: [superAdminGuard]
            },
        ]
    }, 

];
