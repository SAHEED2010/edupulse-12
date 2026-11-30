import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        paper: 'var(--color-paper)',
        surface: 'var(--color-surface)',
        charcoal: 'var(--color-charcoal)',
        'secondary-ink': 'var(--color-secondary-ink)',
        'whisper-rule': 'var(--color-whisper-rule)',
        'strong-rule': 'var(--color-strong-rule)',
        forest: {
          DEFAULT: 'var(--color-forest)',
          hover: 'var(--color-forest-hover)',
          selected: 'var(--color-forest-selected)',
        },
        status: {
          critical: '#9F2929',
          caution: '#92400E',
          complete: '#276749',
          unavailable: '#52525B',
        },
      },
      fontFamily: {
        sans: [
          'var(--font-geist-sans)',
          'Geist',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
        mono: [
          'var(--font-geist-mono)',
          '"Geist Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      width: {
        sidebar: '232px',
      },
      height: {
        topbar: '64px',
      },
      maxWidth: {
        content: '1400px',
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        md: '8px',
        lg: '10px',
      },
    },
  },
  plugins: [],
};

export default config;
