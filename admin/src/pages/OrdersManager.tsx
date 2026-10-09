import {
  Box, Button, Chip, CircularProgress, FormControl, InputLabel, MenuItem, Paper, Select,
  Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography, Dialog,
  DialogTitle, DialogContent, DialogActions, Divider, Grid, Alert, IconButton, Tooltip,
} from '@mui/material';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ordersAdminApiCalls, settingsAdminApiCalls } from '../api';
import { errorMessage } from '../api/errorMessage';
import { useToast } from '../components/feedback/ToastProvider';
import { useConfirm } from '../components/feedback/ConfirmProvider';
import DialogCloseButton from '../components/form/DialogCloseButton';
import ViewToggle, { useViewMode } from '../components/common/ViewToggle';
import MapEmbed from '../components/common/MapEmbed';
import { useNotificationsStore } from '../store/notifications';
import { downloadOrderInvoice, printOrderInvoice } from '../utils/invoice';
import dayjs from 'dayjs';

const STATUSES = ['PLACED', 'ACCEPTED', 'IN_KITCHEN', 'READY', 'OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED'];
const STATUS_COLOR: Record<string, any> = {
  PLACED: 'info', ACCEPTED: 'primary', IN_KITCHEN: 'warning', READY: 'success',
  OUT_FOR_DELIVERY: 'warning', COMPLETED: 'success', CANCELLED: 'error',
};

// Mirror of the server state machine — only forward moves are offered, never past steps.
const ALLOWED_NEXT: Record<string, string[]> = {
  PLACED: ['ACCEPTED', 'CANCELLED'],
  ACCEPTED: ['IN_KITCHEN', 'CANCELLED'],
  IN_KITCHEN: ['READY', 'CANCELLED'],
  READY: ['OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

const TYPE_FILTERS = [
  { value: '', label: 'All' },
  { value: 'DINE_IN', label: 'Dine In' },
  { value: 'PICKUP', label: 'Take Away' },
  { value: 'DELIVERY', label: 'Delivery' },
];

const shortId = (id: string) => id.slice(-6).toUpperCase();
const pretty = (s: string) => s.replace(/_/g, ' ');

export default function OrdersManager() {
  const qc = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();
  const [view, setView] = useViewMode('orders', 'table');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [viewOrder, setViewOrder] = useState<any>(null);
  const [updateOrder, setUpdateOrder] = useState<any>(null);
  const [nextStatus, setNextStatus] = useState('');
  const [note, setNote] = useState('');

  const clearOrdersCount = useNotificationsStore((s) => s.clearOrdersCount);
  useEffect(() => { clearOrdersCount(); }, [clearOrdersCount]);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', statusFilter, typeFilter, dateFilter],
    queryFn: () => ordersAdminApiCalls.list({ status: statusFilter || undefined, type: typeFilter || undefined, date: dateFilter || undefined }),
  });
  const orders = (data as any)?.data ?? [];
  const { data: settings } = useQuery({ queryKey: ['admin-settings'], queryFn: settingsAdminApiCalls.get, staleTime: 5 * 60 * 1000 });

  const updateMutation = useMutation({
    mutationFn: () => ordersAdminApiCalls.updateStatus(updateOrder._id, nextStatus, note || undefined),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success(`Order #${shortId(updateOrder._id)} → ${pretty(nextStatus)}.`);
      setUpdateOrder(null);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  function openUpdate(order: any) { setUpdateOrder(order); setNextStatus(''); setNote(''); }

  async function runUpdate() {
    if (nextStatus === 'CANCELLED') {
      const ok = await confirm({ title: 'Cancel this order?', message: <>Order <strong>#{shortId(updateOrder._id)}</strong> will be cancelled. This cannot be undone.</>, confirmText: 'Cancel order', tone: 'danger' });
      if (!ok) return;
    }
    updateMutation.mutate();
  }

  const allowedNext = updateOrder ? (ALLOWED_NEXT[updateOrder.status] ?? []) : [];

  return (
    <Box>
      <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', mb: 2.5 }}>Every order with live status control and full detail view.</Typography>

      {/* Order-type segmented filter */}
      <Stack direction="row" spacing={1} mb={2.5} flexWrap="wrap" useFlexGap>
        {TYPE_FILTERS.map((t) => {
          const active = typeFilter === t.value;
          return (
            <Button
              key={t.value || 'all'}
              size="small"
              variant={active ? 'contained' : 'outlined'}
              onClick={() => setTypeFilter(t.value)}
              sx={{
                px: 2, borderRadius: 5, fontWeight: 700,
                ...(active ? {} : { color: 'text.secondary', borderColor: 'rgba(0,0,0,0.15)' }),
              }}
            >
              {t.label}
            </Button>
          );
        })}
      </Stack>

      <Stack direction="row" spacing={2} mb={3} flexWrap="wrap" alignItems="center" useFlexGap>
        <ViewToggle value={view} onChange={setView} />
        <TextField label="Date" type="date" size="small" InputLabelProps={{ shrink: true }} value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Status</InputLabel>
          <Select label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <MenuItem value="">All</MenuItem>
            {STATUSES.map((s) => <MenuItem key={s} value={s}>{pretty(s)}</MenuItem>)}
          </Select>
        </FormControl>
        <Button variant="outlined" onClick={() => { setStatusFilter(''); setTypeFilter(''); setDateFilter(''); }}>Clear</Button>
      </Stack>

      {isLoading ? <CircularProgress /> : !orders.length ? (
        <Paper sx={{ p: 6, textAlign: 'center', color: 'text.secondary', borderRadius: 2 }}>No orders found</Paper>
      ) : view === 'table' ? (
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell><TableCell>Type</TableCell><TableCell>Items</TableCell><TableCell>Total</TableCell>
                <TableCell>Payment</TableCell><TableCell>Status</TableCell><TableCell>Placed</TableCell><TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order: any) => (
                <TableRow key={order._id} hover>
                  <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{shortId(order._id)}</TableCell>
                  <TableCell>{pretty(order.orderType)}</TableCell>
                  <TableCell>{order.items?.length ?? 0}</TableCell>
                  <TableCell>₹{order.pricing?.grandTotal}</TableCell>
                  <TableCell><Chip label={order.paymentStatus} size="small" variant="outlined" color={order.paymentStatus === 'PAID' ? 'success' : 'default'} /></TableCell>
                  <TableCell><Chip label={pretty(order.status)} color={STATUS_COLOR[order.status] ?? 'default'} size="small" /></TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{dayjs(order.placedAt).format('DD/MM hh:mm A')}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                    <Button size="small" startIcon={<VisibilityRoundedIcon sx={{ fontSize: 16 }} />} onClick={() => setViewOrder(order)}>View</Button>
                    <Button size="small" onClick={() => openUpdate(order)} disabled={!ALLOWED_NEXT[order.status]?.length}>Update</Button>
                    <Tooltip title="Print invoice"><IconButton size="small" onClick={() => printOrderInvoice(order, settings)}><PrintRoundedIcon sx={{ fontSize: 17 }} /></IconButton></Tooltip>
                    <Tooltip title="Download invoice"><IconButton size="small" onClick={() => downloadOrderInvoice(order, settings)}><DownloadRoundedIcon sx={{ fontSize: 17 }} /></IconButton></Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {orders.map((order: any) => (
            <Grid item xs={12} sm={6} md={4} key={order._id}>
              <Paper sx={{ p: 2, borderRadius: 2, borderLeft: `4px solid`, borderLeftColor: `${STATUS_COLOR[order.status] === 'error' ? '#c62828' : '#6B1315'}` }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography sx={{ fontFamily: 'monospace', fontWeight: 700 }}>#{shortId(order._id)}</Typography>
                  <Chip label={pretty(order.status)} color={STATUS_COLOR[order.status] ?? 'default'} size="small" />
                </Box>
                <Typography variant="caption" color="text.secondary" display="block">{pretty(order.orderType)} · {dayjs(order.placedAt).format('DD MMM, hh:mm A')}</Typography>
                <Typography variant="body2" sx={{ my: 1 }}>{order.items?.length ?? 0} item(s) · <b>₹{order.pricing?.grandTotal}</b></Typography>
                <Divider sx={{ my: 1 }} />
                <Box display="flex" justifyContent="flex-end" alignItems="center" gap={0.5}>
                  <Tooltip title="Print invoice"><IconButton size="small" onClick={() => printOrderInvoice(order, settings)}><PrintRoundedIcon sx={{ fontSize: 17 }} /></IconButton></Tooltip>
                  <Tooltip title="Download invoice"><IconButton size="small" onClick={() => downloadOrderInvoice(order, settings)}><DownloadRoundedIcon sx={{ fontSize: 17 }} /></IconButton></Tooltip>
                  <Button size="small" startIcon={<VisibilityRoundedIcon sx={{ fontSize: 16 }} />} onClick={() => setViewOrder(order)}>View</Button>
                  <Button size="small" variant="outlined" onClick={() => openUpdate(order)} disabled={!ALLOWED_NEXT[order.status]?.length}>Update</Button>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      {/* ── Order details ─────────────────────────────────────────── */}
      <Dialog open={Boolean(viewOrder)} onClose={() => setViewOrder(null)} maxWidth="sm" fullWidth PaperProps={{ sx: { position: 'relative' } }}>
        <DialogCloseButton onClose={() => setViewOrder(null)} />
        {viewOrder && (
          <>
            <DialogTitle sx={{ pr: 6 }}>
              Order #{shortId(viewOrder._id)}
              <Chip label={pretty(viewOrder.status)} color={STATUS_COLOR[viewOrder.status] ?? 'default'} size="small" sx={{ ml: 1.5 }} />
            </DialogTitle>
            <DialogContent dividers>
              <Grid container spacing={1.5} sx={{ mb: 2 }}>
                <DetailCell label="Type" value={pretty(viewOrder.orderType)} />
                <DetailCell label="Payment" value={viewOrder.paymentStatus} />
                <DetailCell label="Placed" value={dayjs(viewOrder.placedAt).format('DD MMM YYYY, hh:mm A')} />
                {viewOrder.couponCode && <DetailCell label="Coupon" value={viewOrder.couponCode} />}
              </Grid>

              {/* Customer */}
              <Box sx={{ mb: 2, p: 1.5, bgcolor: 'rgba(107,19,21,0.04)', borderRadius: 1.5 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={700}>CUSTOMER</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <PersonRoundedIcon sx={{ fontSize: 17, color: 'text.secondary' }} />
                  <Typography variant="body2" fontWeight={600}>{viewOrder.userId?.name ?? 'Guest'}</Typography>
                </Box>
                {viewOrder.userId?.phone && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.4 }}>
                    <PhoneRoundedIcon sx={{ fontSize: 17, color: 'text.secondary' }} />
                    <Typography variant="body2">{viewOrder.userId.phone}</Typography>
                  </Box>
                )}
                {viewOrder.userId?.email && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.4 }}>
                    <EmailRoundedIcon sx={{ fontSize: 17, color: 'text.secondary' }} />
                    <Typography variant="body2">{viewOrder.userId.email}</Typography>
                  </Box>
                )}
              </Box>

              {viewOrder.deliveryDetails?.addressSnapshot && (
                <Box sx={{ mb: 2, p: 1.5, bgcolor: 'rgba(0,0,0,0.03)', borderRadius: 1.5 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>DELIVERY ADDRESS</Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>{formatAddress(viewOrder.deliveryDetails.addressSnapshot)}</Typography>
                  {viewOrder.deliveryDetails.instructions && <Typography variant="caption" color="text.secondary" display="block" mb={1}>Note: {viewOrder.deliveryDetails.instructions}</Typography>}
                  {viewOrder.deliveryDetails.addressSnapshot.coordinates?.lat != null && (
                    <MapEmbed lat={viewOrder.deliveryDetails.addressSnapshot.coordinates.lat} lng={viewOrder.deliveryDetails.addressSnapshot.coordinates.lng} height={180} />
                  )}
                </Box>
              )}
              {viewOrder.dineInDetails?.tableId && (
                <Typography variant="body2" sx={{ mb: 2 }}>Dine-in · table assigned</Typography>
              )}

              <Typography variant="subtitle2" fontWeight={800} mb={1}>Items</Typography>
              <Stack spacing={1.25} mb={2}>
                {viewOrder.items?.map((it: any, i: number) => (
                  <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Box>
                      <Typography variant="body2" fontWeight={600}>{it.quantity}× {it.nameSnapshot}{it.variantSnapshot?.name ? ` (${it.variantSnapshot.name})` : ''}</Typography>
                      {it.addOnsSnapshot?.length > 0 && <Typography variant="caption" color="text.secondary" display="block">+ {it.addOnsSnapshot.map((a: any) => a.name).join(', ')}</Typography>}
                      {it.specialInstructions && <Typography variant="caption" sx={{ color: '#b45309', fontStyle: 'italic', display: 'block' }}>“{it.specialInstructions}”</Typography>}
                    </Box>
                    <Typography variant="body2" fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>₹{it.totalPrice}</Typography>
                  </Box>
                ))}
              </Stack>

              <Divider sx={{ mb: 1.5 }} />
              <PriceLine label="Subtotal" value={viewOrder.pricing?.subTotal} />
              <PriceLine label="Tax" value={viewOrder.pricing?.tax} />
              {!!viewOrder.pricing?.serviceCharge && <PriceLine label="Service charge" value={viewOrder.pricing.serviceCharge} />}
              {!!viewOrder.pricing?.packagingFee && <PriceLine label="Packaging" value={viewOrder.pricing.packagingFee} />}
              {!!viewOrder.pricing?.deliveryFee && <PriceLine label="Delivery" value={viewOrder.pricing.deliveryFee} />}
              {!!viewOrder.pricing?.discount && <PriceLine label="Discount" value={-viewOrder.pricing.discount} />}
              <PriceLine label="Grand total" value={viewOrder.pricing?.grandTotal} bold />

              {viewOrder.timeline?.length > 0 && (
                <>
                  <Typography variant="subtitle2" fontWeight={800} mt={2} mb={1}>Timeline</Typography>
                  <Stack spacing={0.75}>
                    {viewOrder.timeline.map((t: any, i: number) => (
                      <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="caption"><Chip label={pretty(t.status)} size="small" color={STATUS_COLOR[t.status] ?? 'default'} sx={{ height: 18, fontSize: '0.6rem', mr: 1 }} />{t.note}</Typography>
                        <Typography variant="caption" color="text.secondary">{dayjs(t.at).format('DD/MM hh:mm A')}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setViewOrder(null)} sx={{ mr: 'auto' }}>Close</Button>
              <Button startIcon={<PrintRoundedIcon sx={{ fontSize: 17 }} />} onClick={() => printOrderInvoice(viewOrder, settings)}>Print</Button>
              <Button startIcon={<DownloadRoundedIcon sx={{ fontSize: 17 }} />} onClick={() => downloadOrderInvoice(viewOrder, settings)}>Invoice</Button>
              {!!ALLOWED_NEXT[viewOrder.status]?.length && (
                <Button variant="contained" onClick={() => { openUpdate(viewOrder); setViewOrder(null); }}>Update status</Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* ── Update status (forward-only) ──────────────────────────── */}
      <Dialog open={Boolean(updateOrder)} onClose={() => setUpdateOrder(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { position: 'relative' } }}>
        <DialogCloseButton onClose={() => setUpdateOrder(null)} />
        <DialogTitle sx={{ pr: 6 }}>Update Order #{updateOrder && shortId(updateOrder._id)}</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Current: <Chip label={updateOrder && pretty(updateOrder.status)} size="small" color={updateOrder ? STATUS_COLOR[updateOrder.status] : 'default'} />
          </Typography>
          {allowedNext.length === 0 ? (
            <Alert severity="info">This order is closed — no further status changes are possible.</Alert>
          ) : (
            <>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Next status</InputLabel>
                <Select label="Next status" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                  {allowedNext.map((s) => <MenuItem key={s} value={s}>{pretty(s)}</MenuItem>)}
                </Select>
              </FormControl>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1.5, display: 'block' }}>
                Only the next valid steps are shown — you can't jump back to a completed step.
              </Typography>
              <TextField label="Note (optional)" fullWidth value={note} onChange={(e) => setNote(e.target.value)} />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUpdateOrder(null)}>Cancel</Button>
          <Button variant="contained" onClick={runUpdate} disabled={!nextStatus || updateMutation.isPending}>Update</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function DetailCell({ label, value }: { label: string; value: string }) {
  return (
    <Grid item xs={6}>
      <Typography variant="caption" color="text.secondary" fontWeight={700}>{label.toUpperCase()}</Typography>
      <Typography variant="body2">{value}</Typography>
    </Grid>
  );
}

function PriceLine({ label, value, bold }: { label: string; value?: number; bold?: boolean }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
      <Typography variant="body2" fontWeight={bold ? 800 : 400} color={bold ? 'text.primary' : 'text.secondary'}>{label}</Typography>
      <Typography variant="body2" fontWeight={bold ? 800 : 600} color={bold ? 'primary' : 'inherit'}>₹{value ?? 0}</Typography>
    </Box>
  );
}

function formatAddress(a: Record<string, any>): string {
  return [a.label, a.line1, a.line2, a.city, a.state, a.pincode].filter(Boolean).join(', ');
}
