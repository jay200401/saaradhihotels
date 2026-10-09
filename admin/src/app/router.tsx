import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import AdminRoute from '../components/AdminRoute';
import { Box, CircularProgress } from '@mui/material';

const Login = lazy(() => import('../pages/Login'));
const Dashboard = lazy(() => import('../pages/Dashboard'));
const MenuManager = lazy(() => import('../pages/MenuManager'));
const OrdersManager = lazy(() => import('../pages/OrdersManager'));
const KitchenBoard = lazy(() => import('../pages/KitchenBoard'));
const ReservationsManager = lazy(() => import('../pages/ReservationsManager'));
const FloorPlan = lazy(() => import('../pages/FloorPlan'));
const BanquetsManager = lazy(() => import('../pages/BanquetsManager'));
const CouponsManager = lazy(() => import('../pages/CouponsManager'));
const CustomersManager = lazy(() => import('../pages/CustomersManager'));
const ReportsPage = lazy(() => import('../pages/ReportsPage'));
const ReviewsManager = lazy(() => import('../pages/ReviewsManager'));
const SettingsPage = lazy(() => import('../pages/SettingsPage'));

function Loading() {
  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight={300}>
      <CircularProgress />
    </Box>
  );
}

export const router = createBrowserRouter([
  { path: '/login', element: <Suspense fallback={<Loading />}><Login /></Suspense> },
  {
    element: <AdminRoute />,
    children: [
      { path: '/', element: <Suspense fallback={<Loading />}><Dashboard /></Suspense> },
      { path: '/dashboard', element: <Suspense fallback={<Loading />}><Dashboard /></Suspense> },
      { path: '/menu', element: <Suspense fallback={<Loading />}><MenuManager /></Suspense> },
      { path: '/orders', element: <Suspense fallback={<Loading />}><OrdersManager /></Suspense> },
      { path: '/kitchen', element: <Suspense fallback={<Loading />}><KitchenBoard /></Suspense> },
      { path: '/reservations', element: <Suspense fallback={<Loading />}><ReservationsManager /></Suspense> },
      { path: '/floor-plan', element: <Suspense fallback={<Loading />}><FloorPlan /></Suspense> },
      { path: '/banquets', element: <Suspense fallback={<Loading />}><BanquetsManager /></Suspense> },
      { path: '/coupons', element: <Suspense fallback={<Loading />}><CouponsManager /></Suspense> },
      { path: '/customers', element: <Suspense fallback={<Loading />}><CustomersManager /></Suspense> },
      { path: '/reports', element: <Suspense fallback={<Loading />}><ReportsPage /></Suspense> },
      { path: '/reviews', element: <Suspense fallback={<Loading />}><ReviewsManager /></Suspense> },
      { path: '/settings', element: <Suspense fallback={<Loading />}><SettingsPage /></Suspense> },
    ],
  },
]);
