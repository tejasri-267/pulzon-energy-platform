/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pulzon: {
          dark: '#0B0F19',
          surface: '#111827',
          neon: '#84CC16',
          electric: '#06B6D4',
          silver: '#E2E8F0',
          canSilver: '#CBD5E1',
          bgLight: '#FAFAFA',
          offwhite: '#F8F9FA',
          card: '#FFFFFF',
          border: '#E5E7EB',
          // Flavours
          berry: {
            purple: '#8B5CF6',
            blue: '#38BDF8',
            bg: '#F3E8FF'
          },
          tropical: {
            yellow: '#FDE047',
            peach: '#FB923C',
            bg: '#FEF3C7'
          },
          watermelon: {
            rose: '#FB7185',
            sage: '#86EFAC',
            bg: '#FFE4E6'
          },
          guava: {
            pink: '#F472B6',
            forest: '#22C55E',
            bg: '#FDF2F8'
          },
          citrus: {
            lemon: '#FACC15',
            green: '#4ADE80',
            bg: '#FEF9C3'
          },
          original: {
            obsidian: '#18181B',
            silver: '#D1D5DB',
            neon: '#A3E635'
          }
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Plus Jakarta Sans', 'sans-serif'],
      },
      boxShadow: {
        'can': '0 25px 50px -12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0, 0, 0, 0.05)',
        'premium': '0 10px 30px -5px rgba(0, 0, 0, 0.05), 0 4px 10px -2px rgba(0, 0, 0, 0.02)',
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
}
