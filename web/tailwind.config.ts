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
        paper: '#FAFAFA',
        surface: '#FFFFFF',
        charcoal: '#18181B',
        'secondary-ink': '#52525B',
        'whisper-rule': '#E4E4E7',
        'strong-rule': '#A1A1AA',
        forest: {
          DEFAULT: '#276749',
          hover: '#20543C',
          selected: '#EAF3EE',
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
