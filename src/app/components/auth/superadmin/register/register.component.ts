import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { CardModule } from 'primeng/card';
import { AuthService, RegisterRequest } from 'app/services';

@Component({
  selector: 'app-register',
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
    <div class="register-container">
      <p-card header="Cadastro" class="register-card">
        <form (ngSubmit)="onRegister()" #registerForm="ngForm">
          <div class="field">
            <label for="username">Nome de Usuário</label>
            <input
              id="username"
              type="text"
              pInputText
              [(ngModel)]="userData.username"
              name="username"
              required
              placeholder="Digite seu nome de usuário"
              class="w-full"
            />
          </div>
          
          <div class="field">
            <label for="email">Email</label>
            <input
              id="email"
              type="email"
              pInputText
              [(ngModel)]="userData.email"
              name="email"
              required
              placeholder="Digite seu email"
              class="w-full"
            />
          </div>
          
          <div class="field">
            <label for="phone">Telefone (Opcional)</label>
            <input
              id="phone"
              type="tel"
              pInputText
              [(ngModel)]="userData.phone"
              name="phone"
              placeholder="Digite seu telefone"
              class="w-full"
            />
          </div>
          
          <div class="field">
            <label for="password">Senha</label>
            <p-password
              id="password"
              [(ngModel)]="userData.password"
              name="password"
              required
              placeholder="Digite sua senha"
              [feedback]="true"
              [toggleMask]="true"
              styleClass="w-full"
            ></p-password>
          </div>
          
          <div class="field">
            <label for="confirmPassword">Confirmar Senha</label>
            <p-password
              id="confirmPassword"
              [(ngModel)]="confirmPassword"
              name="confirmPassword"
              required
              placeholder="Confirme sua senha"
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
          
          <p-message 
            *ngIf="successMessage" 
            severity="success" 
            [text]="successMessage"
            class="w-full mb-3"
          ></p-message>
          
          <div class="button-container">
            <p-button
              type="submit"
              label="Cadastrar"
              [loading]="isLoading"
              [disabled]="!registerForm.valid || !passwordsMatch()"
              class="w-full"
            ></p-button>
          </div>
          
          <div class="login-link">
            <p>Já tem uma conta? 
              <a (click)="goToLogin()" class="link">Faça login aqui</a>
            </p>
          </div>
        </form>
      </p-card>
    </div>
  `,
  styles: [`
    .register-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 1rem;
      background: linear-gradient(135deg, var(--primary-color), var(--primary-color-text));
    }
    
    .register-card {
      width: 100%;
      max-width: 450px;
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
    
    .login-link {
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
export class RegisterComponent {
  userData: RegisterRequest = {
    username: '',
    email: '',
    password: '',
    phone: ''
  };
  
  confirmPassword = '';
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  passwordsMatch(): boolean {
    return this.userData.password === this.confirmPassword;
  }

  onRegister() {
    if (!this.userData.username || !this.userData.email || !this.userData.password) {
      this.errorMessage = 'Por favor, preencha todos os campos obrigatórios';
      return;
    }

    if (!this.passwordsMatch()) {
      this.errorMessage = 'As senhas não coincidem';
      return;
    }

    if (this.userData.password.length < 6) {
      this.errorMessage = 'A senha deve ter pelo menos 6 caracteres';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Remove empty phone if not provided
    const requestData = { ...this.userData };
    if (!requestData.phone) {
      delete requestData.phone;
    }

    this.authService.register(requestData).subscribe({
      next: (response: any) => {
        console.log('Registration successful:', response);
        this.successMessage = 'Cadastro realizado com sucesso! Redirecionando para o login...';
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (error: unknown) => {
        console.error('Registration error:', error);
        const err = (error as any)?.error ?? (error as any);
        this.errorMessage = err?.detail || 'Erro ao realizar cadastro. Tente novamente.';
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
