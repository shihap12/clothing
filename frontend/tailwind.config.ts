import type { Config } from 'tailwindcss';

/** Design tokens. The accent color is a CSS variable so the owner can change it in settings. */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1rem', lg: '2rem' }, screens: { '2xl': '1280px' } },
    extend: {
      fontFamily: { sans: ['Tajawal', 'system-ui', 'Segoe UI', 'Tahoma', 'Arial', 'sans-serif'] },
      colors: {
        ink: { DEFAULT: '#f5f5f5', soft: '#b3b3b3', muted: '#737373' },
        sand: { 50: '#121212', 100: '#1a1a1a', 200: '#262626', 300: '#333333' },
        accent: {
          DEFAULT: 'rgb(var(--accent) / <alpha-value>)',
          soft: 'rgb(var(--accent) / 0.12)',
        },
        success: '#2f7a4f',
        warning: '#b7791f',
        danger: '#b42318',
      },
      borderRadius: { xl: '0.875rem', '2xl': '1.25rem' },
      boxShadow: {
        card: '0 1px 2px rgb(31 27 23 / 0.06), 0 8px 24px -12px rgb(31 27 23 / 0.18)',
        lift: '0 12px 40px -12px rgb(31 27 23 / 0.35)',
      },
      spacing: { 18: '4.5rem' },
      zIndex: { header: '30', overlay: '40', modal: '50', toast: '60' },
    },
  },
  plugins: [],
} satisfies Config;
