import type { Config } from 'tailwindcss';
export default { content: ['./src/**/*.{ts,tsx}'], theme: { extend: { colors: { navy: '#0f1f33', teal: { 600: '#0d7c8c', 700: '#0a6370' } } } }, plugins: [] } satisfies Config;
