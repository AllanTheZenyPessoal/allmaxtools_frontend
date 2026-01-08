import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { SelectModule } from 'primeng/select';
import { PasswordModule } from 'primeng/password';
import { CheckboxModule } from 'primeng/checkbox';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MessageModule } from 'primeng/message';
import { MessagesModule } from 'primeng/messages';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { AuthService } from 'app/services';
import { LoginRequest } from '../../../models/user.model';
import { CompanyRegistrationRequest } from '../../../models/company.model';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    InputTextModule,
    InputNumberModule,
    ButtonModule,
    CardModule,
    DividerModule,
    SelectModule,
    PasswordModule,
    CheckboxModule,
    ReactiveFormsModule,
    MessageModule,
    MessagesModule,
    ToastModule
  ],
  providers: [MessageService],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css']
})
export class LandingComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);

  // Toggle between login and registration
  showLogin = true;
  isLoading = false;

  // Estados brasileiros
  estados = [
    { label: 'AC', value: 'AC' },
    { label: 'AL', value: 'AL' },
    { label: 'AP', value: 'AP' },
    { label: 'AM', value: 'AM' },
    { label: 'BA', value: 'BA' },
    { label: 'CE', value: 'CE' },
    { label: 'DF', value: 'DF' },
    { label: 'ES', value: 'ES' },
    { label: 'GO', value: 'GO' },
    { label: 'MA', value: 'MA' },
    { label: 'MT', value: 'MT' },
    { label: 'MS', value: 'MS' },
    { label: 'MG', value: 'MG' },
    { label: 'PA', value: 'PA' },
    { label: 'PB', value: 'PB' },
    { label: 'PR', value: 'PR' },
    { label: 'PE', value: 'PE' },
    { label: 'PI', value: 'PI' },
    { label: 'RJ', value: 'RJ' },
    { label: 'RN', value: 'RN' },
    { label: 'RS', value: 'RS' },
    { label: 'RO', value: 'RO' },
    { label: 'RR', value: 'RR' },
    { label: 'SC', value: 'SC' },
    { label: 'SP', value: 'SP' },
    { label: 'SE', value: 'SE' },
    { label: 'TO', value: 'TO' }
  ];

  // Login form
  loginForm = this.fb.group({
    login: ['', [Validators.required]],
    password: ['', [Validators.required]],
    rememberMe: [false]
  });

  // Company registration form
  companyForm = this.fb.group({
    companyName: ['', Validators.required],
    cnpj: ['', [Validators.required, Validators.minLength(14), Validators.maxLength(18)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    address: ['', Validators.required],
    city: ['', Validators.required],
    state: ['', Validators.required],
    postalCode: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(9)]]
  });

  toggleToLogin() {
    this.showLogin = true;
  }

  toggleToRegister() {
    this.showLogin = false;
  }

  submitLogin() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      const credentials: LoginRequest = {
        login: this.loginForm.value.login || '',
        password: this.loginForm.value.password || ''
      };

      this.authService.login(credentials).subscribe({
        next: (response: any) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Login realizado com sucesso!'
          });
          setTimeout(() => {
            this.router.navigate(['/home']);
          }, 500);
        },
        error: (error: unknown) => {
          this.isLoading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Credenciais inválidas. Tente novamente.'
          });
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    } else {
      this.loginForm.markAllAsTouched();
    }
  }

  submitRegister() {
    if (this.companyForm.valid) {
      this.isLoading = true;
      const registrationData: CompanyRegistrationRequest = {
        companyName: this.companyForm.value.companyName || '',
        cnpj: this.companyForm.value.cnpj || '',
        email: this.companyForm.value.email || '',
        phone: this.companyForm.value.phone || '',
        address: this.companyForm.value.address || '',
        city: this.companyForm.value.city || '',
        state: this.companyForm.value.state || '',
        postalCode: this.companyForm.value.postalCode || ''
      };

      this.authService.registerCompany(registrationData).subscribe({
        next: (response: any) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Sucesso',
            detail: 'Empresa cadastrada com sucesso! Faça login para continuar.'
          });
          this.companyForm.reset();
          setTimeout(() => {
            this.showLogin = true;
          }, 1500);
        },
        error: (error: unknown) => {
          this.isLoading = false;
          const err = (error as any)?.error ?? (error as any);
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: err?.message || 'Erro ao cadastrar empresa. Tente novamente.'
          });
        },
        complete: () => {
          this.isLoading = false;
        }
      });
    } else {
      this.companyForm.markAllAsTouched();
    }
  }
}

