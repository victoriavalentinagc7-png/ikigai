import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: '#1B263B',
        pinky: '#F48FB1',
        'dull-blue': '#415A77',
        'dull-gray': '#778DA9',
        'washed-blue': '#A9BCD0',
        'light-gray': '#F0F4F8',
        'vibrant-pink': '#FF4D8D',
        'warm-orange': '#FF8A5B',
        'electric-blue': '#3A86FF',
      },
      fontFamily: {
        display: ['var(--font-rubik)', 'sans-serif'],
        sporty: [
          'Crossfit',
          'var(--font-chakra)',
          'var(--font-barlow)',
          'sans-serif',
        ],
        script: [
          '"Edwardian Script ITC"',
          'var(--font-great-vibes)',
          'cursive',
        ],
        sans: [
          '"Han Sans"',
          'var(--font-jakarta)',
          'var(--font-noto-kr)',
          'sans-serif',
        ],
      },
      boxShadow: {
        photocard: '0 10px 25px -5px rgba(27, 38, 59, 0.14), 0 4px 10px -4px rgba(244, 143, 177, 0.25)',
        sticker: '3px 4px 0px #1B263B',
        'sticker-pink': '3px 4px 0px #FF4D8D',
      },
      backgroundImage: {
        'dots-light':
          'radial-gradient(rgba(65, 90, 119, 0.16) 1.25px, transparent 1.25px)',
        'dots-pink':
          'radial-gradient(rgba(244, 143, 177, 0.35) 1.5px, transparent 1.5px)',
        'holo-sheen':
          'linear-gradient(125deg, rgba(255,255,255,0) 20%, rgba(244,143,177,0.22) 42%, rgba(58,134,255,0.22) 55%, rgba(255,138,91,0.18) 68%, rgba(255,255,255,0) 85%)',
      },
      backgroundSize: {
        'dots-sm': '14px 14px',
        'dots-md': '20px 20px',
      },
      keyframes: {
        sparklePulse: {
          '0%, 100%': { transform: 'scale(1) rotate(0deg)', opacity: '0.85' },
          '50%': { transform: 'scale(1.18) rotate(12deg)', opacity: '1' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        sparkle: 'sparklePulse 2.6s ease-in-out infinite',
        'float-slow': 'floatSlow 3.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
