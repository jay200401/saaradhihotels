import { Badge, Box, Typography } from '@mui/material';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import RestaurantMenuRoundedIcon from '@mui/icons-material/RestaurantMenuRounded';
import RestaurantMenuOutlinedIcon from '@mui/icons-material/RestaurantMenuOutlined';
import ShoppingCartRoundedIcon from '@mui/icons-material/ShoppingCartRounded';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/cart';
import { useAuthStore } from '../../store/auth';

const MAROON = '#6B1315';

export const BOTTOM_NAV_HEIGHT = 60;

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const items = useCartStore((s) => s.items);
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const path = location.pathname;
  const TABS = [
    {
      key: 'home', to: '/', match: (p: string) => p === '/',
      icon: HomeOutlinedIcon, activeIcon: HomeRoundedIcon, label: 'Home',
    },
    {
      key: 'menu', to: '/menu', match: (p: string) => p.startsWith('/menu') || p.startsWith('/item'),
      icon: RestaurantMenuOutlinedIcon, activeIcon: RestaurantMenuRoundedIcon, label: 'Menu',
    },
    {
      key: 'cart', to: '/cart', match: (p: string) => p === '/cart' || p === '/checkout',
      icon: ShoppingCartOutlinedIcon, activeIcon: ShoppingCartRoundedIcon, label: 'Cart', badge: cartCount,
    },
    {
      key: 'orders', to: '/orders', match: (p: string) => p.startsWith('/orders'),
      icon: ReceiptLongOutlinedIcon, activeIcon: ReceiptLongRoundedIcon, label: 'Orders',
    },
    {
      key: 'account', to: user ? '/account/profile' : '/auth/login', match: (p: string) => p.startsWith('/account') || p.startsWith('/auth'),
      icon: PersonOutlineRoundedIcon, activeIcon: PersonRoundedIcon, label: user ? 'Account' : 'Sign In',
    },
  ];

  return (
    <Box
      sx={{
        display: { xs: 'flex', md: 'none' },
        position: 'fixed',
        bottom: 0, left: 0, right: 0,
        zIndex: 1250,
        bgcolor: 'rgba(255,255,255,0.98)',
        backdropFilter: 'saturate(180%) blur(14px)',
        borderTop: '1px solid rgba(0,0,0,0.08)',
        boxShadow: '0 -4px 20px rgba(0,0,0,0.08)',
        pb: 'env(safe-area-inset-bottom)',
      }}
    >
      {TABS.map((t) => {
        const active = t.match(path);
        const Icon = active ? t.activeIcon : t.icon;
        return (
          <Box
            key={t.key}
            onClick={() => navigate(t.to)}
            sx={{
              flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: 0.25, height: BOTTOM_NAV_HEIGHT, cursor: 'pointer', userSelect: 'none',
              WebkitTapHighlightColor: 'transparent',
              transition: 'transform 0.12s ease',
              '&:active': { transform: 'scale(0.92)' },
            }}
          >
            <Box
              sx={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                px: active ? 1.75 : 0, height: 26, borderRadius: 5,
                bgcolor: active ? 'rgba(107,19,21,0.1)' : 'transparent',
                transition: 'background-color 0.18s ease',
              }}
            >
              <Badge
                badgeContent={t.badge}
                sx={{ '& .MuiBadge-badge': { bgcolor: MAROON, color: '#fff', fontWeight: 800, fontSize: '0.6rem', minWidth: 15, height: 15 } }}
              >
                <Icon sx={{ fontSize: 22, color: active ? MAROON : '#8a8a8a' }} />
              </Badge>
            </Box>
            <Typography sx={{ fontSize: '0.63rem', fontWeight: active ? 700 : 500, color: active ? MAROON : '#8a8a8a', lineHeight: 1 }}>
              {t.label}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
