import {
  Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControl, InputLabel, MenuItem, Paper, Select, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, TextField, Typography, Grid, Divider,
} from '@mui/material';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import EventSeatRoundedIcon from '@mui/icons-material/EventSeatRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { reservationsAdminApiCalls, waitlistAdminApiCalls } from '../api';
import { errorMessage } from '../api/errorMessage';
import { useToast } from '../components/feedback/ToastProvider';
import { useConfirm } from '../components/feedback/ConfirmProvider';
import DialogCloseButton from '../components/form/DialogCloseButton';
import ViewToggle, { useViewMode } from '../components/common/ViewToggle';
import { useNotificationsStore } from '../store/notifications';
import dayjs from 'dayjs';

const RES_STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'];
const STATUS_COLOR: Record<string, any> = { PENDING: 'warning', CONFIRMED: 'success', COMPLETED: 'default', CANCELLED: 'error', NO_SHOW: 'error' };
const ZONE_COLOR: Record<string, string> = { INDOOR: '#1565c0', OUTDOOR: '#2e7d32', TERRACE: '#e65100' };

function contactName(r: any): string { return r.guestName || r.userId?.name || 'Guest'; }
function contactPhone(r: any): string { return r.guestPhone || r.userId?.phone || '—'; }
function contactEmail(r: any): string | null { return r.userId?.email ?? null; }

export default function ReservationsManager() {
  const qc = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();
  // Default to no date filter so newly booked reservations (any date) are visible immediately.
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [viewRes, setViewRes] = useState<any>(null);
  const [nextStatus, setNextStatus] = useState('');
  const [activeTab, setActiveTab] = useState<'reservations' | 'waitlist'>('reservations');
  const [view, setView] = useViewMode('reservations', 'table');

  const clearReservationsCount = useNotificationsStore((s) => s.clearReservationsCount);
  useEffect(() => { clearReservationsCount(); }, [clearReservationsCount]);

  const { data: reservations = [], isLoading } = useQuery({
    queryKey: ['admin-reservations', dateFilter, statusFilter],
    queryFn: () => reservationsAdminApiCalls.list({ date: dateFilter || undefined, status: statusFilter || undefined }),
  });

  const { data: waitlist = [] } = useQuery({
    queryKey: ['admin-waitlist', dateFilter],
    queryFn: () => waitlistAdminApiCalls.list(dateFilter || undefined),
  });

  const updateMutation = useMutation({
    mutationFn: () => reservationsAdminApiCalls.updateStatus(selected._id, nextStatus),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-reservations'] });
      toast.success(`Reservation for ${selected.partySize} guests → ${nextStatus.replace(/_/g, ' ')}.`);
      setSelected(null);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const updateWaitlistMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string; guest: string }) => waitlistAdminApiCalls.updateStatus(id, status),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['admin-waitlist'] });
      toast.success(`${vars.guest} marked ${vars.status.toLowerCase()}.`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  async function handleUpdate() {
    if (nextStatus === 'CANCELLED' || nextStatus === 'NO_SHOW') {
      const ok = await confirm({
        title: nextStatus === 'CANCELLED' ? 'Cancel reservation?' : 'Mark as no-show?',
        message: <>Party of <strong>{selected.partySize}</strong> at {dayjs(selected.startTime).format('DD MMM, hh:mm A')}. This frees the assigned table.</>,
        confirmText: nextStatus === 'CANCELLED' ? 'Cancel booking' : 'Mark no-show',
        tone: 'danger',
      });
      if (!ok) return;
    }
    updateMutation.mutate();
  }

  return (
    <Box>
      <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', mb: 3 }}>Manage table bookings and the live waitlist queue.</Typography>
      <Stack direction="row" spacing={2} mb={3} flexWrap="wrap">
        <Button variant={activeTab === 'reservations' ? 'contained' : 'outlined'} onClick={() => setActiveTab('reservations')}>Reservations</Button>
        <Button variant={activeTab === 'waitlist' ? 'contained' : 'outlined'} onClick={() => setActiveTab('waitlist')}>Waitlist ({Array.isArray(waitlist) ? waitlist.filter((w: any) => w.status === 'WAITING').length : 0})</Button>
      </Stack>

      <Stack direction="row" spacing={2} mb={3} alignItems="center">
        <TextField label="Date (all dates if empty)" type="date" size="small" InputLabelProps={{ shrink: true }} value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
        <Button size="small" variant="outlined" onClick={() => setDateFilter(dayjs().format('YYYY-MM-DD'))}>Today</Button>
        {dateFilter && <Button size="small" onClick={() => setDateFilter('')}>Clear date</Button>}
        {activeTab === 'reservations' && (
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Status</InputLabel>
            <Select label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <MenuItem value="">All</MenuItem>
              {RES_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </FormControl>
        )}
        {activeTab === 'reservations' && <Box sx={{ ml: 'auto' }}><ViewToggle value={view} onChange={setView} /></Box>}
      </Stack>

      {activeTab === 'reservations' && (
        isLoading ? <CircularProgress /> : !(reservations as any[]).length ? (
          <Paper sx={{ p: 6, textAlign: 'center', color: 'text.secondary', borderRadius: 2 }}>No reservations</Paper>
        ) : view === 'table' ? (
          <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Date & Time</TableCell>
                  <TableCell>Guest</TableCell>
                  <TableCell>Party</TableCell>
                  <TableCell>Table</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Source</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(reservations as any[]).map((r: any) => (
                  <TableRow key={r._id} hover>
                    <TableCell>{dayjs(r.startTime).format('DD/MM hh:mm A')}</TableCell>
                    <TableCell>{contactName(r)}</TableCell>
                    <TableCell>{r.partySize} guests</TableCell>
                    <TableCell>{r.tableIds?.map((t: any) => t.label).join(', ') || '—'}</TableCell>
                    <TableCell><Chip label={r.status} color={STATUS_COLOR[r.status]} size="small" /></TableCell>
                    <TableCell>{r.createdBySource}</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      <Button size="small" startIcon={<VisibilityRoundedIcon sx={{ fontSize: 16 }} />} onClick={() => setViewRes(r)}>View</Button>
                      <Button size="small" onClick={() => { setSelected(r); setNextStatus(''); }}>Update</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        ) : (
          <Grid container spacing={2}>
            {(reservations as any[]).map((r: any) => (
              <Grid item xs={12} sm={6} md={4} key={r._id}>
                <Paper sx={{ p: 2.5, borderRadius: 2 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography fontWeight={700}>{dayjs(r.startTime).format('DD MMM, hh:mm A')}</Typography>
                    <Chip label={r.status} color={STATUS_COLOR[r.status]} size="small" />
                  </Box>
                  <Typography variant="body2" color="text.secondary">{contactName(r)} · {r.partySize} guests</Typography>
                  <Typography variant="caption" color="text.secondary">{r.createdBySource} · Table {r.tableIds?.map((t: any) => t.label).join(', ') || '—'}</Typography>
                  {r.notes && <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>“{r.notes}”</Typography>}
                  <Divider sx={{ my: 1 }} />
                  <Box display="flex" justifyContent="flex-end" gap={0.5}>
                    <Button size="small" startIcon={<VisibilityRoundedIcon sx={{ fontSize: 16 }} />} onClick={() => setViewRes(r)}>View</Button>
                    <Button size="small" variant="outlined" onClick={() => { setSelected(r); setNextStatus(''); }}>Update</Button>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        )
      )}

      {activeTab === 'waitlist' && (
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table size="small">
            <TableHead><TableRow><TableCell>#</TableCell><TableCell>Guest</TableCell><TableCell>Party</TableCell><TableCell>Time</TableCell><TableCell>Status</TableCell><TableCell>Actions</TableCell></TableRow></TableHead>
            <TableBody>
              {!(waitlist as any[]).length ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>No waitlist entries</TableCell></TableRow>
              ) : (waitlist as any[]).map((w: any) => (
                <TableRow key={w._id} hover>
                  <TableCell>{w.position}</TableCell>
                  <TableCell>{w.guestName ?? w.userId?.slice(-6) ?? '—'}</TableCell>
                  <TableCell>{w.partySize}</TableCell>
                  <TableCell>{dayjs(w.desiredTime).format('hh:mm A')}</TableCell>
                  <TableCell><Chip label={w.status} size="small" color={w.status === 'WAITING' ? 'warning' : w.status === 'SEATED' ? 'success' : 'default'} /></TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5}>
                      {w.status === 'WAITING' && <Button size="small" variant="outlined" onClick={() => updateWaitlistMutation.mutate({ id: w._id, status: 'CALLED', guest: w.guestName ?? 'Guest' })}>Call</Button>}
                      {w.status === 'CALLED' && <Button size="small" variant="contained" color="success" onClick={() => updateWaitlistMutation.mutate({ id: w._id, status: 'SEATED', guest: w.guestName ?? 'Guest' })}>Seat</Button>}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      {/* View details */}
      <Dialog open={Boolean(viewRes)} onClose={() => setViewRes(null)} maxWidth="sm" fullWidth PaperProps={{ sx: { position: 'relative' } }}>
        <DialogCloseButton onClose={() => setViewRes(null)} />
        {viewRes && (
          <>
            <DialogTitle sx={{ pr: 6 }}>
              Reservation Details
              <Chip label={viewRes.status} color={STATUS_COLOR[viewRes.status]} size="small" sx={{ ml: 1.5 }} />
            </DialogTitle>
            <DialogContent dividers>
              {/* Date/time/party hero row */}
              <Box sx={{ display: 'flex', gap: 2, mb: 2.5, flexWrap: 'wrap' }}>
                <Box sx={{ flex: 1, minWidth: 140, p: 1.75, borderRadius: 2, bgcolor: 'rgba(107,19,21,0.05)' }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>DATE & TIME</Typography>
                  <Typography fontWeight={700}>{dayjs(viewRes.startTime).format('DD MMM YYYY, hh:mm A')}</Typography>
                </Box>
                <Box sx={{ flex: 1, minWidth: 100, p: 1.75, borderRadius: 2, bgcolor: 'rgba(107,19,21,0.05)' }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>PARTY SIZE</Typography>
                  <Typography fontWeight={700}>{viewRes.partySize} guests</Typography>
                </Box>
                <Box sx={{ flex: 1, minWidth: 100, p: 1.75, borderRadius: 2, bgcolor: 'rgba(107,19,21,0.05)' }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>DURATION</Typography>
                  <Typography fontWeight={700}>{viewRes.durationMinutes} min</Typography>
                </Box>
              </Box>

              {/* Table assignment */}
              <Typography variant="subtitle2" fontWeight={800} mb={1}>Table Assignment</Typography>
              {viewRes.tableIds?.length ? (
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mb={2.5}>
                  {viewRes.tableIds.map((t: any) => (
                    <Box key={t._id} sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 1, borderRadius: 2, border: '1px solid rgba(0,0,0,0.08)' }}>
                      <EventSeatRoundedIcon sx={{ fontSize: 18, color: ZONE_COLOR[t.zone] ?? '#6B1315' }} />
                      <Box>
                        <Typography fontWeight={700} fontSize="0.88rem">{t.label}</Typography>
                        <Typography variant="caption" color="text.secondary">{t.zone} · {t.capacity} seats</Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary" mb={2.5}>No table assigned yet.</Typography>
              )}

              {/* Contact */}
              <Typography variant="subtitle2" fontWeight={800} mb={1}>Guest Contact</Typography>
              <Stack spacing={1} mb={2.5}>
                <Box display="flex" alignItems="center" gap={1}>
                  <PersonRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                  <Typography variant="body2">{contactName(viewRes)}{contactEmail(viewRes) ? ` · ${contactEmail(viewRes)}` : ''}</Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={1}>
                  <PhoneRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                  <Typography variant="body2">{contactPhone(viewRes)}</Typography>
                </Box>
              </Stack>

              {/* Notes + source */}
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>BOOKED VIA</Typography>
                  <Typography variant="body2">{viewRes.createdBySource}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>CREATED</Typography>
                  <Typography variant="body2">{dayjs(viewRes.createdAt).format('DD MMM, hh:mm A')}</Typography>
                </Grid>
                {viewRes.notes && (
                  <Grid item xs={12}>
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>NOTES</Typography>
                    <Typography variant="body2">{viewRes.notes}</Typography>
                  </Grid>
                )}
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setViewRes(null)}>Close</Button>
              <Button variant="contained" onClick={() => { setSelected(viewRes); setNextStatus(''); setViewRes(null); }}>Update status</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { position: 'relative' } }}>
        <DialogCloseButton onClose={() => setSelected(null)} />
        <DialogTitle sx={{ pr: 6 }}>Update Reservation</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 1 }}>
            <InputLabel>New Status</InputLabel>
            <Select label="New Status" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
              {RES_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdate} disabled={!nextStatus || updateMutation.isPending}>Update</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
