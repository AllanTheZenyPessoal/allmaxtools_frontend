/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        // PrimeNG Gray Palette Integration (project Gray palette)
        primary: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
          950: '#030712'
        }
      }
    }
  },
  plugins: [],
  important: false,
  safelist: [
    // Common PrimeNG classes used in templates to prevent purging
    'pi', 'pi-home', 'pi-shopping-cart', 'pi-users', 'pi-chart-line', 'pi-user-plus', 'pi-building', 'pi-sign-in', 'pi-sign-out',
    'p-button', 'p-button-text', 'p-button-rounded', 'p-card', 'p-inputtext', 'p-password', 'p-select', 'p-checkbox', 'p-toast'
  ]
}
