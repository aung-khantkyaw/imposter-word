export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Inter', 'ui-sans-serif', 'system-ui']
      },
      colors: {
        void: '#070912',
        panel: '#101423',
        haze: '#1B2134',
        toxic: '#BA4CFF',
        volt: '#24D9FF',
        acid: '#B7FF45'
      },
      boxShadow: {
        neon: '0 0 28px rgba(36, 217, 255, 0.24), 0 0 42px rgba(186, 76, 255, 0.18)'
      }
    }
  },
  plugins: []
};
