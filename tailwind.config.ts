import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Deep Navy / Near-Black Futuristic Palette
        navy: {
          950: '#050B14', // Deep background
          900: '#070F1E', // Secondary background
          850: '#0D192E', // Main card background
          800: '#10203B', // Elevated / hover card
          750: '#16294A',
          border: '#1E3456',       // Standard subtle border
          'border-light': '#2B476E', // Hover border
          'border-glow': 'rgba(6, 182, 212, 0.3)',
        },
        electric: {
          400: '#60A5FA',
          500: '#3B82F6', // Primary Electric Blue
          600: '#2563EB',
          glow: 'rgba(59, 130, 246, 0.25)',
        },
        cyan: {
          300: '#67E8F9',
          400: '#22D3EE',
          500: '#06B6D4', // Accent Cyan
          glow: '#00F0FF',
        },
        text: {
          primary: '#F8FAFC',   // Crisp white
          secondary: '#94A3B8', // Muted slate grey
          faint: '#64748B',     // Faint labels
        },
        status: {
          good: '#10B981',        // Accessible Emerald
          moderate: '#F59E0B',    // Amber
          poor: '#F97316',        // Orange
          unhealthy: '#EF4444',   // Red
          severe: '#A855F7',      // Purple
          hazardous: '#D946EF',   // Fuchsia
        },
      },
      boxShadow: {
        'futuristic-card': '0 8px 32px 0 rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(30, 52, 86, 0.7)',
        'futuristic-glow': '0 0 25px -4px rgba(6, 182, 212, 0.25)',
        'blue-glow': '0 0 25px -4px rgba(59, 130, 246, 0.25)',
      },
      backgroundImage: {
        'futuristic-grid': 'linear-gradient(to right, rgba(30, 52, 86, 0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(30, 52, 86, 0.1) 1px, transparent 1px)',
        'radial-ambience': 'radial-gradient(circle at 50% 0%, rgba(6, 182, 212, 0.08) 0%, rgba(5, 11, 20, 1) 70%)',
      },
      backgroundSize: {
        'grid-pattern': '32px 32px',
      },
    },
  },
  plugins: [],
};
export default config;
