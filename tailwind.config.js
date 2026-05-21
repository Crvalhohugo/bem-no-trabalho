/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // --- Paleta Bem no Trabalho ---
        // Extraída da identidade visual (logo + post de campanha)

        verde: {
          // Verde-teal escuro — texto "Bem no Trabalho", borda do círculo, títulos
          DEFAULT: '#1E6D5B',
          dark: '#175448',
          light: '#2A8570',
        },
        menta: {
          // Verde-água claro — preenchimento do círculo, fundos de cards e caixas
          DEFAULT: '#A2D0CB',
          light: '#D4EDE9',
          xlight: '#EBF7F5',
        },
        coral: {
          // Coral/pêssego — destaques, linhas do sol, textos de ênfase
          DEFAULT: '#E88B78',
          dark: '#D46E58',
          light: '#F5C5BA',
        },
        creme: {
          // Off-white quente — background principal das páginas
          DEFAULT: '#FAF7F1',
          dark: '#F0EBE2',
        },

        // Aliases semânticos para facilitar o uso nos componentes
        brand: {
          primary: '#1E6D5B',
          accent: '#E88B78',
          surface: '#D4EDE9',
          bg: '#FAF7F1',
        },
      },

      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        script: ['Dancing Script', 'cursive'],
      },

      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
    },
  },
  plugins: [],
};
