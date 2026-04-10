import { Routes } from '@angular/router';
import { LoginComponent } from './components/noauth/login/login.component';
import { RegisterComponent } from './components/auth/superadmin/register/register.component';
import { HomeComponent } from './components/auth/home/home.component'; 
import { NavComponent } from './components/auth/nav/nav.component';
import { PerfilComponent } from './components/auth/perfil/perfil.component'; 
import { UserManagementComponent } from './components/auth/superadmin/user-management/user-management.component';
import { UserCreateComponent } from './components/auth/admin/user-create/user-create.component';
import { authGuard } from './guards/auth.guard';
import { superAdminGuard, adminGuard } from './guards/role.guard'; 


export const routes: Routes = [
    { 
        path: '',
        pathMatch: 'full',
        data: { title: 'Bem-vindo' },
        component: LoginComponent
    },
    { path: 'login', redirectTo: '', pathMatch: 'full' },
    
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
            { 
                path: 'register', 
                data: { title: 'Cadastro de Usuário' }, 
                component: RegisterComponent,
                canActivate: [superAdminGuard]
            },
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
        ]
    }, 
];
