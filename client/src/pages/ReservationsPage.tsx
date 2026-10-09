import {
  Box, Button, Chip, CircularProgress, Container, Stack, Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { reservationsApi } from '../api/reservations';
import { IMAGES, FALLBACK_MAROON } from '../app/images';
import dayjs from 'dayjs';

const MAROON = '#6B1315';
const GOLD = '#F4C811';

const STATUS_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  PENDING: { bg: 'rgba(183,121,31,0.12)', color: '#B7791F', label: 'Pending' },
  CONFIRMED: { bg: 'rgba(27,122,75,0.12)', color: '#1B7A4B', label: 'Confirmed' },
  COMPLETED: { bg: 'rgba(0,0,0,0.06)', color: '#666', label: 'Completed' },
  CANCELLED: { bg: 'rgba(192,57,43,0.1)', color: '#C0392B', label: 'Cancelled' },
  NO_SHOW: { bg: 'rgba(192,57,43,0.1)', color: '#C0392B', label: 'No Show' },
};

export default function ReservationsPage() {
  const qc = useQueryClient();
  const { data: reservations = [], isLoading } = useQuery({
    queryKey: ['my-reservations'],
    queryFn: reservationsApi.mine,
  });

  const cancelMutation = useMutation({
    mutationFn: (id: string) => reservationsApi.cancel(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-reservations'] }),
  });

  const upcoming = reservations.filter((r) => ['PENDING', 'CONFIRMED'].includes(r.status));
  const past = reservations.filter((r) => !['PENDING', 'CONFIRMED'].includes(r.status));

  return (
    <Box sx={{ bgcolor: '#FBF8F3', minHeight: '100vh' }}>
      {/* Header */}
      <Box sx={{ position: 'relative', bgcolor: FALLBACK_MAROON, overflow: 'hidden' }}>
        <Box component="img" src={IMAGES.interior} alt="" loading="lazy"
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5 }} />
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(42,5,8,0.92) 0%, rgba(107,19,21,0.8) 100%)' }} />
        <Container maxWidth="md" sx={{ position: 'relative', py: { xs: 5, md: 7 } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography sx={{ color: GOLD, letterSpacing: '0.24em', fontSize: '0.7rem', fontWeight: 700, mb: 1 }}>YOUR TABLE</Typography>
              <Typography variant="h2" sx={{ color: '#fff', fontSize: { xs: '2rem', md: '2.8rem' } }}>My Reservations</Typography>
            </Box>
            <Button component={Link} to="/reservations/new" startIcon={<AddRoundedIcon />}
              sx={{ bgcolor: GOLD, color: '#1a1a1a', fontWeight: 800, px: 3, py: 1.2, '&:hover': { bgcolor: '#e0b500' } }}>
              New Reservation
            </Button>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
        {isLoading ? (
          <Box display="flex" justifyContent="center" py={8}><CircularProgress sx={{ color: MAROON }} /></Box>
        ) : !reservations.length ? (
          <Box sx={{ textAlign: 'center', py: 8, bgcolor: '#fff', borderRadius: 4, border: '1px solid rgba(0,0,0,0.06)' }}>
            <EventAvailableRoundedIcon sx={{ fontSize: 56, color: 'rgba(107,19,21,0.2)', mb: 2 }} />
            <Typography variant="h6" sx={{ mb: 1 }}>No reservations yet</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>Reserve a table and we'll hold the perfect spot for you.</Typography>
            <Button component={Link} to="/reservations/new" variant="contained" startIcon={<AddRoundedIcon />}>Book a Table</Button>
          </Box>
        ) : (
          <Stack spacing={4}>
            {upcoming.length > 0 && (
              <Box>
                <SectionLabel text="Upcoming" />
                <Stack spacing={2}>
                  {upcoming.map((r) => (
                    <ReservationCard key={r._id} r={r} onCancel={() => cancelMutation.mutate(r._id)} cancelling={cancelMutation.isPending} />
                  ))}
                </Stack>
              </Box>
            )}
            {past.length > 0 && (
              <Box>
                <SectionLabel text="Past & Cancelled" />
                <Stack spacing={2}>
                  {past.map((r) => (
                    <ReservationCard key={r._id} r={r} muted />
                  ))}
                </Stack>
              </Box>
            )}
          </Stack>
        )}
      </Container>
    </Box>
  );
}

function SectionLabel({ text }: { text: string }) {
  return (
    <Typography sx={{ fontSize: '0.72rem', letterSpacing: '0.16em', fontWeight: 800, color: 'text.secondary', mb: 1.5, textTransform: 'uppercase' }}>
      {text}
    </Typography>
  );
}

function ReservationCard({ r, onCancel, cancelling, muted }: { r: any; onCancel?: () => void; cancelling?: boolean; muted?: boolean }) {
  const st = STATUS_STYLE[r.status] ?? STATUS_STYLE.COMPLETED;
  const d = dayjs(r.startTime);
  return (
    <Box sx={{ display: 'flex', bgcolor: '#fff', borderRadius: 4, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.06)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.04)', opacity: muted ? 0.72 : 1, transition: 'all 0.2s',
      '&:hover': { boxShadow: '0 10px 30px rgba(107,19,21,0.09)' } }}>
      {/* Date block */}
      <Box sx={{ width: 92, flexShrink: 0, background: `linear-gradient(160deg, ${MAROON}, #4a0d0e)`, color: '#fff',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 2 }}>
        <Typography sx={{ fontSize: '0.66rem', letterSpacing: '0.1em', opacity: 0.85, fontWeight: 700 }}>{d.format('MMM').toUpperCase()}</Typography>
        <Typography sx={{ fontWeight: 800, fontSize: '2rem', lineHeight: 1 }}>{d.format('DD')}</Typography>
        <Typography sx={{ fontSize: '0.66rem', opacity: 0.85 }}>{d.format('ddd')}</Typography>
      </Box>
      {/* Details */}
      <Box sx={{ flex: 1, p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
        <Box>
          <Stack direction="row" spacing={2} mb={0.75} flexWrap="wrap" useFlexGap>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, color: 'text.secondary' }}>
              <ScheduleRoundedIcon sx={{ fontSize: 16 }} />
              <Typography variant="body2" fontWeight={600}>{d.format('hh:mm A')}</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6, color: 'text.secondary' }}>
              <GroupsRoundedIcon sx={{ fontSize: 16 }} />
              <Typography variant="body2" fontWeight={600}>{r.partySize} guests</Typography>
            </Box>
          </Stack>
          {r.notes && <Typography variant="caption" color="text.secondary">“{r.notes}”</Typography>}
        </Box>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Chip label={st.label} size="small" sx={{ bgcolor: st.bg, color: st.color, fontWeight: 700 }} />
          {onCancel && (
            <Button size="small" variant="outlined" color="error" onClick={onCancel} disabled={cancelling}>Cancel</Button>
          )}
        </Stack>
      </Box>
    </Box>
  );
}
