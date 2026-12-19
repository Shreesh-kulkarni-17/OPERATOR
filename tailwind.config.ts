import type { Config } from 'tailwindcss';
import forms from '@tailwindcss/forms';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#101110',
        'on-background': '#E8E9E3',
        surface: '#101110',
        'on-surface': '#E8E9E3',
        'surface-container': '#1B1C1B',
        'on-surface-container': '#E8E9E3',
        'surface-container-high': '#30312F',
        'on-surface-container-high': '#E8E9E3',
        'acid-lime': '#B7F36B',
        'on-acid-lime': '#102000',
        'acid-lime-muted': '#1F3700',
        'on-acid-lime-muted': '#D3FF99',
        'secondary-text': '#858A82',
        'muted-text': '#A8ADA4',
        outline: '#464745',
        'outline-variant': '#30312F',
        error: '#FFB4AB',
        'on-error': '#690005',
      },
      borderRadius: {
        none: '0px',
        DEFAULT: '0px',
        xs: '2px',
        full: '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        'gutter-2xl': '48px',
        section: '72px',
        'page-margin': '24px',
        'page-margin-mobile': '20px',
      },
      fontFamily: {
        display: ['"Schibsted Grotesk"', 'sans-serif'],
        headline: ['"Schibsted Grotesk"', 'sans-serif'],
        body: ['"Commissioner"', 'sans-serif'],
        label: ['"Spline Sans Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        'display-lg': ['64px', { lineHeight: '68px', letterSpacing: '-1.5px', fontWeight: '700' }],
        'display-lg-mobile': ['32px', { lineHeight: '36px', letterSpacing: '-0.75px', fontWeight: '700' }],
        'display-md': ['36px', { lineHeight: '42px', letterSpacing: '-0.5px', fontWeight: '600' }],
        'display-md-mobile': ['24px', { lineHeight: '30px', letterSpacing: '-0.25px', fontWeight: '600' }],
        'headline-lg': ['34px', { lineHeight: '40px', letterSpacing: '-0.4px', fontWeight: '600' }],
        'headline-lg-mobile': ['22px', { lineHeight: '28px', letterSpacing: '-0.2px', fontWeight: '600' }],
        'headline-md': ['20px', { lineHeight: '26px', letterSpacing: '-0.1px', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['15px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['13px', { lineHeight: '18px', letterSpacing: '0.5px', fontWeight: '500' }],
        'label-md': ['12px', { lineHeight: '16px', letterSpacing: '0.6px', fontWeight: '500' }],
        'label-sm': ['11px', { lineHeight: '14px', letterSpacing: '0.8px', fontWeight: '400' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '240ms',
        'surface-exit': '160ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
  plugins: [forms],
};

export default config;
