tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Schibsted Grotesk"', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#123A91',
          dark: '#0B245C',
          deep: '#07173D',
          light: '#1B4CB8',
          tint: '#EEF3FC',
        },
        accent: {
          DEFAULT: '#F20B1C',
          dark: '#C90816',
          tint: '#FDE8EA',
        },
        'on-primary': {
          DEFAULT: '#FFFFFF',
          muted: 'rgba(255, 255, 255, 0.80)',
          faint: 'rgba(255, 255, 255, 0.52)',
        },
        background: '#FFFFFF',
        'surface-muted': '#F4F7FC',
        sand: {
          DEFAULT: '#F4F7FC',
          deep: '#E8EEF8',
        },
        ink: {
          DEFAULT: '#0B1F4D',
          muted: 'rgba(18, 58, 145, 0.72)',
          faint: 'rgba(18, 58, 145, 0.56)',
        },
        border: 'rgba(18, 58, 145, 0.14)',
        margin: 'rgba(18, 58, 145, 0.25)',
        scrim: '#0B1F4D',
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
      },
    },
  },
};
