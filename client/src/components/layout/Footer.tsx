import { Box, Container, Grid, Typography, Link as MuiLink, Divider, Stack } from '@mui/material';
import { Link } from 'react-router-dom';

const QUICK_LINKS = [
  { label: 'Our Menu', to: '/menu' },
  { label: 'Reserve a Table', to: '/reservations/new' },
  { label: 'Banquet Halls', to: '/banquet' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

const ACCOUNT_LINKS = [
  { label: 'Sign In', to: '/auth/login' },
  { label: 'My Orders', to: '/orders' },
  { label: 'My Reservations', to: '/reservations' },
  { label: 'Loyalty Points', to: '/account/loyalty' },
  { label: 'My Profile', to: '/account/profile' },
];

const HOURS = [
  { days: 'Mon – Thu', time: '11 AM – 3 PM, 6 PM – 11 PM' },
  { days: 'Fri – Sun', time: '11 AM – 11 PM' },
  { days: 'Public Holidays', time: '12 PM – 10 PM' },
];

export default function Footer() {
  return (
    <Box component="footer" sx={{ bgcolor: '#111111', color: '#ccc', pt: { xs: 7, md: 9 }, pb: 0 }}>
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 4, md: 6 }}>
          {/* Brand */}
          <Grid item xs={12} md={4}>
            <Typography
              sx={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontWeight: 800,
                fontSize: '1.8rem',
                color: '#F4C811',
                letterSpacing: '0.04em',
                mb: 0.5,
              }}
            >
              Saaradhi
            </Typography>
            <Typography
              sx={{
                fontSize: '0.62rem',
                color: 'rgba(255,255,255,0.35)',
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                mb: 2.5,
              }}
            >
              Restaurant &amp; Banquets · Est. 1999
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)', lineHeight: 1.85, maxWidth: 300 }}>
              Bringing authentic Andhra cuisine and timeless hospitality to Hyderabad for over two decades.
              From sizzling starters to grand banquets — every meal is a celebration.
            </Typography>
            <Box sx={{ mt: 3, display: 'flex', gap: 1 }}>
              {['FB', 'IG', 'YT'].map((social) => (
                <Box
                  key={social}
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    border: '1px solid rgba(255,255,255,0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    fontSize: '0.65rem',
                    fontWeight: 700,
                    color: 'rgba(255,255,255,0.45)',
                    letterSpacing: '0.05em',
                    transition: 'all 0.2s',
                    '&:hover': {
                      border: '1px solid #F4C811',
                      color: '#F4C811',
                    },
                  }}
                >
                  {social}
                </Box>
              ))}
            </Box>
          </Grid>

          {/* Quick Links */}
          <Grid item xs={6} sm={4} md={2}>
            <Typography
              sx={{
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.35)',
                mb: 2,
              }}
            >
              Navigate
            </Typography>
            <Stack spacing={1.2}>
              {QUICK_LINKS.map(({ label, to }) => (
                <MuiLink
                  key={to}
                  component={Link}
                  to={to}
                  sx={{
                    color: 'rgba(255,255,255,0.55)',
                    fontSize: '0.87rem',
                    fontWeight: 400,
                    display: 'block',
                    transition: 'color 0.18s, padding-left 0.18s',
                    '&:hover': { color: '#F4C811', paddingLeft: '4px' },
                  }}
                >
                  {label}
                </MuiLink>
              ))}
            </Stack>
          </Grid>

          {/* Account Links */}
          <Grid item xs={6} sm={4} md={2}>
            <Typography
              sx={{
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.35)',
                mb: 2,
              }}
            >
              Account
            </Typography>
            <Stack spacing={1.2}>
              {ACCOUNT_LINKS.map(({ label, to }) => (
                <MuiLink
                  key={to}
                  component={Link}
                  to={to}
                  sx={{
                    color: 'rgba(255,255,255,0.55)',
                    fontSize: '0.87rem',
                    fontWeight: 400,
                    display: 'block',
                    transition: 'color 0.18s, padding-left 0.18s',
                    '&:hover': { color: '#F4C811', paddingLeft: '4px' },
                  }}
                >
                  {label}
                </MuiLink>
              ))}
            </Stack>
          </Grid>

          {/* Hours + Contact */}
          <Grid item xs={12} sm={4} md={4}>
            <Typography
              sx={{
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.35)',
                mb: 2,
              }}
            >
              Opening Hours
            </Typography>
            <Stack spacing={1.2} mb={3.5}>
              {HOURS.map(({ days, time }) => (
                <Box key={days}>
                  <Typography sx={{ fontSize: '0.82rem', color: '#fff', fontWeight: 600 }}>{days}</Typography>
                  <Typography sx={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.45)' }}>{time}</Typography>
                </Box>
              ))}
            </Stack>
            <Typography
              sx={{
                fontSize: '0.7rem',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.35)',
                mb: 1.5,
              }}
            >
              Contact
            </Typography>
            <Stack spacing={0.8}>
              <Typography sx={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.55)' }}>+91 90000 00000</Typography>
              <Typography sx={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.55)' }}>hello@saaradhi.in</Typography>
              <Typography sx={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.4)', lineHeight: 1.5 }}>
                123 Restaurant Road, Jubilee Hills,<br />Hyderabad, Telangana — 500033
              </Typography>
            </Stack>
          </Grid>
        </Grid>

        {/* Divider */}
        <Box sx={{ mt: 7, mb: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ flex: 1, height: '1px', bgcolor: 'rgba(255,255,255,0.07)' }} />
            <Box
              sx={{
                width: 6,
                height: 6,
                bgcolor: '#F4C811',
                transform: 'rotate(45deg)',
                opacity: 0.5,
                flexShrink: 0,
              }}
            />
            <Box sx={{ flex: 1, height: '1px', bgcolor: 'rgba(255,255,255,0.07)' }} />
          </Box>
          <Box
            sx={{
              py: 3,
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Typography sx={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.25)' }}>
              &copy; {new Date().getFullYear()} Saaradhi Restaurant &amp; Banquets. All rights reserved.
            </Typography>
            <Stack direction="row" spacing={2.5}>
              {['Privacy Policy', 'Terms of Service', 'Sitemap'].map((item) => (
                <Typography
                  key={item}
                  sx={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.25)', cursor: 'pointer', '&:hover': { color: 'rgba(255,255,255,0.5)' } }}
                >
                  {item}
                </Typography>
              ))}
            </Stack>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
