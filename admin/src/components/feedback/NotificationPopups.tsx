import { useEffect } from 'react';
import { Box, Button, IconButton, Slide, Stack, Typography } from '@mui/material';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import EventSeatRoundedIcon from '@mui/icons-material/EventSeatRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { ordersAdminApiCalls, reservationsAdminApiCalls } from '../../api';
import { errorMessage } from '../../api/errorMessage';
import { useNotificationsStore, NotificationPopup } from '../../store/notifications';
import { useToast } from './ToastProvider';
import { playChime } from '../../utils/chime';

const MAROON = '#6B1315';
const shortId = (id: string) => id.slice(-6).toUpperCase();
const RING_INTERVAL_MS = 3000;

export default function NotificationPopups() {
  const popups = useNotificationsStore((s) => s.popups);

  // Keep ringing every few seconds while any popup is awaiting a decision —
  // stops the instant the last one is accepted/rejected/dismissed.
  useEffect(() => {
    if (!popups.length) return;
    const id = window.setInterval(() => playChime(), RING_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [popups.length]);

  return (
    <Box sx={{ position: 'fixed', bottom: 20, right: 20, zIndex: (t) => t.zIndex.snackbar + 10, display: 'flex', flexDirection: 'column-reverse', gap: 1.5, width: 360, maxWidth: 'calc(100vw - 40px)' }}>
      {popups.map((p) => (
        <Slide key={p.popupId} direction="up" in mountOnEnter unmountOnExit>
          <Box><PopupCard popup={p} /></Box>
        </Slide>
      ))}
    </Box>
  );
}

function PopupCard({ popup }: { popup: NotificationPopup }) {
  const qc = useQueryClient();
  const toast = useToast();
  const dismiss = useNotificationsStore((s) => s.dismissPopup);

  const orderMutation = useMutation({
    mutationFn: (status: 'ACCEPTED' | 'CANCELLED') => ordersAdminApiCalls.updateStatus(popup._id, status),
    onSuccess: (_res, status) => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      qc.invalidateQueries({ queryKey: ['kitchen-orders'] });
      toast.success(`Order #${shortId(popup._id)} ${status === 'ACCEPTED' ? 'accepted' : 'rejected'}.`);
      dismiss(popup.popupId);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const reservationMutation = useMutation({
    mutationFn: (status: 'CONFIRMED' | 'CANCELLED') => reservationsAdminApiCalls.updateStatus(popup._id, status),
    onSuccess: (_res, status) => {
      qc.invalidateQueries({ queryKey: ['admin-reservations'] });
      toast.success(`Reservation ${status === 'CONFIRMED' ? 'confirmed' : 'rejected'}.`);
      dismiss(popup.popupId);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const isOrder = popup.kind === 'order';
  const pending = isOrder ? orderMutation.isPending : reservationMutation.isPending;

  return (
    <Box sx={{ bgcolor: '#fff', borderRadius: 3, boxShadow: '0 16px 44px rgba(22,21,19,0.22)', border: '1px solid rgba(0,0,0,0.06)', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 2, py: 1.5, bgcolor: 'rgba(107,19,21,0.05)' }}>
        <Box sx={{ width: 32, height: 32, borderRadius: '50%', bgcolor: MAROON, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {isOrder ? <ReceiptLongRoundedIcon sx={{ fontSize: 17 }} /> : <EventSeatRoundedIcon sx={{ fontSize: 17 }} />}
        </Box>
        <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', flex: 1 }}>
          {isOrder ? 'New Order' : 'New Reservation'}
        </Typography>
        <IconButton size="small" onClick={() => dismiss(popup.popupId)}>
          <CloseRoundedIcon sx={{ fontSize: 17 }} />
        </IconButton>
      </Box>

      <Box sx={{ px: 2, py: 1.5 }}>
        {isOrder ? (
          <>
            <Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>
              #{shortId(popup._id)} · {popup.orderType.replace('_', ' ')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {popup.customerName ?? 'Guest'} · {popup.itemsCount} item{popup.itemsCount === 1 ? '' : 's'} · ₹{popup.grandTotal}
            </Typography>
            <Typography variant="caption" color="text.secondary">{dayjs(popup.placedAt).format('hh:mm A')}</Typography>
          </>
        ) : (
          <>
            <Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>
              {popup.guestName ?? 'Guest'} · {popup.partySize} guests
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {dayjs(popup.startTime).format('DD MMM, hh:mm A')}{popup.tableLabel ? ` · Table ${popup.tableLabel}` : ''}
            </Typography>
            {popup.guestPhone && <Typography variant="caption" color="text.secondary">{popup.guestPhone}</Typography>}
          </>
        )}
      </Box>

      <Stack direction="row" spacing={1} sx={{ px: 2, pb: 2 }}>
        <Button
          fullWidth variant="outlined" color="error" size="small" disabled={pending}
          onClick={() => (isOrder ? orderMutation.mutate('CANCELLED') : reservationMutation.mutate('CANCELLED'))}
        >
          Reject
        </Button>
        <Button
          fullWidth variant="contained" size="small" disabled={pending} startIcon={<CheckRoundedIcon sx={{ fontSize: 16 }} />}
          onClick={() => (isOrder ? orderMutation.mutate('ACCEPTED') : reservationMutation.mutate('CONFIRMED'))}
        >
          Accept
        </Button>
      </Stack>
    </Box>
  );
}
