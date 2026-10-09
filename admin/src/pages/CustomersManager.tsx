import {
  Box, Button, Chip, CircularProgress, Dialog, DialogContent, DialogTitle, Divider,
  Grid, InputAdornment, Paper, Stack, Tab, Table, TableBody, TableCell, TableHead, TableRow,
  Tabs, TextField, Typography, Avatar,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { customersAdminApiCalls } from '../api';
import DialogCloseButton from '../components/form/DialogCloseButton';
import ViewToggle, { useViewMode } from '../components/common/ViewToggle';
import dayjs from 'dayjs';

export default function CustomersManager() {
  const [search, setSearch] = useState('');
  const [view, setView] = useViewMode('customers', 'table');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [profileTab, setProfileTab] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', search],
    queryFn: () => customersAdminApiCalls.list(search || undefined),
    staleTime: 15000,
  });
  const customers = (data as any)?.data ?? [];

  const { data: profileData, isLoading: profileLoading } = useQuery({
    queryKey: ['admin-customer', selectedId],
    queryFn: () => customersAdminApiCalls.get(selectedId!),
    enabled: !!selectedId,
  });

  const TIER_COLORS: Record<string, string> = { BRONZE: '#cd7f32', SILVER: '#c0c0c0', GOLD: '#FFD700', PLATINUM: '#e5e4e2' };

  return (
    <Box>
      <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', mb: 3 }}>Search guests and open a full profile of orders, reservations and reviews.</Typography>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} gap={2} flexWrap="wrap">
        <TextField
          placeholder="Search by name, email or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          sx={{ minWidth: 300 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
        />
        <ViewToggle value={view} onChange={setView} />
      </Box>

      {isLoading ? <CircularProgress /> : view === 'table' ? (
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table size="small">
            <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Email</TableCell><TableCell>Phone</TableCell><TableCell>Loyalty</TableCell><TableCell>Joined</TableCell><TableCell>Action</TableCell></TableRow></TableHead>
            <TableBody>
              {!customers.length ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>No customers found</TableCell></TableRow>
              ) : customers.map((c: any) => (
                <TableRow key={c._id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{c.name}</TableCell>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.phone}</TableCell>
                  <TableCell>
                    <Chip label={`${c.loyaltyTier} · ${c.loyaltyPoints}pts`} size="small" sx={{ bgcolor: TIER_COLORS[c.loyaltyTier] ?? '#cd7f32', color: '#1a1a1a', fontWeight: 700 }} />
                  </TableCell>
                  <TableCell>{dayjs(c.createdAt).format('DD/MM/YY')}</TableCell>
                  <TableCell><Button size="small" onClick={() => { setSelectedId(c._id); setProfileTab(0); }}>View</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      ) : !customers.length ? (
        <Paper sx={{ p: 6, textAlign: 'center', color: 'text.secondary', borderRadius: 2 }}>No customers found</Paper>
      ) : (
        <Grid container spacing={2}>
          {customers.map((c: any) => (
            <Grid item xs={12} sm={6} md={4} key={c._id}>
              <Paper sx={{ p: 2.5, borderRadius: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
                <Avatar sx={{ bgcolor: '#6B1315', width: 46, height: 46, fontWeight: 700 }}>{c.name?.[0]?.toUpperCase()}</Avatar>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography fontWeight={700} noWrap>{c.name}</Typography>
                  <Typography variant="caption" color="text.secondary" noWrap display="block">{c.email}</Typography>
                  <Chip label={`${c.loyaltyTier} · ${c.loyaltyPoints}pts`} size="small" sx={{ mt: 0.5, bgcolor: TIER_COLORS[c.loyaltyTier] ?? '#cd7f32', color: '#1a1a1a', fontWeight: 700 }} />
                </Box>
                <Button size="small" onClick={() => { setSelectedId(c._id); setProfileTab(0); }}>View</Button>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={Boolean(selectedId)} onClose={() => setSelectedId(null)} maxWidth="md" fullWidth PaperProps={{ sx: { position: 'relative' } }}>
        <DialogCloseButton onClose={() => setSelectedId(null)} />
        <DialogTitle sx={{ pr: 6 }}>Customer Profile</DialogTitle>
        <DialogContent>
          {profileLoading ? <CircularProgress /> : profileData && (
            <Box>
              <Box mb={2}>
                <Typography variant="h6" fontWeight={700}>{profileData.user?.name}</Typography>
                <Typography variant="body2" color="text.secondary">{profileData.user?.email} · {profileData.user?.phone}</Typography>
                <Chip label={`${profileData.user?.loyaltyTier} · ${profileData.user?.loyaltyPoints} pts`} size="small" sx={{ mt: 0.5, bgcolor: TIER_COLORS[profileData.user?.loyaltyTier] ?? '#cd7f32', color: '#1a1a1a', fontWeight: 700 }} />
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Tabs value={profileTab} onChange={(_e, v) => setProfileTab(v)} sx={{ mb: 2 }}>
                <Tab label={`Orders (${profileData.orders?.length ?? 0})`} />
                <Tab label={`Reservations (${profileData.reservations?.length ?? 0})`} />
                <Tab label={`Banquet (${profileData.banquetBookings?.length ?? 0})`} />
                <Tab label={`Reviews (${profileData.reviews?.length ?? 0})`} />
              </Tabs>
              {profileTab === 0 && (
                <Stack spacing={1}>
                  {profileData.orders?.map((o: any) => (
                    <Paper key={o._id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body2" fontWeight={600}>#{o._id.slice(-6).toUpperCase()} · {o.orderType}</Typography>
                        <Typography variant="body2">₹{o.pricing?.grandTotal} · {o.status}</Typography>
                      </Box>
                    </Paper>
                  ))}
                </Stack>
              )}
              {profileTab === 1 && (
                <Stack spacing={1}>
                  {profileData.reservations?.map((r: any) => (
                    <Paper key={r._id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                      <Typography variant="body2">{dayjs(r.startTime).format('DD/MM/YY hh:mm A')} · {r.partySize} guests · {r.status}</Typography>
                    </Paper>
                  ))}
                </Stack>
              )}
              {profileTab === 2 && (
                <Stack spacing={1}>
                  {profileData.banquetBookings?.map((b: any) => (
                    <Paper key={b._id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                      <Typography variant="body2">{dayjs(b.date).format('DD/MM/YY')} · {b.packageName} · ₹{b.totalAmount} · {b.status}</Typography>
                    </Paper>
                  ))}
                </Stack>
              )}
              {profileTab === 3 && (
                <Stack spacing={1}>
                  {profileData.reviews?.map((r: any) => (
                    <Paper key={r._id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                      <Typography variant="body2">⭐ {r.rating}/5 {r.comment && `— ${r.comment}`}</Typography>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
