import { createTheme } from '@mui/material/styles';

const MAROON = '#6B1315';
const INK = '#161513';
const CANVAS = '#F7F6F3';

// A refined, modern admin surface: light canvas, hairline borders, restrained shadows.
export const adminTheme = createTheme({
  palette: {
    primary: { main: MAROON, light: '#9c3638', dark: '#450d0f', contrastText: '#fff' },
    secondary: { main: '#B8860B', light: '#F4C811', dark: '#8a6508', contrastText: '#fff' },
    background: { default: CANVAS, paper: '#fff' },
    text: { primary: INK, secondary: '#6B6864' },
    divider: 'rgba(22,21,19,0.08)',
    success: { main: '#1B7A4B' },
    warning: { main: '#B7791F' },
    error: { main: '#C0392B' },
    info: { main: '#2C5AA0' },
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    h4: { fontWeight: 800, letterSpacing: '-0.02em' },
    h5: { fontWeight: 800, letterSpacing: '-0.02em' },
    h6: { fontWeight: 700, letterSpacing: '-0.01em' },
    subtitle1: { fontWeight: 700 },
    subtitle2: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: 0 },
    overline: { fontWeight: 700, letterSpacing: '0.14em' },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        // Pin light appearance so OS/browser forced-dark-mode can't auto-invert form
        // controls (native <select>/<input> UA styling) into white-on-white text.
        ':root': { colorScheme: 'light' },
        '::-webkit-scrollbar': { width: 8, height: 8 },
        '::-webkit-scrollbar-thumb': { background: 'rgba(22,21,19,0.18)', borderRadius: 8 },
        '::-webkit-scrollbar-thumb:hover': { background: 'rgba(22,21,19,0.3)' },
      },
    },
    MuiSelect: {
      styleOverrides: {
        select: { color: INK, backgroundColor: '#fff' },
        icon: { color: '#8A8681' },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: { color: INK, fontSize: '0.9rem' },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        input: { color: INK },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 600, padding: '8px 18px' },
        containedPrimary: { '&:hover': { background: '#850e10' } },
        outlined: { borderColor: 'rgba(22,21,19,0.16)', color: INK, '&:hover': { borderColor: MAROON, background: 'rgba(107,19,21,0.04)' } },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
        elevation1: { boxShadow: '0 1px 2px rgba(22,21,19,0.04), 0 1px 3px rgba(22,21,19,0.03)' },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: 14,
          border: '1px solid rgba(22,21,19,0.08)',
          boxShadow: '0 1px 2px rgba(22,21,19,0.03)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 7 },
        sizeSmall: { height: 22, fontSize: '0.72rem' },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: 'rgba(22,21,19,0.06)', fontSize: '0.86rem' },
        head: {
          fontWeight: 700,
          fontSize: '0.72rem',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: '#8A8681',
          background: '#FBFAF8',
        },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small' },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(107,19,21,0.5)' },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: MAROON },
          },
        },
      },
    },
    MuiTab: { styleOverrides: { root: { fontWeight: 600, textTransform: 'none', minHeight: 44 } } },
    MuiTabs: { styleOverrides: { indicator: { backgroundColor: MAROON, height: 2.5, borderRadius: 3 } } },
    MuiAppBar: { styleOverrides: { root: { boxShadow: 'none' } } },
  },
});
