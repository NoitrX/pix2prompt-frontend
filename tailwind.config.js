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
        boundary: 'var(--outline-ink)',
        signal: 'var(--accent)',
        'signal-fg': 'var(--accent-fg)',
        royal: '#2563EB',
        sunshine: '#FACC15',
        poppink: '#EC4899',
        popgreen: '#22C55E',
        popolive: '#856404',
        navy: '#0F172A',
        danger: 'var(--danger)',
      },
      fontFamily: {
        display: ['"Outfit"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'Consolas', 'monospace'],
      },
      borderRadius: {
        stamp: '9999px',
        control: '12px',
        pill: '9999px',
        panel: '24px',
      },
      boxShadow: {
        'brutal-sm': '2px 2px 0px 0px var(--shadow-ink)',
        brutal: '4px 4px 0px 0px var(--shadow-ink)',
        'brutal-hover': '6px 6px 0px 0px var(--shadow-ink)',
        'brutal-active': '1px 1px 0px 0px var(--shadow-ink)',
        'brutal-lg': '8px 8px 0px 0px var(--shadow-ink)',
        'brutal-white': '6px 6px 0px 0px #F8FAFC',
      },
    },
  },
  plugins: [],
}
