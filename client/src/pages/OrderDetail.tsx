import {
  Box, Button, Chip, CircularProgress, Container, Divider, Stack, Typography, Alert,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import DeliveryDiningRoundedIcon from '@mui/icons-material/DeliveryDiningRounded';
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded';
import TableRestaurantRoundedIcon from '@mui/icons-material/TableRestaurantRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ordersApi } from '../api/orders';
import { settingsApi } from '../api/settings';
import { useAuthStore } from '../store/auth';
import { downloadOrderInvoice, printOrderInvoice } from '../utils/invoice';
import MapEmbed from '../components/common/MapEmbed';
import dayjs from 'dayjs';

const MAROON = '#6B1315';
const GOLD = '#F4C811';
const CANCEL_WINDOW_SEC = 120;

function useCancelCountdown(placedAt?: string) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  useEffect(() => {
    if (!placedAt) return;
    const tick = () => {
      const elapsed = Math.floor((Date.now() - new Date(placedAt).getTime()) / 1000);
      setSecondsLeft(Math.max(0, CANCEL_WINDOW_SEC - elapsed));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [placedAt]);
  return secondsLeft;
}

const ORDER_TYPE_META: Record<string, { label: string; icon: React.ReactNode }> = {
  DELIVERY: { label: 'Home Delivery', icon: <DeliveryDiningRoundedIcon /> },
  PICKUP: { label: 'Pickup', icon: <StorefrontRoundedIcon /> },
  DINE_IN: { label: 'Dine-In', icon: <TableRestaurantRoundedIcon /> },
};

const PROGRESS_LABELS: Record<string, string> = {
  PLACED: 'Placed',
  ACCEPTED: 'Accepted',
  IN_KITCHEN: 'In Kitchen',
  READY: 'Ready',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  COMPLETED: 'Delivered',
};

function progressSteps(orderType: string) {
  return orderType === 'DELIVERY'
    ? ['PLACED', 'ACCEPTED', 'IN_KITCHEN', 'READY', 'OUT_FOR_DELIVERY', 'COMPLETED']
    : ['PLACED', 'ACCEPTED', 'IN_KITCHEN', 'READY', 'COMPLETED'];
}

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);

  const { data: order, isLoading, isError } = useQuery({
    queryKey: ['order', id],
    queryFn: () => ordersApi.get(id!),
    enabled: !!id,
    refetchInterval: 15000,
  });

  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.public });

  const cancelMutation = useMutation({
    mutationFn: () => ordersApi.cancel(id!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['order', id] }),
  });

  const reorderMutation = useMutation({
    mutationFn: () => ordersApi.reorder(id!),
    onSuccess: (newOrder) => navigate(`/orders/${newOrder._id}`),
  });

  const customer = { name: user?.name ?? 'Guest', email: user?.email, phone: user?.phone };
  const cancelSecondsLeft = useCancelCountdown(order?.placedAt);

  if (isLoading) return <Box display="flex" justifyContent="center" py={10}><CircularProgress sx={{ color: MAROON }} /></Box>;
  if (isError || !order) return <Box py={10} textAlign="center"><Typography>Order not found.</Typography></Box>;

  const canCancel = ['PLACED', 'ACCEPTED'].includes(order.status) && cancelSecondsLeft > 0;
  const isCancelled = order.status === 'CANCELLED';
  const typeMeta = ORDER_TYPE_META[order.orderType] ?? { label: order.orderType, icon: null };
  const steps = progressSteps(order.orderType);
  const activeStepIndex = steps.indexOf(order.status);
  const address = order.deliveryDetails?.addressSnapshot;

  return (
    <Box sx={{ bgcolor: '#FBF8F3', minHeight: '100vh', pb: 8 }}>
      {/* Hero header */}
      <Box sx={{ bgcolor: MAROON, background: 'linear-gradient(160deg, #6B1315 0%, #450d0f 100%)', color: '#fff', pt: { xs: 3, md: 4 }, pb: { xs: 6, md: 7 } }}>
        <Container maxWidth="md">
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 2, color: 'rgba(255,255,255,0.75)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.08)' } }}>
            Back
          </Button>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
            <Box>
              <Typography sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', mb: 0.5 }}>
                Order #{order._id.slice(-8).toUpperCase()}
              </Typography>
              <Typography sx={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700, fontSize: { xs: '1.6rem', md: '2rem' }, mb: 1 }}>
                {isCancelled ? 'Order Cancelled' : PROGRESS_LABELS[order.status] ?? order.status}
              </Typography>
              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ color: 'rgba(255,255,255,0.7)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, '& svg': { fontSize: 18 } }}>
                  {typeMeta.icon}
                  <Typography variant="body2">{typeMeta.label}</Typography>
                </Box>
                <Typography variant="body2">·</Typography>
                <Typography variant="body2">{dayjs(order.placedAt).format('DD MMM YYYY, hh:mm A')}</Typography>
              </Stack>
            </Box>
            <Stack direction="row" spacing={1.25}>
              {order.status === 'COMPLETED' && (
                <>
                  <Button variant="outlined" size="small" startIcon={<PrintRoundedIcon sx={{ fontSize: 16 }} />}
                    onClick={() => printOrderInvoice(order, customer, settings)}
                    sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' } }}>
                    Print
                  </Button>
                  <Button variant="contained" size="small" startIcon={<DownloadRoundedIcon sx={{ fontSize: 16 }} />}
                    onClick={() => downloadOrderInvoice(order, customer, settings)}
                    sx={{ bgcolor: GOLD, color: '#1a1a1a', fontWeight: 700, '&:hover': { bgcolor: '#e0b500' } }}>
                    Invoice
                  </Button>
                </>
              )}
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ mt: { xs: -4, md: -4.5 } }}>
        {/* Progress tracker */}
        {!isCancelled && (
          <Box sx={{ bgcolor: '#fff', borderRadius: 3, boxShadow: '0 12px 36px rgba(107,19,21,0.10)', p: { xs: 2.5, md: 3.5 }, mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {steps.map((step, i) => {
                const done = activeStepIndex >= 0 && i <= activeStepIndex;
                const isLast = i === steps.length - 1;
                return (
                  <Box key={step} sx={{ display: 'flex', alignItems: 'center', flex: isLast ? '0 0 auto' : 1 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
                      <Box sx={{
                        width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        bgcolor: done ? MAROON : 'rgba(0,0,0,0.06)', color: done ? '#fff' : 'rgba(0,0,0,0.3)',
                        transition: 'all 0.25s', flexShrink: 0,
                      }}>
                        {done ? <CheckRoundedIcon sx={{ fontSize: 17 }} /> : <Typography sx={{ fontSize: '0.72rem', fontWeight: 700 }}>{i + 1}</Typography>}
                      </Box>
                      <Typography sx={{ fontSize: '0.66rem', fontWeight: done ? 700 : 500, color: done ? MAROON : 'text.secondary', textAlign: 'center', whiteSpace: 'nowrap' }}>
                        {PROGRESS_LABELS[step]}
                      </Typography>
                    </Box>
                    {!isLast && (
                      <Box sx={{ flex: 1, height: 2, mx: 0.5, mb: 2.2, bgcolor: i < activeStepIndex ? MAROON : 'rgba(0,0,0,0.08)', transition: 'background-color 0.25s' }} />
                    )}
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}

        {isCancelled && (
          <Alert severity="error" icon={<CancelRoundedIcon />} sx={{ mb: 3, borderRadius: 3 }}>
            This order was cancelled. {order.timeline.find((t) => t.status === 'CANCELLED')?.note}
          </Alert>
        )}

        <Stack spacing={3}>
          {/* Items */}
          <Box sx={{ bgcolor: '#fff', borderRadius: 3, p: { xs: 2.5, md: 3 }, boxShadow: '0 2px 16px rgba(0,0,0,0.04)' }}>
            <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', mb: 2 }}>Items</Typography>
            <Stack spacing={2} divider={<Divider />}>
              {order.items.map((item, i) => (
                <Box key={i} display="flex" justifyContent="space-between" gap={2}>
                  <Box>
                    <Typography variant="body2" fontWeight={700}>
                      {item.quantity}× {item.nameSnapshot}
                      {item.variantSnapshot && <Typography component="span" variant="body2" color="text.secondary"> ({item.variantSnapshot.name})</Typography>}
                    </Typography>
                    {item.addOnsSnapshot && item.addOnsSnapshot.length > 0 && (
                      <Typography variant="caption" color="text.secondary" display="block">+ {item.addOnsSnapshot.map((a) => a.name).join(', ')}</Typography>
                    )}
                    {item.specialInstructions && (
                      <Typography variant="caption" sx={{ color: '#b45309', fontStyle: 'italic', display: 'block' }}>“{item.specialInstructions}”</Typography>
                    )}
                  </Box>
                  <Typography variant="body2" fontWeight={700} sx={{ whiteSpace: 'nowrap' }}>₹{item.totalPrice}</Typography>
                </Box>
              ))}
            </Stack>

            <Divider sx={{ my: 2.5 }} />
            <Stack spacing={0.75}>
              {[
                ['Subtotal', order.pricing.subTotal],
                ['Tax', order.pricing.tax],
                ...(order.pricing.serviceCharge ? [['Service charge', order.pricing.serviceCharge]] : []),
                ...(order.pricing.packagingFee ? [['Packaging', order.pricing.packagingFee]] : []),
                ...(order.pricing.deliveryFee ? [['Delivery', order.pricing.deliveryFee]] : []),
                ...(order.pricing.discount ? [['Discount', -order.pricing.discount]] : []),
              ].map(([label, val]) => (
                <Box key={String(label)} display="flex" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">{label}</Typography>
                  <Typography variant="body2" fontWeight={600} color={Number(val) < 0 ? 'success.main' : 'inherit'}>
                    {Number(val) < 0 ? '−' : ''}₹{Math.abs(Number(val))}
                  </Typography>
                </Box>
              ))}
            </Stack>
            <Divider sx={{ my: 1.5 }} />
            <Box display="flex" justifyContent="space-between">
              <Typography fontWeight={800}>Total</Typography>
              <Typography fontWeight={800} sx={{ color: MAROON, fontSize: '1.15rem' }}>₹{order.pricing.grandTotal}</Typography>
            </Box>
          </Box>

          {/* Delivery address + map */}
          {address && (
            <Box sx={{ bgcolor: '#fff', borderRadius: 3, p: { xs: 2.5, md: 3 }, boxShadow: '0 2px 16px rgba(0,0,0,0.04)' }}>
              <Box display="flex" alignItems="center" gap={1} mb={1.5}>
                <LocationOnRoundedIcon sx={{ color: MAROON, fontSize: 20 }} />
                <Typography sx={{ fontWeight: 800, fontSize: '1.05rem' }}>Delivery Address</Typography>
              </Box>
              <Typography variant="body2" sx={{ mb: 1 }}>
                {[address.label, address.line1, address.line2, address.city, address.state, address.pincode].filter(Boolean).join(', ')}
              </Typography>
              {order.deliveryDetails?.instructions && (
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1.5 }}>Note: {order.deliveryDetails.instructions}</Typography>
              )}
              {address.coordinates?.lat != null && (
                <MapEmbed lat={address.coordinates.lat} lng={address.coordinates.lng} height={200} />
              )}
            </Box>
          )}

          {/* Timeline */}
          {order.timeline.length > 0 && (
            <Box sx={{ bgcolor: '#fff', borderRadius: 3, p: { xs: 2.5, md: 3 }, boxShadow: '0 2px 16px rgba(0,0,0,0.04)' }}>
              <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', mb: 2.5 }}>Order Timeline</Typography>
              <Stack spacing={0}>
                {order.timeline.map((entry, i) => (
                  <Box key={i} sx={{ display: 'flex', gap: 2, position: 'relative', pb: i < order.timeline.length - 1 ? 3 : 0 }}>
                    {i < order.timeline.length - 1 && (
                      <Box sx={{ position: 'absolute', left: 5, top: 16, bottom: 0, width: '2px', bgcolor: 'rgba(107,19,21,0.15)' }} />
                    )}
                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: entry.status === 'CANCELLED' ? '#c62828' : MAROON, mt: 0.5, flexShrink: 0, zIndex: 1 }} />
                    <Box>
                      <Typography variant="body2" fontWeight={700}>{PROGRESS_LABELS[entry.status] ?? entry.status.replace('_', ' ')}</Typography>
                      <Typography variant="caption" color="text.secondary">{dayjs(entry.at).format('DD MMM YYYY, hh:mm A')}</Typography>
                      {entry.note && <Typography variant="caption" color="text.secondary" display="block">{entry.note}</Typography>}
                    </Box>
                  </Box>
                ))}
              </Stack>
            </Box>
          )}

          {/* Actions */}
          <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
            {canCancel && (
              <Button variant="outlined" color="error" startIcon={<CancelRoundedIcon sx={{ fontSize: 18 }} />}
                onClick={() => cancelMutation.mutate()} disabled={cancelMutation.isPending}>
                Cancel Order · {String(Math.floor(cancelSecondsLeft / 60)).padStart(2, '0')}:{String(cancelSecondsLeft % 60).padStart(2, '0')}
              </Button>
            )}
            {!canCancel && ['PLACED', 'ACCEPTED'].includes(order.status) && (
              <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
                Cancellation window has closed.
              </Typography>
            )}
            {(order.status === 'COMPLETED' || isCancelled) && (
              <Button variant="outlined" color="primary" startIcon={<ReplayRoundedIcon sx={{ fontSize: 18 }} />}
                onClick={() => reorderMutation.mutate()} disabled={reorderMutation.isPending}>
                Reorder
              </Button>
            )}
            <Button component={Link} to="/orders" variant="text" sx={{ color: 'text.secondary' }}>
              Back to Order History
            </Button>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
