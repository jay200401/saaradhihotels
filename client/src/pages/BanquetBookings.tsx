import {
  Alert, Box, Button, Chip, CircularProgress, Container, Paper, Stack, Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { banquetApi } from '../api/banquet';
import dayjs from 'dayjs';

export default function BanquetBookings() {
  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['my-banquet-bookings'],
    queryFn: banquetApi.myBookings,
  });

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" fontWeight={800} color="primary">My Banquet Bookings</Typography>
        <Button component={Link} to="/banquet" variant="outlined" color="primary">Browse Halls</Button>
      </Box>
      {isLoading ? (
        <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>
      ) : !bookings.length ? (
        <Alert severity="info">No banquet bookings yet. Plan your next event with us!</Alert>
      ) : (
        <Stack spacing={2}>
          {bookings.map((b) => (
            <Paper key={b._id} sx={{ p: 3, borderRadius: 2 }}>
              <Box display="flex" justifyContent="space-between" flexWrap="wrap" gap={1}>
                <Box>
                  <Typography variant="subtitle1" fontWeight={700}>{b.packageName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {dayjs(b.date).format('DD MMM YYYY')} · {b.timeSlotLabel} · {b.guestCount} guests
                  </Typography>
                  <Typography variant="body2" mt={0.5}>
                    Total: ₹{b.totalAmount.toLocaleString('en-IN')} · Paid: ₹{b.amountPaid.toLocaleString('en-IN')}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip label={b.status} color={b.status === 'CONFIRMED' ? 'success' : b.status === 'CANCELLED' ? 'error' : 'warning'} size="small" />
                  <Chip label={b.paymentStatus} size="small" variant="outlined" />
                </Stack>
              </Box>
            </Paper>
          ))}
        </Stack>
      )}
    </Container>
  );
}
