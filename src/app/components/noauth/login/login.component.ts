import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { RippleModule } from 'primeng/ripple';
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
    RippleModule
  ],
  template: `
    <div class="login-page">
      <!-- Electron Title Bar -->
      <div class="electron-titlebar" *ngIf="isElectron">
        <span class="titlebar-title">Auto Trade</span>
        <div class="titlebar-controls">
          <button class="titlebar-btn titlebar-btn-minimize" (click)="windowMinimize()" title="Minimizar">
            <i class="pi pi-minus"></i>
          </button>
          <button class="titlebar-btn titlebar-btn-maximize" (click)="windowMaximize()" title="Maximizar">
            <i class="pi" [ngClass]="isMaximized ? 'pi-clone' : 'pi-stop'"></i>
          </button>
          <button class="titlebar-btn titlebar-btn-close" (click)="windowClose()" title="Fechar">
            <i class="pi pi-times"></i>
          </button>
        </div>
      </div>

      <!-- Animated background -->
      <div class="bg-animation">
        <div class="bg-gradient"></div>
        <svg class="bg-grid" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <defs>
            <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="var(--p-surface-200)" stroke-width="0.5" opacity="0.15"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <!-- Login Card -->
      <div class="login-card">
        <div class="login-header">
          <div class="logo-icon">
            <i class="pi pi-box"></i>
          </div>
          <h1 class="brand-name">Auto Trade</h1>
          <p class="login-subtitle">Acesse sua conta</p>
        </div>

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
              data-testid="email-input"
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
              data-testid="password-input">
            </p-password>
          </div>

          <p-message
            *ngIf="errorMessage"
            severity="error"
            [text]="errorMessage"
            class="w-full"
            data-testid="error-message">
          </p-message>

          <p-button
            type="submit"
            label="Entrar"
            icon="pi pi-sign-in"
            [loading]="isLoading"
            [disabled]="!loginForm.valid"
            styleClass="w-full"
            data-testid="login-submit-btn">
          </p-button>
        </form>

        <div class="login-footer">
          <small>&copy; {{ currentYear }} Auto Trade</small>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* ===== Page ===== */
    .login-page {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background: var(--p-surface-50);
      overflow: hidden;
    }

    /* ===== Electron Title Bar ===== */
    .electron-titlebar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 100;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: var(--p-surface-0);
      border-bottom: 1px solid var(--p-surface-200);
      -webkit-app-region: drag;
      user-select: none;
    }

    .titlebar-title {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--p-text-muted-color);
      padding-left: 1rem;
      letter-spacing: 0.02em;
    }

    .titlebar-controls {
      display: flex;
      align-items: center;
      height: 100%;
      -webkit-app-region: no-drag;
    }

    .titlebar-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 46px;
      height: 100%;
      border: none;
      background: transparent;
      color: var(--p-text-muted-color);
      cursor: pointer;
      transition: all 0.15s ease;
      font-size: 0.75rem;
    }

    .titlebar-btn:hover {
      background: var(--p-surface-100);
      color: var(--p-text-color);
    }

    .titlebar-btn-close:hover {
      background: #ef4444;
      color: white;
    }

    /* ===== Animated Background ===== */
    .bg-animation {
      position: fixed;
      inset: 0;
      z-index: 0;
      pointer-events: none;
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
      0% { opacity: 0.6; }
      50% { opacity: 1; }
      100% { opacity: 0.7; }
    }

    .bg-grid { position: absolute; inset: 0; }

    /* ===== Login Card ===== */
    .login-card {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 420px;
      background: var(--p-surface-0);
      border: 1px solid var(--p-surface-200);
      border-radius: var(--p-content-border-radius);
      padding: 2.5rem;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
      animation: cardAppear 0.5s ease-out;
    }

    @keyframes cardAppear {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* ===== Header ===== */
    .login-header {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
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
      margin-bottom: 0.25rem;
    }

    .logo-icon i {
      font-size: 1.25rem;
      color: var(--p-primary-inverse-color);
    }

    .brand-name {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--p-text-color);
      margin: 0;
      letter-spacing: -0.02em;
    }

    .login-subtitle {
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

    /* ===== Footer ===== */
    .login-footer {
      text-align: center;
      margin-top: 1.5rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--p-surface-200);
    }

    .login-footer small {
      color: var(--p-text-muted-color);
      font-size: 0.6875rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    /* ===== Responsive ===== */
    @media (max-width: 480px) {
      .login-card {
        margin: 1rem;
        padding: 2rem 1.5rem;
      }
    }
  `]
})
export class LoginComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  credentials: LoginRequest = {
    email: '',
    password: ''
  };

  isLoading = false;
  errorMessage = '';
  currentYear = new Date().getFullYear();

  // Electron window controls
  isElectron = !!(window as any).electronAPI?.isElectron;
  isMaximized = false;

  private returnUrl = '/home';

  ngOnInit() {
    // Listen for Electron maximize state changes
    if (this.isElectron) {
      (window as any).electronAPI.onMaximized((maximized: boolean) => {
        this.isMaximized = maximized;
      });
    }

    // If already logged in, redirect to home
    if (this.authService.isLoggedIn() && this.authService.isTokenValid()) {
      this.router.navigate(['/home']);
      return;
    }

    // Read returnUrl from query params
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/home';
  }

  onLogin() {
    if (!this.credentials.email || !this.credentials.password) {
      this.errorMessage = 'Por favor, preencha todos os campos';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.credentials).subscribe({
      next: () => {
        this.router.navigate([this.returnUrl]);
      },
      error: (error: unknown) => {
        const err = (error as any)?.error ?? (error as any);
        this.errorMessage = err?.detail || 'Email ou senha inválidos';
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  // Electron window controls
  windowMinimize() { (window as any).electronAPI?.minimize(); }
  windowMaximize() { (window as any).electronAPI?.maximize(); }
  windowClose() { (window as any).electronAPI?.close(); }
}
