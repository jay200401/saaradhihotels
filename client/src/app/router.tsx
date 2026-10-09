import { lazy, Suspense } from 'react';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import ClientLayout from '../components/layout/ClientLayout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ProtectedRoute from '../components/common/ProtectedRoute';
import ScrollToTop from '../components/common/ScrollToTop';

const Home = lazy(() => import('../pages/Home'));
const MenuPage = lazy(() => import('../pages/MenuPage'));
const ItemDetail = lazy(() => import('../pages/ItemDetail'));
const BanquetList = lazy(() => import('../pages/BanquetList'));
const BanquetDetail = lazy(() => import('../pages/BanquetDetail'));
const BanquetBook = lazy(() => import('../pages/BanquetBook'));
const Login = lazy(() => import('../pages/auth/Login'));
const Register = lazy(() => import('../pages/auth/Register'));
const CartPage = lazy(() => import('../pages/CartPage'));
const Checkout = lazy(() => import('../pages/Checkout'));
const OrdersPage = lazy(() => import('../pages/OrdersPage'));
const OrderDetail = lazy(() => import('../pages/OrderDetail'));
const ReservationsPage = lazy(() => import('../pages/ReservationsPage'));
const NewReservation = lazy(() => import('../pages/NewReservation'));
const BanquetBookings = lazy(() => import('../pages/BanquetBookings'));
const ProfilePage = lazy(() => import('../pages/account/ProfilePage'));
const AddressesPage = lazy(() => import('../pages/account/AddressesPage'));
const LoyaltyPage = lazy(() => import('../pages/account/LoyaltyPage'));
const ContactPage = lazy(() => import('../pages/static/ContactPage'));
const AboutPage = lazy(() => import('../pages/static/AboutPage'));
const WishlistPage = lazy(() => import('../pages/WishlistPage'));

function SuspenseLayout() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<LoadingSpinner />}>
        <Outlet />
      </Suspense>
    </>
  );
}

export const router = createBrowserRouter([
  {
    element: <ClientLayout><SuspenseLayout /></ClientLayout>,
    children: [
      { path: '/', element: <Home /> },
      { path: '/menu', element: <MenuPage /> },
      { path: '/menu/:categorySlug', element: <MenuPage /> },
      { path: '/item/:itemId', element: <ItemDetail /> },
      { path: '/banquet', element: <BanquetList /> },
      { path: '/banquet/:slug', element: <BanquetDetail /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '/auth/login', element: <Login /> },
      { path: '/auth/register', element: <Register /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/reservations/new', element: <NewReservation /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/checkout', element: <Checkout /> },
          { path: '/orders', element: <OrdersPage /> },
          { path: '/orders/:id', element: <OrderDetail /> },
          { path: '/reservations', element: <ReservationsPage /> },
          { path: '/wishlist', element: <WishlistPage /> },
          { path: '/banquet/book/:slug', element: <BanquetBook /> },
          { path: '/banquet/bookings', element: <BanquetBookings /> },
          { path: '/account/profile', element: <ProfilePage /> },
          { path: '/account/addresses', element: <AddressesPage /> },
          { path: '/account/loyalty', element: <LoyaltyPage /> },
        ],
      },
    ],
  },
]);
