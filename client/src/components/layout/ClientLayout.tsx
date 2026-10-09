import { Box } from '@mui/material';
import Navbar from './Navbar';
import Footer from './Footer';
import BottomNav, { BOTTOM_NAV_HEIGHT } from './BottomNav';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      {/* Spacer for fixed-position navbar: xs=56px, sm+=64px */}
      <Box sx={{ height: { xs: 56, sm: 64 }, flexShrink: 0 }} />
      <Box component="main" sx={{ flex: 1 }}>
        {children}
      </Box>
      <Footer />
      {/* Spacer so fixed bottom tab bar never covers content, mobile only */}
      <Box sx={{ display: { xs: 'block', md: 'none' }, height: `calc(${BOTTOM_NAV_HEIGHT}px + env(safe-area-inset-bottom))`, flexShrink: 0 }} />
      <BottomNav />
    </Box>
  );
}
