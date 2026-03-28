import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'media',
  content: [
    './src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}',
    './public/**/*.html',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f2f6ff',
          100: '#e5eeff',
          200: '#c3d8ff',
          300: '#95b8ff',
          400: '#668fff',
          500: '#3e67f1',
          600: '#2e4fd0',
          700: '#253fa8',
          800: '#223687',
          900: '#1f316f',
        },
        surface: {
          50: '#fafaf9',
          100: '#f4f4f3',
          200: '#e8e8e6',
          300: '#d8d8d5',
          400: '#a7a8a3',
          500: '#7f807a',
          600: '#60615d',
          700: '#4d4e4a',
          800: '#30312f',
          900: '#1c1d1b',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', '"PingFang SC"', '"Hiragino Sans GB"', 'system-ui', 'sans-serif'],
        serif: ['"Noto Serif SC"', '"Source Han Serif SC"', '"Songti SC"', 'serif'],
      },
      maxWidth: {
        prose: '72ch',
      },
    },
  },
};

export default config;
