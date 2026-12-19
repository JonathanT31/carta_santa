import type { Config } from 'tailwindcss';
import forms from '@tailwindcss/forms';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: 'var(--color-surface)',
        'on-surface': 'var(--color-on-surface)',
        'surface-container': 'var(--color-surface-container)',
        'on-surface-container': 'var(--color-on-surface-container)',
        'surface-container-high': 'var(--color-surface-container-high)',
        'on-surface-muted': 'var(--color-on-surface-muted)',
        parchment: 'var(--color-parchment)',
        'on-parchment': 'var(--color-on-parchment)',
        'parchment-elevated': 'var(--color-parchment-elevated)',
        'on-parchment-muted': 'var(--color-on-parchment-muted)',
        primary: 'var(--color-primary)',
        'on-primary': 'var(--color-on-primary)',
        'primary-hover': 'var(--color-primary-hover)',
        'on-primary-hover': 'var(--color-on-primary-hover)',
        accent: 'var(--color-accent)',
        'on-accent': 'var(--color-on-accent)',
        'accent-soft': 'var(--color-accent-soft)',
        outline: 'var(--color-outline)',
        'outline-parchment': 'var(--color-outline-parchment)',
        error: 'var(--color-error)',
        'on-error': 'var(--color-on-error)',
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '10px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        full: '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        section: '48px',
        'page-margin': '24px',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        headline: ['"Playfair Display"', 'Georgia', 'serif'],
        title: ['"Raleway"', 'system-ui', 'sans-serif'],
        body: ['"Raleway"', 'system-ui', 'sans-serif'],
        label: ['"Raleway"', 'system-ui', 'sans-serif'],
        mono: ['"Red Hat Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        'display-lg': ['2.5rem', { lineHeight: '3rem', letterSpacing: '-0.025rem', fontWeight: '700' }],
        'display-lg-mobile': ['1.875rem', { lineHeight: '2.25rem', letterSpacing: '-0.015rem', fontWeight: '700' }],
        'headline-lg': ['1.75rem', { lineHeight: '2.25rem', letterSpacing: '-0.0125rem', fontWeight: '600' }],
        'headline-md': ['1.375rem', { lineHeight: '1.75rem', letterSpacing: '0px', fontWeight: '600' }],
        'title-md': ['1rem', { lineHeight: '1.5rem', letterSpacing: '0.006rem', fontWeight: '600' }],
        'body-lg': ['1rem', { lineHeight: '1.625rem', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['0.875rem', { lineHeight: '1.375rem', letterSpacing: '0.006rem', fontWeight: '400' }],
        'label-lg': ['0.875rem', { lineHeight: '1.25rem', letterSpacing: '0.015rem', fontWeight: '600' }],
        'label-sm': ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.018rem', fontWeight: '600' }],
        'mono-sm': ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.025rem', fontWeight: '500' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '280ms',
        'surface-exit': '180ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
  plugins: [forms],
};

export default config;
