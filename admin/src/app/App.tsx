import { RouterProvider } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { adminTheme } from './theme';
import { router } from './router';
import { authAdminApi } from '../api';
import { useAdminAuthStore } from '../store/auth';
import { ToastProvider } from '../components/feedback/ToastProvider';
import { ConfirmProvider } from '../components/feedback/ConfirmProvider';
import NotificationPopups from '../components/feedback/NotificationPopups';
import RealtimeNotifications from '../components/RealtimeNotifications';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30000 } },
});

function AuthInitializer({ children }: { children: React.ReactNode }) {
  const { setUser, setLoading } = useAdminAuthStore();

  useEffect(() => {
    authAdminApi
      .me()
      .then(setUser)
      .catch(() => setLoading(false));

    const handleLogout = () => useAdminAuthStore.getState().logout();
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, [setUser, setLoading]);

  return <>{children}</>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={adminTheme}>
        <CssBaseline />
        <ToastProvider>
          <ConfirmProvider>
            <AuthInitializer>
              <RealtimeNotifications />
              <NotificationPopups />
              <RouterProvider router={router} />
            </AuthInitializer>
          </ConfirmProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
