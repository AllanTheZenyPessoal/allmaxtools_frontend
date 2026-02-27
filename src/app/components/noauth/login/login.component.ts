import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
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
    MessageModule
  ],
  template: `
    <div class="login-page">
      <!-- Animated background -->
      <div class="bg-animation">
        <div class="bg-gradient"></div>
        <!-- Grid pattern -->
        <svg class="bg-grid" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <defs>
            <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="var(--p-surface-200)" stroke-width="0.5" opacity="0.15"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
        <!-- Diagonal animated lines -->
        <svg class="bg-lines" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" preserveAspectRatio="none">
          <line class="line line-1" x1="0%" y1="30%" x2="100%" y2="70%" stroke="var(--p-surface-300)" stroke-width="0.5" opacity="0.1"/>
          <line class="line line-2" x1="10%" y1="0%" x2="90%" y2="100%" stroke="var(--p-surface-300)" stroke-width="0.5" opacity="0.08"/>
          <line class="line line-3" x1="100%" y1="20%" x2="0%" y2="80%" stroke="var(--p-surface-300)" stroke-width="0.5" opacity="0.06"/>
          <line class="line line-4" x1="30%" y1="0%" x2="70%" y2="100%" stroke="var(--p-surface-300)" stroke-width="0.5" opacity="0.05"/>
        </svg>
      </div>

      <!-- Login card -->
      <div class="login-wrapper">
        <div class="login-card">
          <!-- Header -->
          <div class="card-header">
            <div class="logo-icon">
              <i class="pi pi-box"></i>
            </div>
            <h1>AllMaxTools</h1>
            <p class="subtitle">Acesse sua conta</p>
          </div>

          <!-- Form -->
          <form (ngSubmit)="onLogin()" #loginForm="ngForm" class="login-form">
            <div class="input-group">
              <label for="email">
                <i class="pi pi-envelope"></i>
                Email
              </label>
              <input
                id="email"
                type="email"
                pInputText
                [(ngModel)]="credentials.email"
                name="email"
                required
                placeholder="seu&#64;email.com"
                class="w-full"
              />
            </div>

            <div class="input-group">
              <label for="password">
                <i class="pi pi-lock"></i>
                Senha
              </label>
              <p-password
                id="password"
                [(ngModel)]="credentials.password"
                name="password"
                required
                placeholder="••••••••"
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

            <p-button
              type="submit"
              label="Entrar"
              icon="pi pi-sign-in"
              [loading]="isLoading"
              [disabled]="!loginForm.valid"
              styleClass="w-full"
            ></p-button>
          </form>

          <!-- Footer -->
          <div class="card-footer">
            <span class="footer-line"></span>
            <small>Sistema de gestão empresarial</small>
            <span class="footer-line"></span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* ===== Page ===== */
    .login-page {
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      overflow: hidden;
      background: var(--p-surface-50);
    }

    /* ===== Animated Background ===== */
    .bg-animation {
      position: absolute;
      inset: 0;
      z-index: 0;
    }

    .bg-gradient {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(ellipse at 15% 40%, var(--p-surface-100) 0%, transparent 55%),
        radial-gradient(ellipse at 85% 25%, var(--p-surface-100) 0%, transparent 45%),
        radial-gradient(ellipse at 50% 90%, var(--p-surface-100) 0%, transparent 50%);
      animation: gradientPulse 16s ease-in-out infinite alternate;
    }

    @keyframes gradientPulse {
      0% {
        opacity: 0.6;
      }
      50% {
        opacity: 1;
      }
      100% {
        opacity: 0.7;
      }
    }

    .bg-grid {
      position: absolute;
      inset: 0;
    }

    .bg-lines {
      position: absolute;
      inset: 0;
    }

    .line {
      animation: linePulse 10s ease-in-out infinite;
    }

    .line-1 { animation-delay: 0s; }
    .line-2 { animation-delay: 2.5s; }
    .line-3 { animation-delay: 5s; }
    .line-4 { animation-delay: 7.5s; }

    @keyframes linePulse {
      0%, 100% { opacity: 0.04; }
      50% { opacity: 0.12; }
    }

    /* ===== Login Card ===== */
    .login-wrapper {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 420px;
      padding: 1rem;
    }

    .login-card {
      background: var(--p-surface-0);
      border: 1px solid var(--p-surface-200);
      border-radius: var(--p-content-border-radius);
      padding: 2.5rem 2rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06), 0 8px 24px rgba(0, 0, 0, 0.04);
      animation: cardAppear 0.5s ease-out;
    }

    @keyframes cardAppear {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    /* ===== Card Header ===== */
    .card-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .logo-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      border-radius: var(--p-content-border-radius);
      background: var(--p-primary-color);
      margin-bottom: 0.75rem;
    }

    .logo-icon i {
      font-size: 1.25rem;
      color: var(--p-primary-inverse-color);
    }

    .card-header h1 {
      font-size: 1.375rem;
      font-weight: 700;
      color: var(--p-text-color);
      margin: 0 0 0.25rem 0;
      letter-spacing: -0.01em;
    }

    .subtitle {
      font-size: 0.875rem;
      color: var(--p-text-muted-color);
      margin: 0;
    }

    /* ===== Form ===== */
    .login-form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .input-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .input-group label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--p-text-color);
    }

    .input-group label i {
      font-size: 0.75rem;
      color: var(--p-text-muted-color);
    }

    /* ===== Card Footer ===== */
    .card-footer {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-top: 2rem;
    }

    .footer-line {
      flex: 1;
      height: 1px;
      background: var(--p-surface-200);
    }

    .card-footer small {
      color: var(--p-text-muted-color);
      font-size: 0.6875rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      white-space: nowrap;
    }

    /* ===== Responsive ===== */
    @media (max-width: 480px) {
      .login-card {
        padding: 2rem 1.5rem;
      }

      .card-header h1 {
        font-size: 1.25rem;
      }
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
