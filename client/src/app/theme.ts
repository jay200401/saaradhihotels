import { createTheme } from '@mui/material/styles';

const MAROON = '#6B1315';
const MAROON_DARK = '#450d0f';
const MAROON_LIGHT = '#9c3638';
const GOLD = '#F4C811';
const GOLD_DARK = '#c9a00a';
const DARK = '#1C1C1C';
const CREAM = '#FFF8F0';

declare module '@mui/material/styles' {
  interface Palette {
    brand: { main: string; gold: string; cream: string; dark: string };
  }
  interface PaletteOptions {
    brand?: { main: string; gold: string; cream: string; dark: string };
  }
}

export const theme = createTheme({
  palette: {
    primary: { main: MAROON, light: MAROON_LIGHT, dark: MAROON_DARK, contrastText: '#fff' },
    secondary: { main: GOLD, light: '#f7d55c', dark: GOLD_DARK, contrastText: DARK },
    brand: { main: MAROON, gold: GOLD, cream: CREAM, dark: DARK },
    background: { default: '#FDFBF7', paper: '#ffffff' },
    text: { primary: DARK, secondary: '#5A5A5A' },
    divider: 'rgba(0,0,0,0.08)',
  },
  typography: {
    fontFamily: '"DM Sans", system-ui, -apple-system, sans-serif',
    h1: {
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      lineHeight: 1.12,
    },
    h2: {
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 700,
      letterSpacing: '-0.015em',
      lineHeight: 1.18,
    },
    h3: {
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    h4: {
      fontFamily: '"Playfair Display", Georgia, serif',
      fontWeight: 600,
      lineHeight: 1.3,
    },
    h5: { fontWeight: 700, lineHeight: 1.4 },
    h6: { fontWeight: 700, lineHeight: 1.4 },
    subtitle1: { fontWeight: 600, letterSpacing: '-0.01em' },
    subtitle2: { fontWeight: 600 },
    body1: { lineHeight: 1.75 },
    body2: { lineHeight: 1.7, fontSize: '0.9rem' },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: '0.03em' },
    overline: { fontWeight: 700, letterSpacing: '0.22em', fontSize: '0.7rem' },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        '::selection': { background: GOLD, color: DARK },
        '::-webkit-scrollbar': { width: 6 },
        '::-webkit-scrollbar-track': { background: '#f0f0f0' },
        '::-webkit-scrollbar-thumb': { background: MAROON, borderRadius: 3 },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 4,
          padding: '10px 28px',
          fontSize: '0.88rem',
          letterSpacing: '0.04em',
          transition: 'all 0.22s ease',
        },
        containedPrimary: {
          background: MAROON,
          '&:hover': {
            background: '#850e10',
            transform: 'translateY(-1px)',
            boxShadow: '0 8px 24px rgba(107,19,21,0.28)',
          },
          '&:active': { transform: 'translateY(0)' },
        },
        containedSecondary: {
          background: GOLD,
          color: DARK,
          '&:hover': {
            background: GOLD_DARK,
            transform: 'translateY(-1px)',
            boxShadow: '0 8px 24px rgba(244,200,17,0.3)',
          },
          '&:active': { transform: 'translateY(0)' },
        },
        outlinedPrimary: {
          borderColor: MAROON,
          borderWidth: '1.5px',
          '&:hover': { borderWidth: '1.5px', background: 'rgba(107,19,21,0.05)' },
        },
        outlinedSecondary: {
          borderColor: GOLD,
          borderWidth: '1.5px',
          color: DARK,
          '&:hover': { borderWidth: '1.5px', background: 'rgba(244,200,17,0.05)' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 16px rgba(0,0,0,0.07)',
          transition: 'box-shadow 0.28s ease, transform 0.28s ease',
          '&:hover': {
            boxShadow: '0 12px 40px rgba(107,19,21,0.13)',
            transform: 'translateY(-4px)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: 12 },
        elevation1: { boxShadow: '0 2px 16px rgba(0,0,0,0.07)' },
        elevation2: { boxShadow: '0 4px 24px rgba(0,0,0,0.09)' },
        elevation4: { boxShadow: '0 8px 32px rgba(0,0,0,0.1)' },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, fontSize: '0.75rem', borderRadius: 4 },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 6,
            backgroundColor: '#fff',
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: MAROON },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: MAROON, borderWidth: '1.5px' },
          },
          '& .MuiInputLabel-root.Mui-focused': { color: MAROON },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: { fontWeight: 600, textTransform: 'none', fontSize: '0.9rem', '&.Mui-selected': { color: MAROON } },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: { backgroundColor: MAROON, height: 3, borderRadius: '3px 3px 0 0' },
      },
    },
    MuiLink: { styleOverrides: { root: { textDecoration: 'none' } } },
    MuiAppBar: { styleOverrides: { root: { boxShadow: 'none' } } },
    MuiDivider: { styleOverrides: { root: { borderColor: 'rgba(0,0,0,0.07)' } } },
  },
});
