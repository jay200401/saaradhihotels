import {
  Alert, Box, Button, CircularProgress, Container, Divider, Grid, Paper, Stack, TextField, Typography, Radio, Backdrop, Zoom,
} from '@mui/material';
import DeliveryDiningRoundedIcon from '@mui/icons-material/DeliveryDiningRounded';
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded';
import TableRestaurantRoundedIcon from '@mui/icons-material/TableRestaurantRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '../api/orders';
import { couponApi } from '../api/coupon';
import { settingsApi } from '../api/settings';
import { userApi } from '../api/user';
import { useCartStore, useCartSubTotal } from '../store/cart';
import { useAuthStore } from '../store/auth';
import AddressForm, { AddressFormData } from '../components/address/AddressForm';

const MAROON = '#6B1315';

const ORDER_TYPES = [
  { value: 'DELIVERY' as const, label: 'Delivery', icon: <DeliveryDiningRoundedIcon /> },
  { value: 'PICKUP' as const, label: 'Take Away', icon: <StorefrontRoundedIcon /> },
  { value: 'DINE_IN' as const, label: 'Dine In', icon: <TableRestaurantRoundedIcon /> },
];

export default function Checkout() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const { items, orderType, setOrderType, couponCode, couponDiscount, setCoupon, clearCoupon, clearCart } = useCartStore();
  const subTotal = useCartSubTotal();

  const [deliveryAddressId, setDeliveryAddressId] = useState('');
  const [addingAddress, setAddingAddress] = useState(false);
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [error, setError] = useState('');
  const [scheduledFor, setScheduledFor] = useState('');
  const [placedOrderId, setPlacedOrderId] = useState('');

  const { data: addresses = [] } = useQuery({ queryKey: ['addresses'], queryFn: userApi.getAddresses, enabled: !!user });
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.public });

  const sortedAddresses = [...addresses].sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));

  // Recommend the primary (or first) saved address automatically.
  useEffect(() => {
    if (!deliveryAddressId && sortedAddresses.length) setDeliveryAddressId(sortedAddresses[0]._id);
  }, [sortedAddresses, deliveryAddressId]);

  const addAddressMutation = useMutation({
    mutationFn: (data: AddressFormData) => userApi.addAddress(data),
    onSuccess: (addr) => { qc.invalidateQueries({ queryKey: ['addresses'] }); setDeliveryAddressId(addr._id); setAddingAddress(false); },
  });

  const gst = settings ? Math.round(subTotal * settings.gstPercent) / 100 : 0;
  const packagingFee = orderType !== 'DINE_IN' ? (settings?.packagingFee ?? 0) : 0;
  const deliveryFee = orderType === 'DELIVERY' ? 40 : 0;
  const grandTotal = subTotal + gst + packagingFee + deliveryFee - couponDiscount;

  const couponMutation = useMutation({
    mutationFn: () => couponApi.validate({ code: couponInput, cartSubTotal: subTotal, orderType }),
    onSuccess: (data) => { setCoupon(data.code, data.discount); setCouponError(''); },
    onError: (err: any) => { setCouponError(err?.response?.data?.error?.message ?? 'Invalid coupon'); clearCoupon(); },
  });

  const canPlaceOrder = items.length > 0 && (orderType !== 'DELIVERY' || Boolean(deliveryAddressId));

  const orderMutation = useMutation({
    mutationFn: () =>
      ordersApi.create({
        orderType,
        items: items.map((i) => ({
          menuItemId: i.menuItemId,
          variantName: i.variantName,
          addOnNames: i.addOnNames.length ? i.addOnNames : undefined,
          specialInstructions: i.specialInstructions || undefined,
          quantity: i.quantity,
        })),
        couponCode: couponCode || undefined,
        deliveryAddressId: orderType === 'DELIVERY' ? deliveryAddressId : undefined,
        deliveryInstructions: deliveryInstructions || undefined,
        scheduledFor: scheduledFor || undefined,
      }),
    onSuccess: (order) => {
      clearCart();
      setPlacedOrderId(order._id);
      window.setTimeout(() => navigate(`/orders/${order._id}`), 1600);
    },
    onError: (err: any) => { setError(err?.response?.data?.error?.message ?? 'Failed to place order'); },
  });

  const successOverlay = (
    <Backdrop open={!!placedOrderId} sx={{ zIndex: (t) => t.zIndex.modal + 10, bgcolor: 'rgba(27,10,10,0.92)', flexDirection: 'column', gap: 2 }}>
      <Zoom in={!!placedOrderId}>
        <Box sx={{ width: 84, height: 84, borderRadius: '50%', bgcolor: '#F4C811', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CheckRoundedIcon sx={{ fontSize: 48, color: '#1a1a1a' }} />
        </Box>
      </Zoom>
      <Typography sx={{ color: '#fff', fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700, fontSize: '1.3rem' }}>
        Order Placed!
      </Typography>
    </Backdrop>
  );

  if (!items.length && !placedOrderId) {
    return (
      <Container maxWidth="sm" sx={{ py: 10, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary" mb={2}>Your cart is empty.</Typography>
        <Button component={Link} to="/menu" variant="contained">Browse Menu</Button>
      </Container>
    );
  }

  return (
    <Box sx={{ bgcolor: '#FDFBF7', minHeight: '80vh', py: { xs: 4, md: 5 } }}>
      <Container maxWidth="lg">
        <Typography sx={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700, fontSize: { xs: '1.7rem', md: '2rem' }, color: '#1C1C1C', mb: 3.5 }}>
          Checkout
        </Typography>

        <Grid container spacing={4}>
          {/* LEFT: everything on one page, no steps */}
          <Grid item xs={12} md={7}>
            <Stack spacing={2.5}>
              {/* Contact info — auto-filled from account */}
              {user && (
                <Paper sx={{ p: 2.5, borderRadius: 3 }}>
                  <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1}>
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: 'rgba(107,19,21,0.08)', color: MAROON, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <PersonRoundedIcon fontSize="small" />
                      </Box>
                      <Box>
                        <Typography fontWeight={700} fontSize="0.92rem">{user.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{user.email} · {user.phone}</Typography>
                      </Box>
                    </Box>
                    <Button component={Link} to="/account/profile" size="small" startIcon={<EditRoundedIcon sx={{ fontSize: 15 }} />} sx={{ color: 'text.secondary' }}>
                      Edit
                    </Button>
                  </Box>
                </Paper>
              )}

              {/* Order type */}
              <Paper sx={{ p: 2.5, borderRadius: 3 }}>
                <Typography variant="subtitle1" fontWeight={700} mb={1.5}>How would you like your order?</Typography>
                <Stack direction="row" spacing={1.25} flexWrap="wrap" useFlexGap>
                  {ORDER_TYPES.map((t) => {
                    const active = orderType === t.value;
                    return (
                      <Box key={t.value} onClick={() => setOrderType(t.value)}
                        sx={{
                          flex: 1, minWidth: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5,
                          py: 1.5, borderRadius: 2.5, cursor: 'pointer', border: '1.5px solid',
                          borderColor: active ? MAROON : 'rgba(0,0,0,0.1)',
                          bgcolor: active ? 'rgba(107,19,21,0.05)' : '#fff',
                          color: active ? MAROON : 'text.secondary', transition: 'all 0.16s',
                          '&:hover': { borderColor: MAROON },
                        }}>
                        {t.icon}
                        <Typography sx={{ fontWeight: 700, fontSize: '0.82rem' }}>{t.label}</Typography>
                      </Box>
                    );
                  })}
                </Stack>

                {orderType === 'PICKUP' && (
                  <Box mt={2}>
                    <Typography variant="body2" color="text.secondary" mb={1}>Estimated ready time: ~30 min. Schedule for later (optional):</Typography>
                    <TextField type="datetime-local" size="small" value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} InputLabelProps={{ shrink: true }} />
                  </Box>
                )}
                {orderType === 'DINE_IN' && (
                  <Alert severity="info" sx={{ mt: 2 }}>Place your order and our staff will bring it to your table.</Alert>
                )}
              </Paper>

              {/* Delivery address */}
              {orderType === 'DELIVERY' && (
                <Paper sx={{ p: 2.5, borderRadius: 3 }}>
                  <Box display="flex" alignItems="center" justifyContent="space-between" mb={1.5}>
                    <Typography variant="subtitle1" fontWeight={700}>Delivery Address</Typography>
                    {!addingAddress && (
                      <Button size="small" startIcon={<AddRoundedIcon sx={{ fontSize: 16 }} />} onClick={() => setAddingAddress(true)}>Add new</Button>
                    )}
                  </Box>

                  {!sortedAddresses.length && !addingAddress && (
                    <Alert severity="info" sx={{ mb: 2 }}>No saved addresses yet. Add one below.</Alert>
                  )}

                  {!addingAddress && (
                    <Stack spacing={1.25} mb={addingAddress ? 0 : 1}>
                      {sortedAddresses.map((a) => {
                        const active = deliveryAddressId === a._id;
                        return (
                          <Box key={a._id} onClick={() => setDeliveryAddressId(a._id)}
                            sx={{
                              display: 'flex', alignItems: 'flex-start', gap: 1, p: 1.75, borderRadius: 2, cursor: 'pointer',
                              border: '1.5px solid', borderColor: active ? MAROON : 'rgba(0,0,0,0.1)',
                              bgcolor: active ? 'rgba(107,19,21,0.04)' : '#fff', transition: 'all 0.15s',
                            }}>
                            <Radio checked={active} size="small" sx={{ p: 0, mt: 0.25 }} />
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Box display="flex" alignItems="center" gap={0.75}>
                                <Typography fontWeight={700} fontSize="0.88rem">{a.label}</Typography>
                                {a.isDefault && (
                                  <Box display="flex" alignItems="center" gap={0.25} sx={{ color: '#B7791F' }}>
                                    <StarRoundedIcon sx={{ fontSize: 14 }} />
                                    <Typography variant="caption" fontWeight={700}>Primary</Typography>
                                  </Box>
                                )}
                              </Box>
                              <Typography variant="body2" color="text.secondary">
                                {a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} – {a.pincode}
                              </Typography>
                            </Box>
                          </Box>
                        );
                      })}
                    </Stack>
                  )}

                  {addingAddress ? (
                    <Box sx={{ mt: sortedAddresses.length ? 2 : 0, pt: sortedAddresses.length ? 2 : 0, borderTop: sortedAddresses.length ? '1px dashed rgba(0,0,0,0.1)' : 'none' }}>
                      <AddressForm
                        initial={{ isDefault: !sortedAddresses.length }}
                        saving={addAddressMutation.isPending}
                        onSave={(data) => addAddressMutation.mutate(data)}
                        onCancel={() => setAddingAddress(false)}
                      />
                    </Box>
                  ) : (
                    <TextField
                      label="Delivery instructions (optional)" fullWidth multiline rows={2}
                      value={deliveryInstructions} onChange={(e) => setDeliveryInstructions(e.target.value)}
                      sx={{ mt: 1.5 }}
                    />
                  )}
                </Paper>
              )}

              {/* Order items recap */}
              <Paper sx={{ p: 2.5, borderRadius: 3 }}>
                <Typography variant="subtitle1" fontWeight={700} mb={1.5}>Order Items ({items.length})</Typography>
                <Stack spacing={1.25}>
                  {items.map((item, i) => (
                    <Box key={i}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2">{item.quantity}× {item.name}{item.variantName ? ` (${item.variantName})` : ''}</Typography>
                        <Typography variant="body2" fontWeight={600}>₹{item.lineTotal}</Typography>
                      </Box>
                      {item.addOnNames.length > 0 && <Typography variant="caption" color="text.secondary">+ {item.addOnNames.join(', ')}</Typography>}
                      {item.specialInstructions && (
                        <Typography variant="caption" display="block" sx={{ color: '#b45309', fontStyle: 'italic' }}>Note: {item.specialInstructions}</Typography>
                      )}
                    </Box>
                  ))}
                </Stack>
              </Paper>

              {/* Coupon */}
              <Paper sx={{ p: 2.5, borderRadius: 3 }}>
                <Typography variant="subtitle1" fontWeight={700} mb={1.5}>Apply Coupon</Typography>
                <Box display="flex" gap={1} mb={1}>
                  <TextField size="small" placeholder="Enter coupon code" value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())} sx={{ flex: 1 }} />
                  <Button variant="outlined" onClick={() => couponMutation.mutate()} disabled={!couponInput}>Apply</Button>
                </Box>
                {couponError && <Typography color="error" variant="caption">{couponError}</Typography>}
                {couponCode && <Typography color="success.main" variant="caption">Coupon "{couponCode}" applied — saving ₹{couponDiscount}</Typography>}
              </Paper>
            </Stack>
          </Grid>

          {/* RIGHT: sticky summary */}
          <Grid item xs={12} md={5}>
            <Paper sx={{ p: 3, borderRadius: 3, position: { md: 'sticky' }, top: { md: 88 } }} elevation={2}>
              <Typography variant="h6" fontWeight={700} mb={2}>Order Summary</Typography>
              <Divider sx={{ mb: 2 }} />
              {[
                ['Subtotal', `₹${subTotal}`],
                ['GST', `₹${gst}`],
                ...(packagingFee ? [['Packaging', `₹${packagingFee}`]] : []),
                ...(deliveryFee ? [['Delivery', `₹${deliveryFee}`]] : []),
                ...(couponDiscount ? [['Discount', `−₹${couponDiscount}`]] : []),
              ].map(([label, val]) => (
                <Box key={label} display="flex" justifyContent="space-between" mb={0.8}>
                  <Typography variant="body2" color="text.secondary">{label}</Typography>
                  <Typography variant="body2" fontWeight={600} color={label === 'Discount' ? 'success.main' : 'inherit'}>{val}</Typography>
                </Box>
              ))}
              <Divider sx={{ my: 2 }} />
              <Box display="flex" justifyContent="space-between" mb={3}>
                <Typography fontWeight={800}>Total</Typography>
                <Typography fontWeight={800} color="primary" variant="h6">₹{Math.max(0, grandTotal)}</Typography>
              </Box>
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
              {orderType === 'DELIVERY' && !deliveryAddressId && (
                <Alert severity="warning" sx={{ mb: 2 }}>Select or add a delivery address to continue.</Alert>
              )}
              <Button
                variant="contained" color="primary" fullWidth size="large"
                onClick={() => orderMutation.mutate()}
                disabled={orderMutation.isPending || !canPlaceOrder}
                sx={{ py: 1.5, fontWeight: 700 }}
              >
                {orderMutation.isPending ? <CircularProgress size={22} color="inherit" /> : `Place Order · ₹${Math.max(0, grandTotal)}`}
              </Button>
              <Button component={Link} to="/cart" fullWidth sx={{ mt: 1.5, color: 'text.secondary' }}>Back to Cart</Button>
            </Paper>
          </Grid>
        </Grid>
      </Container>
      {successOverlay}
    </Box>
  );
}
