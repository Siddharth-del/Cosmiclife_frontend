/** CosmicLife design tokens. Neutrals are a warm ramp (Unslop "warm"), one copper accent. */
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#ffffff',
        raised: '#f6f2eb', // inputs, chips, image wells
        sunken: '#ede6da', // pressed / skeleton
        line: 'rgba(31, 27, 22, 0.10)',
        edge: '#8d867c', // form-control borders (3.5:1 on white)
        ink: {
          DEFAULT: '#1f1b16', // primary text
          soft: '#5e554a', // secondary text
          mute: '#6f665a', // meta and captions (>= 4.5:1 on white)
        },
        copper: {
          DEFAULT: '#8f4a1d', // accent, 6:1 against white
          deep: '#793d16',
          tint: '#f7ece3',
        },
        positive: '#15803d',
        negative: '#c62828',
      },
      fontFamily: {
        sans: ['"Instrument Sans Variable"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      fontSize: {
        // size, line-height — from the Unslop type scale
        xs: ['0.75rem', '1rem'],
        sm: ['0.875rem', '1.25rem'],
        base: ['0.9375rem', '1.375rem'],
        lg: ['1.125rem', '1.75rem'],
        xl: ['1.25rem', '1.75rem'],
        '2xl': ['1.75rem', '2rem'],
        '3xl': ['2.25rem', '2.5rem'],
        '4xl': ['3rem', '3rem'],
        '5xl': ['4rem', '4.25rem'],
      },
      borderRadius: { sm: '4px', DEFAULT: '6px', md: '8px', lg: '12px', xl: '16px' },
      boxShadow: {
        card: '0 1px 2px rgba(31, 27, 22, 0.05)',
        float: '0 8px 24px rgba(31, 27, 22, 0.08)',
      },
      transitionTimingFunction: { cosmic: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      transitionDuration: { 150: '150ms', 200: '200ms', 300: '300ms' },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fade: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideIn: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(0)' } },
        slideInRight: { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'translateX(0)' } },
        slideUp: { '0%': { transform: 'translateY(100%)' }, '100%': { transform: 'translateY(0)' } },
        pulseSoft: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.55' } },
      },
      animation: {
        rise: 'rise 200ms cubic-bezier(0.22,1,0.36,1) both',
        fade: 'fade 200ms cubic-bezier(0.22,1,0.36,1) both',
        'slide-in': 'slideIn 300ms cubic-bezier(0.22,1,0.36,1) both',
        'slide-in-right': 'slideInRight 300ms cubic-bezier(0.22,1,0.36,1) both',
        'slide-up': 'slideUp 300ms cubic-bezier(0.22,1,0.36,1) both',
        skeleton: 'pulseSoft 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
