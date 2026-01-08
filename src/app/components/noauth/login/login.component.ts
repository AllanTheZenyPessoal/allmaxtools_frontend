import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { CardModule } from 'primeng/card';
import { AuthService, LoginRequest } from 'app/services';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    PasswordModule,
    MessageModule,
    CardModule
  ],
  template: `
    <div class="login-container">
      <p-card header="Login" class="login-card">
        <form (ngSubmit)="onLogin()" #loginForm="ngForm">
          <div class="field">
            <label for="email">Email</label>
            <input
              id="email"
              type="email"
              pInputText
              [(ngModel)]="credentials.email"
              name="email"
              required
              placeholder="Digite seu email"
              class="w-full"
            />
          </div>
          
          <div class="field">
            <label for="password">Senha</label>
            <p-password
              id="password"
              [(ngModel)]="credentials.password"
              name="password"
              required
              placeholder="Digite sua senha"
              [feedback]="false"
              [toggleMask]="true"
              styleClass="w-full"
            ></p-password>
          </div>
          
          <p-message 
            *ngIf="errorMessage" 
            severity="error" 
            [text]="errorMessage"
            class="w-full mb-3"
          ></p-message>
          
          <div class="button-container">
            <p-button
              type="submit"
              label="Entrar"
              [loading]="isLoading"
              [disabled]="!loginForm.valid"
              class="w-full"
            ></p-button>
          </div>
          
          <!-- <div class="register-link">
            <p>Não tem uma conta? 
              <a (click)="goToRegister()" class="link">Cadastre-se aqui</a>
            </p>
          </div> -->
        </form>
      </p-card>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 1rem;
      background: linear-gradient(135deg, var(--primary-color), var(--primary-color-text));
    }
    
    .login-card {
      width: 100%;
      max-width: 400px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .field {
      margin-bottom: 1rem;
    }
    
    .field label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
    }
    
    .button-container {
      margin-top: 1.5rem;
    }
    
    .register-link {
      text-align: center;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid var(--surface-border);
    }
    
    .link {
      color: var(--primary-color);
      cursor: pointer;
      text-decoration: none;
    }
    
    .link:hover {
      text-decoration: underline;
    }
  `]
})
export class LoginComponent {
  credentials: LoginRequest = {
    email: 'superadmin@gmail.com',  // Pré-preenchido para facilitar testes
    password: '123123123'            // Pré-preenchido para facilitar testes
  };
  
  isLoading = false;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    // Se já estiver logado, redirecionar
    if (this.authService.isLoggedIn() && this.authService.isTokenValid()) {
      this.router.navigate(['/home']);
    }
  }

  onLogin() {
    if (!this.credentials.email || !this.credentials.password) {
      this.errorMessage = 'Por favor, preencha todos os campos';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.credentials).subscribe({
      next: (response: any) => {
        console.log('Login successful:', response);
        this.router.navigate(['/home']);
      },
      error: (error: unknown) => {
        console.error('Login error:', error);
        // Try to read structured error safely
        const err = (error as any)?.error ?? (error as any);
        this.errorMessage = err?.detail || 'Email ou senha inválidos';
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  goToRegister() {
    this.router.navigate(['/register']);
  }
}
