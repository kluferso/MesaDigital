import { createTheme } from '@mui/material/styles';

const neon = {
  cyan: '#00e5ff',
  magenta: '#ff2bd6',
  purple: '#b14dff',
  violet: '#7c3aed',
  lime: '#8bff6b',
  amber: '#ffd166',
  pink: '#ff6ec7',
  blue: '#4d7cff',
  ink: '#0a0618',
  midnight: '#120a24',
  surface: '#1a1033'
};

const gradients = {
  primary: 'linear-gradient(135deg, #7c3aed 0%, #b14dff 45%, #ff2bd6 100%)',
  secondary: 'linear-gradient(135deg, #00e5ff 0%, #4d7cff 100%)',
  aurora: 'linear-gradient(135deg, rgba(124,58,237,0.35), rgba(0,229,255,0.25), rgba(255,43,214,0.3))',
  text: 'linear-gradient(90deg, #00e5ff 0%, #b14dff 50%, #ff2bd6 100%)',
  glass: 'linear-gradient(135deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04))',
  dark: 'radial-gradient(circle at 20% 20%, rgba(177,77,255,0.25), transparent 45%), radial-gradient(circle at 80% 0%, rgba(0,229,255,0.18), transparent 40%), #0a0618',
  light: 'radial-gradient(circle at 15% 10%, rgba(177,77,255,0.16), transparent 42%), radial-gradient(circle at 90% 0%, rgba(0,229,255,0.14), transparent 38%), #f6f2ff'
};

const designSystem = {
  colors: {
    neon,
    light: {
      background: '#f6f2ff',
      surface: '#ffffff',
      text: '#1a1033',
      muted: 'rgba(26, 16, 51, 0.68)'
    },
    dark: {
      background: neon.ink,
      surface: neon.midnight,
      elevated: neon.surface,
      text: '#f5f0ff',
      muted: 'rgba(245, 240, 255, 0.72)'
    }
  },
  gradients,
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    section: 64
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    pill: 999
  },
  shadows: {
    soft: '0 8px 24px rgba(10, 6, 24, 0.16)',
    card: '0 16px 40px rgba(10, 6, 24, 0.28)',
    neon: '0 0 16px rgba(0, 229, 255, 0.35), 0 0 32px rgba(177, 77, 255, 0.25)',
    neonStrong: '0 0 20px rgba(255, 43, 214, 0.45), 0 0 48px rgba(177, 77, 255, 0.35)',
    glass: '0 8px 32px rgba(10, 6, 24, 0.28)'
  },
  blur: {
    sm: '8px',
    md: '16px',
    lg: '24px'
  },
  transitions: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    base: '250ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '400ms cubic-bezier(0.4, 0, 0.2, 1)'
  },
  animations: {
    pulse: 'neon-pulse 2.4s ease-in-out infinite',
    float: 'float 6s ease-in-out infinite',
    shimmer: 'shimmer 2.5s linear infinite',
    equalizer: 'equalizer 1.2s ease-in-out infinite',
    spin: 'spin 12s linear infinite',
    fadeIn: 'fade-in 400ms ease-out both',
    slideUp: 'slide-up 400ms ease-out both'
  }
};

const lightPalette = {
  primary: {
    main: '#7c3aed', // Neon violet
    light: '#a78bfa',
    dark: '#5b21b6',
    contrastText: '#ffffff'
  },
  secondary: {
    main: '#0097a7', // Neon teal
    light: '#4dd0e1',
    dark: '#006064',
    contrastText: '#ffffff'
  },
  info: {
    main: neon.blue,
    light: '#8aa6ff',
    dark: '#2f54d0',
    contrastText: '#ffffff'
  },
  success: {
    main: '#16a34a',
    light: '#4ade80',
    dark: '#15803d',
    contrastText: '#ffffff'
  },
  warning: {
    main: '#d97706',
    light: '#fbbf24',
    dark: '#b45309',
    contrastText: '#1a1033'
  },
  error: {
    main: '#dc2626',
    light: '#f87171',
    dark: '#b91c1c',
    contrastText: '#ffffff'
  },
  background: {
    default: '#f6f2ff',
    paper: '#ffffff',
    surface: '#f0ebff'
  },
  text: {
    primary: '#1a1033',
    secondary: 'rgba(26, 16, 51, 0.68)',
    disabled: 'rgba(26, 16, 51, 0.4)'
  },
  action: {
    active: 'rgba(26, 16, 51, 0.64)',
    hover: 'rgba(124, 58, 237, 0.08)',
    selected: 'rgba(124, 58, 237, 0.16)',
    disabled: 'rgba(26, 16, 51, 0.32)',
    disabledBackground: 'rgba(26, 16, 51, 0.08)'
  },
  divider: 'rgba(124, 58, 237, 0.16)'
};

const darkPalette = {
  primary: {
    main: neon.purple, // Neon purple
    light: '#d8b4fe',
    dark: neon.violet,
    contrastText: neon.ink
  },
  secondary: {
    main: neon.cyan, // Neon cyan
    light: '#7df9ff',
    dark: '#00a6b8',
    contrastText: neon.ink
  },
  info: {
    main: neon.blue,
    light: '#8aa6ff',
    dark: '#2f54d0',
    contrastText: neon.ink
  },
  success: {
    main: neon.lime,
    light: '#c4ffb0',
    dark: '#5fd63f',
    contrastText: neon.ink
  },
  warning: {
    main: neon.amber,
    light: '#ffe6a3',
    dark: '#e0b13a',
    contrastText: neon.ink
  },
  error: {
    main: '#ff4d6d',
    light: '#ff8fa3',
    dark: '#c9184a',
    contrastText: '#ffffff'
  },
  background: {
    default: neon.ink,
    paper: neon.midnight,
    surface: neon.surface
  },
  text: {
    primary: '#f5f0ff',
    secondary: 'rgba(245, 240, 255, 0.72)',
    disabled: 'rgba(245, 240, 255, 0.48)'
  },
  action: {
    active: '#ffffff',
    hover: 'rgba(0, 229, 255, 0.1)',
    selected: 'rgba(177, 77, 255, 0.2)',
    disabled: 'rgba(245, 240, 255, 0.32)',
    disabledBackground: 'rgba(245, 240, 255, 0.1)'
  },
  divider: 'rgba(177, 77, 255, 0.24)'
};

const createShadows = (mode) => {
  const glow = mode === 'dark' ? 'rgba(177, 77, 255, 0.28)' : 'rgba(124, 58, 237, 0.18)';
  const base = mode === 'dark' ? 'rgba(0, 0, 0, 0.6)' : 'rgba(26, 16, 51, 0.12)';

  return Array.from({ length: 25 }, (_, i) => {
    if (i === 0) return 'none';
    const y = Math.min(i, 12) * 2;
    const blur = Math.min(i, 12) * 4;
    return `0px ${y}px ${blur}px ${base}, 0 0 ${Math.min(i * 2, 24)}px ${glow}`;
  });
};

const getDesignTokens = (mode) => {
  const palette = mode === 'light' ? lightPalette : darkPalette;
  const shadows = createShadows(mode);
  const glassBackground = mode === 'dark'
    ? 'rgba(18, 10, 36, 0.68)'
    : 'rgba(255, 255, 255, 0.68)';
  const glassBorder = mode === 'dark'
    ? 'rgba(177, 77, 255, 0.24)'
    : 'rgba(124, 58, 237, 0.16)';

  return {
    palette: {
      mode,
      ...palette
    },
    spacing: 8,
    shape: {
      borderRadius: designSystem.radius.md
    },
    shadows,
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      fontWeightLight: 300,
      fontWeightRegular: 400,
      fontWeightMedium: 500,
      fontWeightBold: 700,
      h1: {
        fontSize: '2.75rem',
        fontWeight: 700,
        letterSpacing: '-0.03em',
        lineHeight: 1.12
      },
      h2: {
        fontSize: '2.125rem',
        fontWeight: 700,
        letterSpacing: '-0.02em',
        lineHeight: 1.2
      },
      h3: {
        fontSize: '1.75rem',
        fontWeight: 600,
        letterSpacing: '-0.01em'
      },
      h4: {
        fontSize: '1.5rem',
        fontWeight: 600
      },
      h5: {
        fontSize: '1.25rem',
        fontWeight: 600
      },
      h6: {
        fontSize: '1rem',
        fontWeight: 600,
        letterSpacing: '0.01em'
      },
      subtitle1: {
        fontSize: '1rem',
        fontWeight: 500,
        letterSpacing: '0.01em'
      },
      subtitle2: {
        fontSize: '0.875rem',
        fontWeight: 500
      },
      body1: {
        fontSize: '1rem',
        lineHeight: 1.5
      },
      body2: {
        fontSize: '0.875rem',
        lineHeight: 1.43
      },
      button: {
        fontWeight: 600,
        textTransform: 'none',
        letterSpacing: '0.01em'
      },
      caption: {
        fontSize: '0.75rem',
        lineHeight: 1.4,
        letterSpacing: '0.02em'
      },
      overline: {
        fontSize: '0.75rem',
        fontWeight: 600,
        letterSpacing: '0.12em',
        textTransform: 'uppercase'
      }
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: designSystem.radius.sm,
            padding: '8px 18px',
            boxShadow: 'none',
            transition: `transform ${designSystem.transitions.fast}, box-shadow ${designSystem.transitions.base}, background-color ${designSystem.transitions.base}`,
            '&:hover': {
              boxShadow: designSystem.shadows.neon,
              transform: 'translateY(-1px)'
            },
            '&:active': {
              transform: 'translateY(0)'
            }
          },
          containedPrimary: {
            background: gradients.primary,
            color: '#ffffff'
          },
          containedSecondary: {
            background: gradients.secondary,
            color: neon.ink
          },
          outlined: {
            borderColor: mode === 'dark' ? 'rgba(0, 229, 255, 0.48)' : 'rgba(124, 58, 237, 0.48)',
            '&:hover': {
              borderColor: mode === 'dark' ? neon.cyan : neon.violet,
              backgroundColor: mode === 'dark' ? 'rgba(0, 229, 255, 0.08)' : 'rgba(124, 58, 237, 0.06)'
            }
          }
        }
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: `1px solid ${glassBorder}`,
            boxShadow: shadows[mode === 'dark' ? 6 : 4]
          }
        }
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: 'none',
            backdropFilter: `blur(${designSystem.blur.md})`,
            WebkitBackdropFilter: `blur(${designSystem.blur.md})`,
            borderBottom: `1px solid ${glassBorder}`,
            backgroundColor: glassBackground,
            color: palette.text.primary
          }
        }
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: designSystem.radius.lg,
            overflow: 'hidden',
            backgroundColor: glassBackground,
            backdropFilter: `blur(${designSystem.blur.lg})`,
            WebkitBackdropFilter: `blur(${designSystem.blur.lg})`,
            border: `1px solid ${glassBorder}`,
            boxShadow: designSystem.shadows.glass
          }
        }
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: designSystem.radius.lg,
            backgroundColor: glassBackground,
            backdropFilter: `blur(${designSystem.blur.lg})`,
            WebkitBackdropFilter: `blur(${designSystem.blur.lg})`,
            border: `1px solid ${glassBorder}`
          }
        }
      },
      MuiSlider: {
        styleOverrides: {
          root: {
            height: 6
          },
          thumb: {
            width: 16,
            height: 16,
            '&:hover, &.Mui-focusVisible': {
              boxShadow: designSystem.shadows.neon
            }
          },
          track: {
            border: 'none',
            background: gradients.secondary
          },
          rail: {
            opacity: 0.3
          }
        }
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: designSystem.radius.pill,
            fontWeight: 600,
            letterSpacing: '0.01em'
          }
        }
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: designSystem.radius.md,
            transition: `box-shadow ${designSystem.transitions.base}, background-color ${designSystem.transitions.base}`,
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: mode === 'dark' ? 'rgba(0, 229, 255, 0.6)' : 'rgba(124, 58, 237, 0.5)'
            },
            '&.Mui-focused': {
              boxShadow: designSystem.shadows.neon
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: palette.primary.main
            }
          }
        }
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            borderRadius: designSystem.radius.sm,
            backgroundColor: mode === 'dark' ? 'rgba(18, 10, 36, 0.94)' : 'rgba(26, 16, 51, 0.92)',
            border: `1px solid ${glassBorder}`,
            backdropFilter: `blur(${designSystem.blur.sm})`,
            WebkitBackdropFilter: `blur(${designSystem.blur.sm})`,
            fontSize: '0.75rem'
          }
        }
      },
      MuiCssBaseline: {
        styleOverrides: `
          @keyframes pulse {
            0% { box-shadow: 0 0 0 0 rgba(211, 47, 47, 0.4); }
            70% { box-shadow: 0 0 0 15px rgba(211, 47, 47, 0); }
            100% { box-shadow: 0 0 0 0 rgba(211, 47, 47, 0); }
          }

          @keyframes neon-pulse {
            0%, 100% { box-shadow: 0 0 12px rgba(0, 229, 255, 0.35), 0 0 24px rgba(177, 77, 255, 0.25); }
            50% { box-shadow: 0 0 20px rgba(0, 229, 255, 0.55), 0 0 40px rgba(255, 43, 214, 0.35); }
          }

          @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
          }

          @keyframes shimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }

          @keyframes equalizer {
            0%, 100% { transform: scaleY(0.35); }
            50% { transform: scaleY(1); }
          }

          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          @keyframes slide-up {
            from { opacity: 0; transform: translateY(12px); }
            to { opacity: 1; transform: translateY(0); }
          }

          body {
            background: ${gradients[mode]};
            background-attachment: fixed;
            color: ${palette.text.primary};
          }

          ::selection {
            background: rgba(0, 229, 255, 0.3);
            color: #ffffff;
          }
        `
      }
    }
  };
};

const theme = createTheme(getDesignTokens('dark')); // Default to dark mode

export { getDesignTokens, designSystem, gradients, neon };
export default theme;
