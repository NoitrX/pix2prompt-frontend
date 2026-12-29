/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        ink: 'var(--text-primary)',
        muted: 'var(--text-secondary)',
        line: 'var(--border-subtle)',
        boundary: 'var(--border-interactive)',
        signal: 'var(--accent)',
        'signal-fg': 'var(--accent-fg)',
        danger: 'var(--danger)',
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', ' Cambria', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'Consolas', 'monospace'],
      },
      borderRadius: {
        stamp: '2px',
        control: '8px',
        panel: '12px',
      },
    },
  },
  plugins: [],
}
