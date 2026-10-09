import {
  Box, Button, Card, CardContent, Chip, CircularProgress, Grid, Typography, Stack,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ordersAdminApiCalls } from '../api';
import { errorMessage } from '../api/errorMessage';
import { useToast } from '../components/feedback/ToastProvider';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const KOT_COLUMNS = [
  { label: 'New Orders', status: 'PLACED', nextStatus: 'ACCEPTED', nextLabel: 'Accept', color: '#1565c0' },
  { label: 'Accepted', status: 'ACCEPTED', nextStatus: 'IN_KITCHEN', nextLabel: 'Start Cooking', color: '#f57c00' },
  { label: 'In Kitchen', status: 'IN_KITCHEN', nextStatus: 'READY', nextLabel: 'Ready', color: '#e65100' },
  { label: 'Ready', status: 'READY', nextStatus: 'COMPLETED', nextLabel: 'Complete', color: '#2e7d32' },
];

export default function KitchenBoard() {
  const qc = useQueryClient();
  const toast = useToast();

  const { data, isLoading, error } = useQuery({
    queryKey: ['kitchen-orders'],
    queryFn: async () => {
      const allStatuses = ['PLACED', 'ACCEPTED', 'IN_KITCHEN', 'READY'];
      const results = await Promise.all(
        allStatuses.map((s) => ordersAdminApiCalls.list({ status: s })),
      );
      return results.flatMap((r: any) => r.data ?? []);
    },
    refetchInterval: 15000,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string; label: string }) =>
      ordersAdminApiCalls.updateStatus(id, status),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['kitchen-orders'] });
      toast.success(`Ticket #${vars.id.slice(-6).toUpperCase()} → ${vars.label}.`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  if (isLoading) return <Box display="flex" justifyContent="center" pt={6}><CircularProgress /></Box>;

  const orders = data ?? [];

  return (
    <Box>
      <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', mb: 3 }}>Live kitchen tickets — the board refreshes automatically every 15 seconds.</Typography>
      <Grid container spacing={2}>
        {KOT_COLUMNS.map((col) => {
          const colOrders = orders.filter((o: any) => o.status === col.status);
          return (
            <Grid item xs={6} md={3} key={col.status}>
              <Box sx={{ bgcolor: `${col.color}11`, borderRadius: 2, p: 2, minHeight: 400 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography fontWeight={700} sx={{ color: col.color }}>{col.label}</Typography>
                  <Chip label={colOrders.length} size="small" sx={{ bgcolor: col.color, color: '#fff', fontWeight: 700 }} />
                </Box>
                <Stack spacing={1.5}>
                  {colOrders.map((order: any) => (
                    <Card key={order._id} sx={{ borderLeft: `4px solid ${col.color}` }}>
                      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                        <Box display="flex" justifyContent="space-between" mb={0.5}>
                          <Typography variant="caption" fontWeight={700} sx={{ fontFamily: 'monospace' }}>
                            #{order._id.slice(-6).toUpperCase()}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {dayjs(order.placedAt).fromNow()}
                          </Typography>
                        </Box>
                        <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                          {order.orderType}
                        </Typography>
                        <Stack spacing={0.3} mb={1}>
                          {order.items?.slice(0, 4).map((item: any, i: number) => (
                            <Typography key={i} variant="caption">
                              {item.quantity}× {item.nameSnapshot}
                            </Typography>
                          ))}
                          {order.items?.length > 4 && (
                            <Typography variant="caption" color="text.secondary">+{order.items.length - 4} more</Typography>
                          )}
                        </Stack>
                        <Button
                          size="small"
                          variant="contained"
                          fullWidth
                          sx={{ fontSize: '0.7rem', bgcolor: col.color, '&:hover': { bgcolor: col.color } }}
                          onClick={() => updateMutation.mutate({ id: order._id, status: col.nextStatus, label: col.nextLabel })}
                          disabled={updateMutation.isPending}
                        >
                          {col.nextLabel}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                  {!colOrders.length && (
                    <Typography variant="caption" color="text.secondary" textAlign="center" py={2}>
                      No orders
                    </Typography>
                  )}
                </Stack>
              </Box>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}
