/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      colors: {
        dm: {
          bg: 'var(--dm-bg)',
          sidebar: 'var(--dm-sidebar)',
          card: 'var(--dm-card)',
          hover: 'var(--dm-surface-hover)',
          border: 'var(--dm-border)',
          text: 'var(--dm-text-primary)',
          muted: 'var(--dm-text-secondary)',
          accent: 'var(--dm-accent)',
          'accent-ink': 'var(--dm-accent-ink)',
          'accent-text': 'var(--dm-accent-text)',
          'accent-soft': 'var(--dm-accent-soft)',
        },
      },
    },
  },
  plugins: [],
};
