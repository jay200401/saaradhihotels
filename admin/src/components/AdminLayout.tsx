import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  AppBar, Toolbar, Typography, IconButton, Avatar, Menu, MenuItem, Divider,
  useTheme, useMediaQuery, Tooltip,
} from '@mui/material';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import RestaurantMenuOutlinedIcon from '@mui/icons-material/RestaurantMenuOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import SoupKitchenOutlinedIcon from '@mui/icons-material/SoupKitchenOutlined';
import EventSeatOutlinedIcon from '@mui/icons-material/EventSeatOutlined';
import TableRestaurantOutlinedIcon from '@mui/icons-material/TableRestaurantOutlined';
import CelebrationOutlinedIcon from '@mui/icons-material/CelebrationOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import StarBorderOutlinedIcon from '@mui/icons-material/StarBorderOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuthStore, hasRole } from '../store/auth';
import { useNotificationsStore } from '../store/notifications';
import { authAdminApi } from '../api';

const DRAWER_WIDTH = 248;

const NAV_GROUPS: { heading: string; items: { label: string; icon: React.ReactNode; to: string; roles: string[] }[] }[] = [
  {
    heading: 'Operations',
    items: [
      { label: 'Dashboard', icon: <GridViewOutlinedIcon />, to: '/dashboard', roles: [] },
      { label: 'Orders', icon: <ReceiptLongOutlinedIcon />, to: '/orders', roles: [] },
      { label: 'Kitchen', icon: <SoupKitchenOutlinedIcon />, to: '/kitchen', roles: [] },
      { label: 'Reservations', icon: <EventSeatOutlinedIcon />, to: '/reservations', roles: [] },
      { label: 'Floor Plan', icon: <TableRestaurantOutlinedIcon />, to: '/floor-plan', roles: [] },
    ],
  },
  {
    heading: 'Catalog',
    items: [
      { label: 'Menu', icon: <RestaurantMenuOutlinedIcon />, to: '/menu', roles: ['ADMIN', 'MANAGER'] },
      { label: 'Banquets', icon: <CelebrationOutlinedIcon />, to: '/banquets', roles: ['ADMIN', 'MANAGER'] },
      { label: 'Coupons', icon: <LocalOfferOutlinedIcon />, to: '/coupons', roles: ['ADMIN', 'MANAGER'] },
    ],
  },
  {
    heading: 'Insights',
    items: [
      { label: 'Customers', icon: <GroupOutlinedIcon />, to: '/customers', roles: ['ADMIN', 'MANAGER', 'FRONT_DESK'] },
      { label: 'Reports', icon: <InsightsOutlinedIcon />, to: '/reports', roles: ['ADMIN', 'MANAGER'] },
      { label: 'Reviews', icon: <StarBorderOutlinedIcon />, to: '/reviews', roles: ['ADMIN', 'MANAGER'] },
    ],
  },
  {
    heading: 'System',
    items: [
      { label: 'Settings', icon: <SettingsOutlinedIcon />, to: '/settings', roles: ['ADMIN', 'MANAGER'] },
    ],
  },
];

// Flattened lookup for page titles.
const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const user = useAdminAuthStore((s) => s.user);
  const newOrdersCount = useNotificationsStore((s) => s.newOrdersCount);
  const newReservationsCount = useNotificationsStore((s) => s.newReservationsCount);
  const DOT_ROUTES: Record<string, number> = { '/orders': newOrdersCount, '/reservations': newReservationsCount };

  return (
    <Box sx={{ height: '100%', bgcolor: '#fff', display: 'flex', flexDirection: 'column', borderRight: '1px solid rgba(22,21,19,0.08)' }}>
      {/* Brand */}
      <Box sx={{ px: 3, pt: 3, pb: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.3 }}>
          <Box
            sx={{
              width: 34, height: 34, borderRadius: 2, bgcolor: '#6B1315',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#F4C811', fontWeight: 800, fontSize: '1.05rem',
              fontFamily: '"Plus Jakarta Sans", sans-serif',
            }}
          >
            S
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: '1rem', color: '#161513', lineHeight: 1 }}>
              Saaradhi
            </Typography>
            <Typography sx={{ fontSize: '0.66rem', color: '#9A9691', letterSpacing: '0.14em', textTransform: 'uppercase', mt: 0.3 }}>
              Admin Console
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Nav */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, pb: 2 }}>
        {NAV_GROUPS.map((group) => {
          const visible = group.items.filter((item) => !item.roles.length || hasRole(user?.roles, ...item.roles));
          if (!visible.length) return null;
          return (
            <Box key={group.heading} sx={{ mb: 1 }}>
              <Typography sx={{ px: 2, pt: 2, pb: 1, fontSize: '0.66rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#B0ABA4' }}>
                {group.heading}
              </Typography>
              <List disablePadding>
                {visible.map((item) => {
                  const active = location.pathname.startsWith(item.to);
                  const dotCount = DOT_ROUTES[item.to] ?? 0;
                  return (
                    <ListItemButton
                      key={item.to}
                      component={Link}
                      to={item.to}
                      onClick={onNavigate}
                      disableRipple
                      sx={{
                        borderRadius: 2,
                        mb: 0.3,
                        py: 0.9,
                        px: 1.5,
                        position: 'relative',
                        color: active ? '#6B1315' : '#5C5854',
                        bgcolor: active ? 'rgba(107,19,21,0.07)' : 'transparent',
                        '&:hover': { bgcolor: active ? 'rgba(107,19,21,0.09)' : 'rgba(22,21,19,0.04)' },
                        '&::before': active ? {
                          content: '""', position: 'absolute', left: -6, top: '22%', bottom: '22%',
                          width: 3, borderRadius: 3, bgcolor: '#6B1315',
                        } : {},
                      }}
                    >
                      <ListItemIcon sx={{ color: 'inherit', minWidth: 34, '& svg': { fontSize: '1.2rem' } }}>
                        {item.icon}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        primaryTypographyProps={{ fontSize: '0.875rem', fontWeight: active ? 700 : 500 }}
                      />
                      {dotCount > 0 && (
                        <Box sx={{
                          ml: 1, minWidth: 20, height: 20, px: 0.6, borderRadius: '10px',
                          bgcolor: '#C0392B', color: '#fff', fontSize: '0.7rem', fontWeight: 800,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                          animation: 'pulseBadge 1.6s ease-in-out infinite',
                          '@keyframes pulseBadge': { '0%, 100%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.12)' } },
                        }}>
                          {dotCount > 99 ? '99+' : dotCount}
                        </Box>
                      )}
                    </ListItemButton>
                  );
                })}
              </List>
            </Box>
          );
        })}
      </Box>

      {/* User */}
      {user && (
        <Box sx={{ p: 1.5, borderTop: '1px solid rgba(22,21,19,0.07)' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.3, px: 1, py: 0.5 }}>
            <Avatar sx={{ width: 34, height: 34, bgcolor: '#6B1315', fontSize: '0.85rem', fontWeight: 700 }}>
              {user.name?.[0]?.toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: '0.82rem', fontWeight: 700, color: '#161513', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.name}
              </Typography>
              <Typography sx={{ fontSize: '0.68rem', color: '#9A9691', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.roles?.[0]?.replace('_', ' ')}
              </Typography>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const user = useAdminAuthStore((s) => s.user);
  const logout = useAdminAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const location = useLocation();

  const currentPage = ALL_ITEMS.find((i) => location.pathname.startsWith(i.to));

  const handleLogout = async () => {
    await authAdminApi.logout();
    logout();
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F7F6F3' }}>
      {isMobile ? (
        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          PaperProps={{ sx: { width: DRAWER_WIDTH, border: 'none' } }}
        >
          <SidebarContent onNavigate={() => setDrawerOpen(false)} />
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          PaperProps={{ sx: { width: DRAWER_WIDTH, border: 'none' } }}
        >
          <SidebarContent />
        </Drawer>
      )}

      <Box sx={{ flex: 1, ml: isMobile ? 0 : `${DRAWER_WIDTH}px`, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <AppBar
          position="sticky"
          sx={{ bgcolor: 'rgba(247,246,243,0.85)', backdropFilter: 'blur(10px)', color: '#161513', borderBottom: '1px solid rgba(22,21,19,0.07)' }}
        >
          <Toolbar sx={{ minHeight: { xs: 60, md: 68 }, px: { xs: 2, md: 3.5 } }}>
            {isMobile && (
              <IconButton edge="start" onClick={() => setDrawerOpen(true)} sx={{ mr: 1.5 }}>
                <MenuIcon />
              </IconButton>
            )}
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: '0.68rem', color: '#9A9691', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                {currentPage ? 'Console' : 'Saaradhi'}
              </Typography>
              <Typography sx={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                {currentPage?.label ?? 'Dashboard'}
              </Typography>
            </Box>
            <Tooltip title="Account">
              <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ p: 0.5 }}>
                <Avatar sx={{ bgcolor: '#6B1315', width: 36, height: 36, fontSize: '0.9rem', fontWeight: 700 }}>
                  {user?.name?.[0]?.toUpperCase()}
                </Avatar>
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{ sx: { mt: 1.2, minWidth: 210, borderRadius: 2.5, border: '1px solid rgba(22,21,19,0.08)', boxShadow: '0 10px 40px rgba(22,21,19,0.12)' } }}
            >
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography sx={{ fontSize: '0.85rem', fontWeight: 700 }}>{user?.name}</Typography>
                <Typography sx={{ fontSize: '0.75rem', color: '#9A9691' }}>{user?.email}</Typography>
              </Box>
              <Divider />
              <MenuItem onClick={() => { setAnchorEl(null); handleLogout(); }} sx={{ py: 1.2, fontSize: '0.88rem', color: '#C0392B', fontWeight: 600 }}>
                <LogoutOutlinedIcon sx={{ fontSize: '1.1rem', mr: 1.3 }} /> Sign Out
              </MenuItem>
            </Menu>
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 3.5 } }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
