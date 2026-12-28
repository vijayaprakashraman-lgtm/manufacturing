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
        // Official Villzone ERP Theme Palette
        glacier: {
          DEFAULT: '#62A7EA',
          light: '#82bcf2',
          dark: '#4592df',
        },
        navy: {
          DEFAULT: '#0C1B48',
          dark: '#071131',
          light: '#162b6b',
        },
        lemon: {
          DEFAULT: '#F2EA1E',
          hover: '#e2da15',
          dark: '#cfc810',
        },
        workspace: '#F7F9FC',

        // Theme Variable Aliases for strict theme alignment
        cream: '#F7F9FC',
        ink: '#0C1B48',
        redOrange: '#62A7EA',
        royal: {
          primary: '#0C1B48',
          secondary: '#62A7EA',
          bg: '#F7F9FC',
          darkBg: '#0C1B48',
          surface: '#FFFFFF',
          darkSurface: '#0C1B48',
          accent: '#62A7EA',
          gold: '#F2EA1E',
          muted: '#64748B',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' }
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(-5deg)' },
          '50%': { transform: 'translateY(-15px) rotate(-2deg)' }
        }
      },
      animation: {
        shimmer: 'shimmer 2s infinite',
        float: 'float 6s ease-in-out infinite'
      }
    },
  },
  plugins: [],
};
export default config;


