import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';

export const SlatePreset = definePreset(Aura, {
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
        },
        primary: {
          color: '{slate.700}',
          inverseColor: '#ffffff',
          hoverColor: '{slate.800}',
          activeColor: '{slate.900}'
        },
        highlight: {
          background: '{slate.200}',
          focusBackground: '{slate.300}',
          color: '{slate.900}',
          focusColor: '{slate.950}'
        }
      },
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
        },
        primary: {
          color: '{slate.300}',
          inverseColor: '{slate.900}',
          hoverColor: '{slate.200}',
          activeColor: '{slate.100}'
        },
        highlight: {
          background: 'rgba(148, 163, 184, 0.16)',
          focusBackground: 'rgba(148, 163, 184, 0.24)',
          color: 'rgba(241, 245, 249, 0.87)',
          focusColor: 'rgba(248, 250, 252, 0.87)'
        }
      }
    }
  }
});
