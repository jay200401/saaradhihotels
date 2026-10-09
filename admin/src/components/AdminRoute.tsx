import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuthStore } from '../store/auth';
import { Box, CircularProgress } from '@mui/material';
import AdminLayout from './AdminLayout';

export default function AdminRoute() {
  const { user, isLoading } = useAdminAuthStore();

  if (isLoading) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" minHeight="100vh">
        <CircularProgress color="primary" />
      </Box>
    );
  }
  if (!user) return <Navigate to="/login" replace />;

  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}
