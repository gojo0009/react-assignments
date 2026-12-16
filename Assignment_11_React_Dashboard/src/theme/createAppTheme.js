import { createTheme } from '@mui/material/styles';

export const createAppTheme = (mode = 'dark') => {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: '#6366f1',
        light: '#818cf8',
        dark: '#4f46e5'
      },
      secondary: {
        main: '#06b6d4',
        light: '#38bdf8',
        dark: '#0891b2'
      },
      success: {
        main: '#10b981'
      },
      warning: {
        main: '#f59e0b'
      },
      error: {
        main: '#f43f5e'
      },
      info: {
        main: '#3b82f6'
      },
      background: isDark
        ? {
            default: '#0b0f19',
            paper: '#111827'
          }
        : {
            default: '#f1f5f9',
            paper: '#ffffff'
          },
      text: isDark
        ? {
            primary: '#f8fafc',
            secondary: '#94a3b8'
          }
        : {
            primary: '#0f172a',
            secondary: '#475569'
          },
      divider: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.09)'
    },
    typography: {
      fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      h4: { fontWeight: 800, letterSpacing: '-0.025em' },
      h5: { fontWeight: 800, letterSpacing: '-0.02em' },
      h6: { fontWeight: 700, letterSpacing: '-0.01em' },
      button: { textTransform: 'none', fontWeight: 600 }
    },
    shape: {
      borderRadius: 12
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: isDark
              ? '1px solid rgba(255, 255, 255, 0.08)'
              : '1px solid rgba(15, 23, 42, 0.08)'
          }
        }
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            boxShadow: isDark
              ? '0 8px 24px -4px rgba(0, 0, 0, 0.35)'
              : '0 6px 20px -6px rgba(15, 23, 42, 0.08)'
          }
        }
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10
          }
        }
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 700,
            fontSize: '0.73rem',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: isDark ? '#94a3b8' : '#475569',
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.7)' : '#f8fafc'
          }
        }
      }
    }
  });
};
