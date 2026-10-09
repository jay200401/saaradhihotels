import { useState } from 'react';
import { Box, Button, Chip, CircularProgress, Container, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import DeliveryDiningRoundedIcon from '@mui/icons-material/DeliveryDiningRounded';
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded';
import TableRestaurantRoundedIcon from '@mui/icons-material/TableRestaurantRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { ordersApi } from '../api/orders';
import { settingsApi } from '../api/settings';
import { useAuthStore } from '../store/auth';
import { downloadOrderInvoice } from '../utils/invoice';
import dayjs from 'dayjs';

const MAROON = '#6B1315';

const STATUS_CONFIG: Record<string, { label: string; bg: string; color: string }> = {
  PLACED: { label: 'Order Placed', bg: '#e3f2fd', color: '#1565c0' },
  ACCEPTED: { label: 'Accepted', bg: '#e8f5e9', color: '#2e7d32' },
  IN_KITCHEN: { label: 'In Kitchen', bg: '#fff3e0', color: '#e65100' },
  READY: { label: 'Ready', bg: '#e8f5e9', color: '#2e7d32' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', bg: '#fff8e1', color: '#f57f17' },
  COMPLETED: { label: 'Delivered', bg: '#e8f5e9', color: '#1b5e20' },
  CANCELLED: { label: 'Cancelled', bg: '#fce4ec', color: '#b71c1c' },
};

const ORDER_TYPE_META: Record<string, { label: string; icon: React.ReactNode }> = {
  DELIVERY: { label: 'Home Delivery', icon: <DeliveryDiningRoundedIcon sx={{ fontSize: 16 }} /> },
  PICKUP: { label: 'Pickup', icon: <StorefrontRoundedIcon sx={{ fontSize: 16 }} /> },
  DINE_IN: { label: 'Dine-In', icon: <TableRestaurantRoundedIcon sx={{ fontSize: 16 }} /> },
};

const ACTIVE_STATUSES = ['PLACED', 'ACCEPTED', 'IN_KITCHEN', 'READY', 'OUT_FOR_DELIVERY'];

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
];

export default function OrdersPage() {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({ queryKey: ['my-orders'], queryFn: () => ordersApi.list() });
  const allOrders = (data as any)?.data ?? [];
  const user = useAuthStore((s) => s.user);
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.public });
  const customer = { name: user?.name ?? 'Guest', email: user?.email, phone: user?.phone };

  const [filter, setFilter] = useState('ALL');
  const orders = allOrders.filter((o: any) => {
    if (filter === 'ALL') return true;
    if (filter === 'ACTIVE') return ACTIVE_STATUSES.includes(o.status);
    return o.status === filter;
  });

  return (
    <Box sx={{ bgcolor: '#FDFBF7', minHeight: '80vh', py: { xs: 4, md: 6 } }}>
      <Container maxWidth="md">
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: MAROON, mb: 1 }}>
            My Account
          </Typography>
          <Typography sx={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700, fontSize: { xs: '1.8rem', md: '2.2rem' }, color: '#1C1C1C' }}>
            Order History
          </Typography>
        </Box>

        {!isLoading && allOrders.length > 0 && (
          <Stack direction="row" spacing={1} mb={3.5} flexWrap="wrap" useFlexGap>
            {FILTERS.map((f) => {
              const active = filter === f.key;
              return (
                <Box key={f.key} onClick={() => setFilter(f.key)}
                  sx={{
                    px: 2, py: 0.75, borderRadius: 5, cursor: 'pointer', fontSize: '0.82rem', fontWeight: 700,
                    border: '1.5px solid', borderColor: active ? MAROON : 'rgba(0,0,0,0.12)',
                    bgcolor: active ? MAROON : '#fff', color: active ? '#fff' : 'text.secondary', transition: 'all 0.16s',
                    '&:hover': { borderColor: MAROON, color: active ? '#fff' : MAROON },
                  }}>
                  {f.label}
                </Box>
              );
            })}
          </Stack>
        )}

        {isLoading ? (
          <Box display="flex" justifyContent="center" py={8}>
            <CircularProgress sx={{ color: MAROON }} />
          </Box>
        ) : !allOrders.length ? (
          <Box sx={{ textAlign: 'center', py: 10 }}>
            <Box sx={{ width: 100, height: 100, borderRadius: '50%', bgcolor: 'rgba(107,19,21,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 3 }}>
              <ReceiptLongOutlinedIcon sx={{ fontSize: 44, color: 'rgba(107,19,21,0.25)' }} />
            </Box>
            <Typography sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, fontSize: '1.4rem', mb: 1 }}>
              No orders yet
            </Typography>
            <Typography sx={{ color: '#888', mb: 4, fontSize: '0.95rem' }}>
              Your order history will appear here once you place your first order.
            </Typography>
            <Button component={Link} to="/menu" variant="contained" color="primary" sx={{ fontWeight: 700, px: 4 }}>
              Browse Menu
            </Button>
          </Box>
        ) : !orders.length ? (
          <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
            <Typography>No orders in this filter.</Typography>
          </Box>
        ) : (
          <Stack spacing={2}>
            {orders.map((order: any) => {
              const statusConfig = STATUS_CONFIG[order.status] ?? { label: order.status, bg: '#f5f5f5', color: '#666' };
              const typeMeta = ORDER_TYPE_META[order.orderType] ?? { label: order.orderType, icon: null };
              const isCancelled = order.status === 'CANCELLED';
              return (
                <Box
                  key={order._id}
                  onClick={() => navigate(`/orders/${order._id}`)}
                  sx={{
                    display: 'block', cursor: 'pointer', color: 'inherit',
                    bgcolor: '#fff', borderRadius: 3, overflow: 'hidden',
                    border: '1px solid rgba(0,0,0,0.07)', boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                    transition: 'border-color 0.2s, box-shadow 0.2s, transform 0.2s',
                    '&:hover': { borderColor: 'rgba(107,19,21,0.15)', boxShadow: '0 10px 30px rgba(107,19,21,0.1)', transform: 'translateY(-2px)' },
                  }}
                >
                  <Box sx={{ display: 'flex' }}>
                    {/* Accent bar */}
                    <Box sx={{ width: 5, flexShrink: 0, bgcolor: isCancelled ? '#c62828' : statusConfig.color }} />

                    <Box sx={{ flex: 1, p: 2.75 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
                        <Box sx={{ minWidth: 0 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.8, flexWrap: 'wrap' }}>
                            <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', color: '#1C1C1C', fontFamily: 'monospace' }}>
                              #{order._id.slice(-8).toUpperCase()}
                            </Typography>
                            <Box sx={{ display: 'inline-flex', px: 1.2, py: 0.3, borderRadius: 1, bgcolor: statusConfig.bg, fontSize: '0.72rem', fontWeight: 700, color: statusConfig.color, letterSpacing: '0.04em' }}>
                              {statusConfig.label}
                            </Box>
                          </Box>
                          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap sx={{ color: '#888', mb: 0.6 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                              {typeMeta.icon}
                              <Typography sx={{ fontSize: '0.82rem', fontWeight: 500 }}>{typeMeta.label}</Typography>
                            </Box>
                            <Typography sx={{ fontSize: '0.82rem' }}>·</Typography>
                            <Typography sx={{ fontSize: '0.82rem' }}>{dayjs(order.placedAt).format('DD MMM YYYY, hh:mm A')}</Typography>
                          </Stack>
                          <Typography sx={{ fontSize: '0.88rem', color: '#555' }}>
                            {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                            {' · '}
                            <span style={{ fontWeight: 700, color: '#1C1C1C' }}>₹{order.pricing.grandTotal}</span>
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, alignSelf: 'center', flexShrink: 0 }}>
                          {order.status === 'COMPLETED' && (
                            <Tooltip title="Download invoice">
                              <IconButton size="small" onClick={(e) => { e.stopPropagation(); downloadOrderInvoice(order, customer, settings); }} sx={{ color: MAROON }}>
                                <DownloadRoundedIcon sx={{ fontSize: 20 }} />
                              </IconButton>
                            </Tooltip>
                          )}
                          <ChevronRightRoundedIcon sx={{ color: 'rgba(0,0,0,0.25)' }} />
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Stack>
        )}
      </Container>
    </Box>
  );
}
