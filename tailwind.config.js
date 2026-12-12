/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#111827',
        canvas: '#F7F8FC',
        'border-subtle': '#E5E7EB',
        'text-secondary': '#374151',
        'text-helper': '#6B7280',
        'brand-lime': '#65A30D',
        'ikl-green': '#15803D',
        'priority-amber': '#D97706',
        'p0-solid': '#DC2626',
        'p0-container': '#FEF2F2',
        'p0-text': '#991B1B',
        'p0-border': '#FCA5A5',
        'pastel-lavender': '#D8D0FF',
        'pastel-lavender-soft': '#EDE9FE',
        'pastel-pink': '#F3BCEB',
        'pastel-pink-soft': '#FCE7F3',
        'pastel-yellow': '#FDE68A',
        'pastel-yellow-soft': '#FEF3C7',
        'demo-border': '#F59E0B',
        'pastel-mint': '#BBF7D0',
        'pastel-mint-soft': '#DCFCE7',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        card: '1.25rem',
        tile: '1.5rem',
      },
      boxShadow: {
        soft: '0 8px 30px rgba(17, 24, 39, 0.05)',
        floating: '0 14px 40px rgba(17, 24, 39, 0.12)',
      },
    },
  },
  plugins: [],
};
