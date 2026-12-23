/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#05070C',
          900: '#090D16',
          850: '#0E1422',
          800: '#131A2C',
          700: '#1C2640',
        },
        strike: {
          400: '#FF4757',
          500: '#E11D2E',
          600: '#C8161D',
          700: '#9B1117',
          900: '#45090D',
        },
        gold: {
          300: '#FDE047',
          400: '#FACC48',
          500: '#F5B727',
          600: '#D9960E',
        },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'Oswald', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'turf-radial':
          'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(225,29,46,0.22), transparent 60%), radial-gradient(ellipse 60% 40% at 85% 15%, rgba(245,183,39,0.12), transparent 55%)',
        'card-gloss':
          'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0) 100%)',
      },
      animation: {
        ticker: 'ticker 45s linear infinite',
        'pulse-slow': 'pulse 2.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        ticker: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
