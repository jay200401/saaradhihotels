import {
  AppBar, Toolbar, Typography, Button, IconButton, Badge, Box,
  Drawer, List, ListItem, ListItemButton, ListItemText, Divider,
  Avatar, Menu, MenuItem,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/auth';
import { useCartStore } from '../../store/cart';
import { useWishlist } from '../../hooks/useWishlist';
import { authApi } from '../../api/auth';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Menu', to: '/menu' },
  { label: 'Reserve', to: '/reservations/new' },
  { label: 'Banquet', to: '/banquet' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const items = useCartStore((s) => s.items);
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const { items: wishlistItems } = useWishlist();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handler, { passive: true });
    handler();
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const handleLogout = async () => {
    await authApi.logout();
    logout();
    setAnchorEl(null);
    navigate('/');
  };

  const transparent = isHome && !scrolled;

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: transparent ? 'transparent' : '#6B1315',
          backdropFilter: transparent ? 'none' : 'none',
          boxShadow: scrolled ? '0 2px 24px rgba(0,0,0,0.22)' : 'none',
          borderBottom: transparent ? 'none' : '1px solid rgba(255,255,255,0.06)',
          transition: 'background-color 0.3s ease, box-shadow 0.3s ease',
          zIndex: 1200,
          borderRadius: 0,
          width: '100%',
          left: 0,
          right: 0,
        }}
      >
        <Toolbar sx={{ py: 0.5, px: { xs: 2, md: 4 }, minHeight: { xs: 56, sm: 64 } }}>
          {/* Logo */}
          <Box
            component={Link}
            to="/"
            sx={{ display: 'flex', flexDirection: 'column', textDecoration: 'none', flexGrow: 1, lineHeight: 1 }}
          >
            <Typography
              sx={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontWeight: 800,
                fontSize: { xs: '1.35rem', md: '1.5rem' },
                color: '#F4C811',
                letterSpacing: '0.04em',
                lineHeight: 1.1,
              }}
            >
              Saaradhi
            </Typography>
            <Typography
              sx={{
                fontSize: '0.58rem',
                color: 'rgba(255,255,255,0.5)',
                letterSpacing: '0.24em',
                textTransform: 'uppercase',
                fontWeight: 500,
                display: { xs: 'none', sm: 'block' },
                mt: '1px',
              }}
            >
              Restaurant &amp; Banquets
            </Typography>
          </Box>

          {/* Desktop Nav */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 0, alignItems: 'center' }}>
            {NAV_LINKS.map((l) => {
              const active = location.pathname === l.to || (l.to !== '/' && location.pathname.startsWith(l.to));
              return (
                <Button
                  key={l.to}
                  component={Link}
                  to={l.to}
                  disableRipple
                  sx={{
                    color: active ? '#F4C811' : '#fff',
                    fontSize: '0.84rem',
                    fontWeight: active ? 600 : 400,
                    px: 1.8,
                    py: 1,
                    minWidth: 0,
                    position: 'relative',
                    overflow: 'visible',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      bottom: 2,
                      left: '18%',
                      right: '18%',
                      height: '1.5px',
                      bgcolor: '#F4C811',
                      borderRadius: 2,
                      transform: active ? 'scaleX(1)' : 'scaleX(0)',
                      transition: 'transform 0.2s ease',
                    },
                    '&:hover': { bgcolor: 'transparent', color: '#F4C811' },
                    '&:hover::after': { transform: 'scaleX(1)' },
                  }}
                >
                  {l.label}
                </Button>
              );
            })}

            {/* Wishlist */}
            <IconButton
              component={Link}
              to="/wishlist"
              sx={{ ml: 0.5, color: '#fff', '&:hover': { color: '#F4C811', bgcolor: 'transparent' } }}
            >
              <Badge
                badgeContent={wishlistItems.length}
                sx={{ '& .MuiBadge-badge': { bgcolor: '#F4C811', color: '#1C1C1C', fontWeight: 800, fontSize: '0.65rem', minWidth: 18, height: 18 } }}
              >
                <FavoriteBorderRoundedIcon sx={{ fontSize: '1.2rem' }} />
              </Badge>
            </IconButton>

            {/* Cart */}
            <IconButton
              component={Link}
              to="/cart"
              sx={{ ml: 0.5, color: '#fff', '&:hover': { color: '#F4C811', bgcolor: 'transparent' } }}
            >
              <Badge
                badgeContent={cartCount}
                sx={{ '& .MuiBadge-badge': { bgcolor: '#F4C811', color: '#1C1C1C', fontWeight: 800, fontSize: '0.65rem', minWidth: 18, height: 18 } }}
              >
                <ShoppingCartIcon sx={{ fontSize: '1.25rem' }} />
              </Badge>
            </IconButton>

            {/* Auth */}
            {user ? (
              <>
                <Avatar
                  sx={{
                    bgcolor: '#F4C811',
                    color: '#1C1C1C',
                    cursor: 'pointer',
                    width: 34,
                    height: 34,
                    fontSize: '0.82rem',
                    fontWeight: 800,
                    ml: 1.5,
                    border: '2px solid rgba(255,255,255,0.18)',
                    transition: 'border-color 0.2s',
                    '&:hover': { borderColor: '#F4C811' },
                  }}
                  onClick={(e) => setAnchorEl(e.currentTarget)}
                >
                  {user.name[0].toUpperCase()}
                </Avatar>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={() => setAnchorEl(null)}
                  PaperProps={{
                    sx: {
                      mt: 1.5,
                      minWidth: 200,
                      borderRadius: 2,
                      boxShadow: '0 8px 36px rgba(0,0,0,0.14)',
                      border: '1px solid rgba(0,0,0,0.06)',
                    },
                  }}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                >
                  <Box sx={{ px: 2.5, py: 1.5, borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
                    <Typography variant="subtitle2" fontWeight={700} color="text.primary">{user.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{user.email}</Typography>
                  </Box>
                  {[
                    { label: 'My Profile', to: '/account/profile' },
                    { label: 'My Orders', to: '/orders' },
                    { label: 'Reservations', to: '/reservations' },
                    { label: 'Wishlist', to: '/wishlist' },
                    { label: 'Loyalty Points', to: '/account/loyalty' },
                  ].map((item) => (
                    <MenuItem
                      key={item.to}
                      component={Link}
                      to={item.to}
                      onClick={() => setAnchorEl(null)}
                      sx={{ fontSize: '0.88rem', py: 1 }}
                    >
                      {item.label}
                    </MenuItem>
                  ))}
                  <Divider />
                  <MenuItem
                    onClick={handleLogout}
                    sx={{ fontSize: '0.88rem', py: 1, color: '#6B1315', fontWeight: 600 }}
                  >
                    Sign Out
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Button
                component={Link}
                to="/auth/login"
                startIcon={<PersonOutlinedIcon sx={{ fontSize: '1.1rem !important' }} />}
                sx={{
                  ml: 1.5,
                  color: '#fff',
                  border: '1.5px solid rgba(255,255,255,0.35)',
                  borderRadius: 4,
                  fontSize: '0.82rem',
                  py: 0.7,
                  px: 2,
                  '&:hover': { border: '1.5px solid #F4C811', color: '#F4C811', bgcolor: 'transparent' },
                }}
              >
                Sign In
              </Button>
            )}
          </Box>

          {/* Mobile — cart/orders/account live in the bottom tab bar, keep this minimal */}
          <Box sx={{ display: { xs: 'flex', md: 'none' }, gap: 0.5, alignItems: 'center' }}>
            <IconButton component={Link} to="/wishlist" sx={{ color: '#fff' }}>
              <Badge
                badgeContent={wishlistItems.length}
                sx={{ '& .MuiBadge-badge': { bgcolor: '#F4C811', color: '#1C1C1C', fontWeight: 800, fontSize: '0.65rem' } }}
              >
                <FavoriteBorderRoundedIcon fontSize="small" />
              </Badge>
            </IconButton>
            <IconButton onClick={() => setDrawerOpen(true)} sx={{ color: '#fff' }}>
              <MenuIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: {
            width: '75vw',
            maxWidth: 300,
            bgcolor: '#1C1C1C',
            color: '#fff',
          },
        }}
      >
        <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography
            sx={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontWeight: 800,
              fontSize: '1.4rem',
              color: '#F4C811',
              letterSpacing: '0.04em',
            }}
          >
            Saaradhi
          </Typography>
          <IconButton onClick={() => setDrawerOpen(false)} sx={{ color: 'rgba(255,255,255,0.6)', '&:hover': { color: '#fff' } }}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
        <List sx={{ py: 1.5, px: 1 }}>
          {NAV_LINKS.map((l) => (
            <ListItem key={l.to} disablePadding>
              <ListItemButton
                component={Link}
                to={l.to}
                onClick={() => setDrawerOpen(false)}
                sx={{
                  borderRadius: 2,
                  py: 1.2,
                  px: 2,
                  mb: 0.5,
                  '&:hover': { bgcolor: 'rgba(244,200,17,0.08)' },
                }}
              >
                <ListItemText
                  primary={l.label}
                  primaryTypographyProps={{ fontWeight: 500, fontSize: '0.95rem', color: '#fff' }}
                />
              </ListItemButton>
            </ListItem>
          ))}
          <Divider sx={{ my: 1.5, borderColor: 'rgba(255,255,255,0.08)' }} />
          {user ? (
            <>
              <ListItem disablePadding>
                <ListItemButton
                  component={Link}
                  to="/account/profile"
                  onClick={() => setDrawerOpen(false)}
                  sx={{ borderRadius: 2, py: 1.2, px: 2 }}
                >
                  <ListItemText
                    primary="My Account"
                    primaryTypographyProps={{ fontWeight: 700, fontSize: '0.95rem', color: '#F4C811' }}
                  />
                </ListItemButton>
              </ListItem>
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => { setDrawerOpen(false); handleLogout(); }}
                  sx={{ borderRadius: 2, py: 1.2, px: 2, '&:hover': { bgcolor: 'rgba(255,255,255,0.05)' } }}
                >
                  <ListItemText
                    primary="Sign Out"
                    primaryTypographyProps={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.88rem' }}
                  />
                </ListItemButton>
              </ListItem>
            </>
          ) : (
            <Box sx={{ px: 2, pt: 1 }}>
              <Button
                fullWidth
                component={Link}
                to="/auth/login"
                onClick={() => setDrawerOpen(false)}
                variant="contained"
                sx={{
                  bgcolor: '#F4C811',
                  color: '#1C1C1C',
                  fontWeight: 700,
                  borderRadius: 2,
                  '&:hover': { bgcolor: '#c9a00a' },
                }}
              >
                Sign In
              </Button>
            </Box>
          )}
        </List>
      </Drawer>
    </>
  );
}
