import { Injectable } from '@angular/core';
import { updatePreset } from '@primeng/themes';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private isDarkMode = false;

  constructor() {
    // Detectar preferência do sistema
    this.isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.applyTheme();
  }

  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    this.applyTheme();
    
    // Salvar preferência no localStorage
    localStorage.setItem('darkMode', this.isDarkMode.toString());
  }

  setDarkMode(isDark: boolean): void {
    this.isDarkMode = isDark;
    this.applyTheme();
    localStorage.setItem('darkMode', this.isDarkMode.toString());
  }

  isDark(): boolean {
    return this.isDarkMode;
  }

  private applyTheme(): void {
    const element = document.querySelector('html');
    
    if (this.isDarkMode) {
      element?.classList.add('app-dark');
      this.updateDarkTheme();
    } else {
      element?.classList.remove('app-dark');
      this.updateLightTheme();
    }
  }

  private updateLightTheme(): void {
    updatePreset({
      semantic: {
        primary: {
          50: '{slate.50}',
          100: '{slate.100}',
          200: '{slate.200}',
          300: '{slate.300}',
          400: '{slate.400}',
          500: '{slate.500}',
          600: '{slate.600}',
          700: '{slate.700}',
          800: '{slate.800}',
          900: '{slate.900}',
          950: '{slate.950}'
        },
        colorScheme: {
          light: {
            surface: {
              0: '#ffffff',
              50: '{slate.50}',
              100: '{slate.100}',
              200: '{slate.200}',
              300: '{slate.300}',
              400: '{slate.400}',
              500: '{slate.500}',
              600: '{slate.600}',
              700: '{slate.700}',
              800: '{slate.800}',
              900: '{slate.900}',
              950: '{slate.950}'
            }
          }
        }
      }
    });
  }

  private updateDarkTheme(): void {
    updatePreset({
      semantic: {
        primary: {
          50: '{slate.50}',
          100: '{slate.100}',
          200: '{slate.200}',
          300: '{slate.300}',
          400: '{slate.400}',
          500: '{slate.500}',
          600: '{slate.600}',
          700: '{slate.700}',
          800: '{slate.800}',
          900: '{slate.900}',
          950: '{slate.950}'
        },
        colorScheme: {
          dark: {
            surface: {
              0: '#0f172a',
              50: '{slate.950}',
              100: '{slate.900}',
              200: '{slate.800}',
              300: '{slate.700}',
              400: '{slate.600}',
              500: '{slate.500}',
              600: '{slate.400}',
              700: '{slate.300}',
              800: '{slate.200}',
              900: '{slate.100}',
              950: '{slate.50}'
            }
          }
        }
      }
    });
  }

  loadThemeFromStorage(): void {
    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme !== null) {
      this.isDarkMode = savedTheme === 'true';
      this.applyTheme();
    }
  }
}
