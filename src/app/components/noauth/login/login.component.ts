import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { DialogModule } from 'primeng/dialog';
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
    DialogModule,
    RippleModule
  ],
  template: `
    <div class="welcome-page">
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
        <svg class="bg-lines" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" preserveAspectRatio="none">
          <line class="line line-1" x1="0%" y1="30%" x2="100%" y2="70%" stroke="var(--p-surface-300)" stroke-width="0.5" opacity="0.1"/>
          <line class="line line-2" x1="10%" y1="0%" x2="90%" y2="100%" stroke="var(--p-surface-300)" stroke-width="0.5" opacity="0.08"/>
          <line class="line line-3" x1="100%" y1="20%" x2="0%" y2="80%" stroke="var(--p-surface-300)" stroke-width="0.5" opacity="0.06"/>
          <line class="line line-4" x1="30%" y1="0%" x2="70%" y2="100%" stroke="var(--p-surface-300)" stroke-width="0.5" opacity="0.05"/>
        </svg>
      </div>

      <!-- Top Navbar -->
      <nav class="welcome-navbar">
        <div class="navbar-content">
          <div class="navbar-brand">
            <div class="logo-icon">
              <i class="pi pi-box"></i>
            </div>
            <span class="brand-name">AllMaxTools</span>
          </div>
          <p-button
            label="Entrar"
            icon="pi pi-sign-in"
            [outlined]="true"
            (onClick)="openLoginDialog()"
            data-testid="navbar-login-btn">
          </p-button>
        </div>
      </nav>

      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-content">
          <h1 class="hero-title">Gerencie suas vendas com eficiência</h1>
          <p class="hero-subtitle">
            Plataforma completa para gestão de pedidos, clientes e parceiros de negócio.
            Tudo em um só lugar, simples e rápido.
          </p>
          <p-button
            label="Começar agora"
            icon="pi pi-arrow-right"
            iconPos="right"
            size="large"
            (onClick)="openLoginDialog()"
            styleClass="hero-cta"
            data-testid="hero-cta-btn">
          </p-button>
        </div>
      </section>

      <!-- Features Section -->
      <section class="features-section">
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon">
              <i class="pi pi-chart-bar"></i>
            </div>
            <h3>Dashboard Completo</h3>
            <p>Visualize todas as métricas importantes em tempo real com gráficos e relatórios detalhados.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">
              <i class="pi pi-shield"></i>
            </div>
            <h3>Segurança Garantida</h3>
            <p>Seus dados protegidos com autenticação robusta e controle de acesso por perfis.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon">
              <i class="pi pi-users"></i>
            </div>
            <h3>Gestão Integrada</h3>
            <p>Controle clientes, pedidos de venda e parceiros de negócio em uma única plataforma.</p>
          </div>
        </div>
      </section>

      <!-- Footer -->
      <footer class="welcome-footer">
        <span class="footer-line"></span>
        <small>&copy; {{ currentYear }} AllMaxTools — Sistema de gestão empresarial</small>
        <span class="footer-line"></span>
      </footer>

      <!-- Login Dialog -->
      <p-dialog
        header="Acesse sua conta"
        [(visible)]="showLoginDialog"
        [modal]="true"
        [closable]="true"
        [draggable]="false"
        [resizable]="false"
        [style]="{ width: '420px' }"
        [breakpoints]="{ '480px': '95vw' }"
        styleClass="login-dialog">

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
              styleClass="w-full">
            </p-password>
          </div>

          <p-message
            *ngIf="errorMessage"
            severity="error"
            [text]="errorMessage"
            class="w-full">
          </p-message>

          <p-button
            type="submit"
            label="Entrar"
            icon="pi pi-sign-in"
            [loading]="isLoading"
            [disabled]="!loginForm.valid"
            styleClass="w-full">
          </p-button>
        </form>
      </p-dialog>
    </div>
  `,
  styles: [`
    /* ===== Page ===== */
    .welcome-page {
      position: relative;
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      overflow-x: hidden;
      background: var(--p-surface-50);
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
    .bg-lines { position: absolute; inset: 0; }

    .line { animation: linePulse 10s ease-in-out infinite; }
    .line-1 { animation-delay: 0s; }
    .line-2 { animation-delay: 2.5s; }
    .line-3 { animation-delay: 5s; }
    .line-4 { animation-delay: 7.5s; }

    @keyframes linePulse {
      0%, 100% { opacity: 0.04; }
      50% { opacity: 0.12; }
    }

    /* ===== Navbar ===== */
    .welcome-navbar {
      position: sticky;
      top: 0;
      z-index: 10;
      background: color-mix(in srgb, var(--p-surface-0) 85%, transparent);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--p-surface-200);
    }

    .navbar-content {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.75rem 1.5rem;
    }

    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .logo-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: var(--p-content-border-radius);
      background: var(--p-primary-color);
    }

    .logo-icon i {
      font-size: 1rem;
      color: var(--p-primary-inverse-color);
    }

    .brand-name {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--p-text-color);
      letter-spacing: -0.01em;
    }

    /* ===== Hero ===== */
    .hero-section {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 1;
      min-height: 50vh;
      padding: 4rem 1.5rem;
      text-align: center;
    }

    .hero-content {
      max-width: 680px;
      animation: heroAppear 0.6s ease-out;
    }

    @keyframes heroAppear {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .hero-title {
      font-size: 2.75rem;
      font-weight: 800;
      color: var(--p-text-color);
      margin: 0 0 1rem 0;
      line-height: 1.15;
      letter-spacing: -0.02em;
    }

    .hero-subtitle {
      font-size: 1.125rem;
      color: var(--p-text-muted-color);
      margin: 0 0 2rem 0;
      line-height: 1.6;
    }

    /* ===== Features ===== */
    .features-section {
      position: relative;
      z-index: 1;
      padding: 2rem 1.5rem 4rem;
    }

    .features-grid {
      max-width: 1200px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
    }

    .feature-card {
      background: var(--p-surface-0);
      border: 1px solid var(--p-surface-200);
      border-radius: var(--p-content-border-radius);
      padding: 2rem;
      text-align: center;
      transition: box-shadow 0.2s ease, transform 0.2s ease;
    }

    .feature-card:hover {
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
      transform: translateY(-2px);
    }

    .feature-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: var(--p-surface-100);
      margin-bottom: 1rem;
    }

    .feature-icon i {
      font-size: 1.5rem;
      color: var(--p-primary-color);
    }

    .feature-card h3 {
      font-size: 1.125rem;
      font-weight: 700;
      color: var(--p-text-color);
      margin: 0 0 0.5rem 0;
    }

    .feature-card p {
      font-size: 0.875rem;
      color: var(--p-text-muted-color);
      margin: 0;
      line-height: 1.5;
    }

    /* ===== Footer ===== */
    .welcome-footer {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.5rem;
      max-width: 1200px;
      margin: 0 auto;
      width: 100%;
    }

    .footer-line {
      flex: 1;
      height: 1px;
      background: var(--p-surface-200);
    }

    .welcome-footer small {
      color: var(--p-text-muted-color);
      font-size: 0.6875rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      white-space: nowrap;
    }

    /* ===== Login Dialog ===== */
    .login-form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      padding-top: 0.5rem;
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

    /* ===== Responsive ===== */
    @media (max-width: 768px) {
      .features-grid {
        grid-template-columns: 1fr;
      }

      .hero-title {
        font-size: 2rem;
      }

      .hero-subtitle {
        font-size: 1rem;
      }
    }

    @media (max-width: 480px) {
      .hero-title {
        font-size: 1.75rem;
      }

      .navbar-content {
        padding: 0.75rem 1rem;
      }

      .brand-name {
        font-size: 1.1rem;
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
  showLoginDialog = false;
  currentYear = new Date().getFullYear();

  private returnUrl = '/home';

  ngOnInit() {
    // If already logged in, redirect to home
    if (this.authService.isLoggedIn() && this.authService.isTokenValid()) {
      this.router.navigate(['/home']);
      return;
    }

    // Read returnUrl from query params
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/home';

    // Auto-open login dialog if ?login=true
    if (this.route.snapshot.queryParams['login'] === 'true') {
      this.showLoginDialog = true;
    }
  }

  openLoginDialog() {
    this.errorMessage = '';
    this.showLoginDialog = true;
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
        this.showLoginDialog = false;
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
}
