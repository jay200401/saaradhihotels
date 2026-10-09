import {
  Box, CircularProgress, Grid, Paper, Stack, Switch, Table, TableBody, TableCell,
  TableHead, TableRow, Typography, FormControlLabel,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { reviewsAdminApiCalls } from '../api';
import { errorMessage } from '../api/errorMessage';
import { useToast } from '../components/feedback/ToastProvider';
import ViewToggle, { useViewMode } from '../components/common/ViewToggle';
import dayjs from 'dayjs';

const stars = (n: number) => [...Array(5)].map((_, i) => (
  <span key={i} style={{ color: i < n ? '#F4C811' : '#e0e0e0' }}>★</span>
));

export default function ReviewsManager() {
  const qc = useQueryClient();
  const toast = useToast();
  const [view, setView] = useViewMode('reviews', 'table');
  const { data: reviews = [], isLoading } = useQuery({ queryKey: ['admin-reviews'], queryFn: () => reviewsAdminApiCalls.list() });

  const flagMutation = useMutation({
    mutationFn: ({ id, isFlagged }: { id: string; isFlagged: boolean }) => reviewsAdminApiCalls.flag(id, isFlagged),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['admin-reviews'] });
      toast.info(`Review ${vars.isFlagged ? 'flagged for moderation' : 'unflagged'}.`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} gap={1} flexWrap="wrap">
        <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>Guest ratings and feedback — flag anything that needs attention.</Typography>
        <ViewToggle value={view} onChange={setView} />
      </Box>
      {isLoading ? <CircularProgress /> : !(reviews as any[]).length ? (
        <Paper sx={{ p: 6, textAlign: 'center', color: 'text.secondary', borderRadius: 2 }}>No reviews</Paper>
      ) : view === 'table' ? (
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table size="small">
            <TableHead>
              <TableRow><TableCell>Rating</TableCell><TableCell>Comment</TableCell><TableCell>Date</TableCell><TableCell>Flagged</TableCell></TableRow>
            </TableHead>
            <TableBody>
              {(reviews as any[]).map((r: any) => (
                <TableRow key={r._id} hover sx={{ opacity: r.isFlagged ? 0.5 : 1 }}>
                  <TableCell><Stack direction="row" spacing={0.5} alignItems="center">{stars(r.rating)}</Stack></TableCell>
                  <TableCell sx={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.comment ?? '—'}</TableCell>
                  <TableCell>{dayjs(r.createdAt).format('DD/MM/YY')}</TableCell>
                  <TableCell>
                    <Switch size="small" checked={r.isFlagged} onChange={(e) => flagMutation.mutate({ id: r._id, isFlagged: e.target.checked })} color="error" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {(reviews as any[]).map((r: any) => (
            <Grid item xs={12} sm={6} md={4} key={r._id}>
              <Paper sx={{ p: 2.5, borderRadius: 2, opacity: r.isFlagged ? 0.6 : 1, height: '100%' }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Box sx={{ fontSize: '1rem' }}>{stars(r.rating)}</Box>
                  <Typography variant="caption" color="text.secondary">{dayjs(r.createdAt).format('DD/MM/YY')}</Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ minHeight: 40 }}>{r.comment ?? '—'}</Typography>
                <FormControlLabel
                  control={<Switch size="small" checked={r.isFlagged} onChange={(e) => flagMutation.mutate({ id: r._id, isFlagged: e.target.checked })} color="error" />}
                  label={<Typography variant="caption">Flagged</Typography>}
                  sx={{ mt: 1 }}
                />
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
