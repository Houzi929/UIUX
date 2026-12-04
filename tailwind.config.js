/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // 语义色统一走 CSS 变量：切换暗色 / 亮色只需改 src/index.css 的 :root 变量
      colors: {
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        accent: '#E23A2E',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        mist: 'rgb(var(--c-mist) / <alpha-value>)',
        fog: 'rgb(var(--c-fog) / <alpha-value>)',
        subtle: 'rgb(var(--c-subtle) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        hairline: 'rgb(var(--c-hairline) / <alpha-value>)',
      },
      fontFamily: {
        sans: [
          'PingFang SC',
          'HarmonyOS Sans SC',
          'Microsoft YaHei',
          'Helvetica Neue',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
        mono: ['SFMono-Regular', 'JetBrains Mono', 'Menlo', 'Consolas', 'monospace'],
      },
      fontSize: {
        display: ['clamp(2.75rem, 7vw, 5.5rem)', { lineHeight: '1.02', letterSpacing: '-0.03em' }],
        headline: ['clamp(2rem, 4.4vw, 3.5rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        title: ['clamp(1.375rem, 2.2vw, 1.875rem)', { lineHeight: '1.25', letterSpacing: '-0.01em' }],
        lead: ['clamp(1rem, 1.4vw, 1.25rem)', { lineHeight: '1.75' }],
        label: ['0.6875rem', { lineHeight: '1.2', letterSpacing: '0.18em' }],
      },
      spacing: {
        gutter: 'clamp(1.25rem, 5vw, 5rem)',
        section: 'clamp(4.5rem, 10vw, 9rem)',
      },
      borderRadius: {
        card: '1.75rem',
        panel: '1.25rem',
        apple: '1.75rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(17,17,17,0.04), 0 12px 40px -24px rgba(17,17,17,0.18)',
        lift: '0 1px 2px rgba(17,17,17,0.05), 0 28px 60px -32px rgba(17,17,17,0.28)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        'rise-in': {
          '0%': { opacity: '0', transform: 'translate3d(0, 24px, 0)' },
          '100%': { opacity: '1', transform: 'translate3d(0, 0, 0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'scroll-hint': {
          '0%': { transform: 'translateY(-40%)', opacity: '0' },
          '40%': { opacity: '1' },
          '100%': { transform: 'translateY(140%)', opacity: '0' },
        },
        bob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(3px)' },
        },
        // 下滑指引闪动：整行透明度呼吸，提示「可以往下滑」但不刺眼
        'hint-blink': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.3' },
        },
      },
      animation: {
        'rise-in': 'rise-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'fade-in': 'fade-in 0.8s ease forwards',
        'scale-in': 'scale-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'scroll-hint': 'scroll-hint 2.2s ease-in-out infinite',
        bob: 'bob 1.8s ease-in-out infinite',
        'hint-blink': 'hint-blink 2.2s ease-in-out infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
