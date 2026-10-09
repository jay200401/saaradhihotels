import {
  Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  Grid, Paper, TextField, Typography, FormControl, InputLabel, Select, MenuItem, Stack, Divider,
  Table, TableBody, TableCell, TableHead, TableRow,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DeleteIcon from '@mui/icons-material/Delete';
import { IconButton } from '@mui/material';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { reservationsAdminApiCalls } from '../api';
import { errorMessage } from '../api/errorMessage';
import { useToast } from '../components/feedback/ToastProvider';
import { useConfirm } from '../components/feedback/ConfirmProvider';
import DialogCloseButton from '../components/form/DialogCloseButton';
import CustomFieldsEditor, { CustomField } from '../components/form/CustomFieldsEditor';
import ViewToggle, { useViewMode } from '../components/common/ViewToggle';
import dayjs from 'dayjs';

const emptyTable = () => ({ label: '', capacity: 4, zone: 'INDOOR', customFields: [] as CustomField[] });

const ZONE_COLORS: Record<string, string> = {
  INDOOR: '#1565c0',
  OUTDOOR: '#2e7d32',
  TERRACE: '#e65100',
};

export default function FloorPlan() {
  const qc = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [view, setView] = useViewMode('floor', 'grid');
  const [addDialog, setAddDialog] = useState(false);
  const [newTable, setNewTable] = useState(emptyTable());

  const { data: tables = [], isLoading } = useQuery({
    queryKey: ['admin-tables'],
    queryFn: reservationsAdminApiCalls.tables,
  });

  const { data: reservations = [] } = useQuery({
    queryKey: ['admin-reservations-floor', date],
    queryFn: () => reservationsAdminApiCalls.list({ date }),
  });

  const addTableMutation = useMutation({
    mutationFn: () => reservationsAdminApiCalls.createTable({ ...newTable, customFields: newTable.customFields.filter((f) => f.label.trim()) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-tables'] });
      toast.success(`Table "${newTable.label}" added · ${newTable.capacity} seats · ${newTable.zone}.`);
      setAddDialog(false);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  function openAddTable() { setNewTable(emptyTable()); setAddDialog(true); }

  const deleteTableMutation = useMutation({
    mutationFn: ({ id }: { id: string; label: string }) => reservationsAdminApiCalls.deleteTable(id),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['admin-tables'] });
      toast.success(`Table "${vars.label}" removed.`);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  async function handleDeleteTable(table: any) {
    const ok = await confirm({
      title: 'Remove table?',
      message: <>Table <strong>{table.label}</strong> ({table.capacity} seats) will be removed from the floor plan.</>,
      confirmText: 'Remove table', tone: 'danger',
    });
    if (ok) deleteTableMutation.mutate({ id: table._id, label: table.label });
  }

  function getTableStatus(tableId: string) {
    const now = dayjs();
    const res = (reservations as any[]).find((r: any) =>
      r.tableIds?.includes(tableId) &&
      ['CONFIRMED', 'PENDING'].includes(r.status) &&
      dayjs(r.startTime).isBefore(now.add(r.durationMinutes ?? 90, 'minute')) &&
      dayjs(r.startTime).isAfter(now.subtract(r.durationMinutes ?? 90, 'minute'))
    );
    if (res) return { status: 'OCCUPIED', reservation: res };
    const upcoming = (reservations as any[]).find((r: any) =>
      r.tableIds?.includes(tableId) && ['CONFIRMED'].includes(r.status)
    );
    if (upcoming) return { status: 'RESERVED', reservation: upcoming };
    return { status: 'FREE', reservation: null };
  }

  const zones = [...new Set((tables as any[]).map((t: any) => t.zone))];

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>Live table status across every zone for the selected date.</Typography>
        <Stack direction="row" spacing={2} alignItems="center">
          <ViewToggle value={view} onChange={setView} />
          <TextField label="Date" type="date" size="small" InputLabelProps={{ shrink: true }} value={date} onChange={(e) => setDate(e.target.value)} />
          <Button startIcon={<AddIcon />} variant="contained" onClick={openAddTable}>Add Table</Button>
        </Stack>
      </Box>

      <Stack direction="row" spacing={2} mb={3}>
        {[{ label: 'Free', color: '#2e7d32' }, { label: 'Reserved', color: '#f57c00' }, { label: 'Occupied', color: '#c62828' }].map((s) => (
          <Box key={s.label} display="flex" alignItems="center" gap={0.5}>
            <Box sx={{ width: 12, height: 12, borderRadius: 1, bgcolor: s.color }} />
            <Typography variant="caption">{s.label}</Typography>
          </Box>
        ))}
      </Stack>

      {isLoading ? <CircularProgress /> : view === 'grid' ? (
        zones.map((zone) => (
          <Box key={zone} mb={4}>
            <Typography variant="h6" fontWeight={700} mb={2} sx={{ color: ZONE_COLORS[zone] ?? '#333' }}>
              {zone}
            </Typography>
            <Grid container spacing={2}>
              {(tables as any[]).filter((t: any) => t.zone === zone).map((table: any) => {
                const { status } = getTableStatus(table._id);
                const bgColor = status === 'FREE' ? '#e8f5e9' : status === 'RESERVED' ? '#fff3e0' : '#ffebee';
                const borderColor = status === 'FREE' ? '#2e7d32' : status === 'RESERVED' ? '#f57c00' : '#c62828';
                return (
                  <Grid item xs={6} sm={4} md={3} lg={2} key={table._id}>
                    <Paper
                      sx={{
                        p: 2, textAlign: 'center', borderRadius: 2, bgcolor: bgColor,
                        border: `2px solid ${borderColor}`, position: 'relative',
                        cursor: 'default',
                        '&:hover .del-btn': { opacity: 1 },
                      }}
                    >
                      <IconButton
                        className="del-btn"
                        size="small"
                        onClick={() => handleDeleteTable(table)}
                        sx={{ position: 'absolute', top: 2, right: 2, opacity: 0, transition: 'opacity 0.15s', '&:hover': { color: 'error.main' } }}
                      >
                        <CloseRoundedIcon sx={{ fontSize: 15 }} />
                      </IconButton>
                      <Typography fontWeight={800} fontSize="1.1rem">{table.label}</Typography>
                      <Typography variant="caption" color="text.secondary" display="block">{table.capacity} seats</Typography>
                      <Chip
                        label={status}
                        size="small"
                        sx={{ mt: 0.5, bgcolor: borderColor, color: '#fff', fontWeight: 700, fontSize: '0.65rem' }}
                      />
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </Box>
        ))
      ) : (
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table size="small">
            <TableHead><TableRow>
              <TableCell>Label</TableCell><TableCell>Capacity</TableCell><TableCell>Zone</TableCell><TableCell>Status</TableCell><TableCell align="right">Actions</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {(tables as any[]).map((table: any) => {
                const { status } = getTableStatus(table._id);
                const color = status === 'FREE' ? '#2e7d32' : status === 'RESERVED' ? '#f57c00' : '#c62828';
                return (
                  <TableRow key={table._id} hover>
                    <TableCell sx={{ fontWeight: 700 }}>{table.label}</TableCell>
                    <TableCell>{table.capacity} seats</TableCell>
                    <TableCell><Chip label={table.zone} size="small" sx={{ bgcolor: `${ZONE_COLORS[table.zone] ?? '#333'}18`, color: ZONE_COLORS[table.zone] ?? '#333', fontWeight: 700 }} /></TableCell>
                    <TableCell><Chip label={status} size="small" sx={{ bgcolor: color, color: '#fff', fontWeight: 700, fontSize: '0.65rem' }} /></TableCell>
                    <TableCell align="right"><IconButton size="small" color="error" onClick={() => handleDeleteTable(table)}><DeleteIcon fontSize="small" /></IconButton></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Paper>
      )}

      <Dialog open={addDialog} onClose={() => setAddDialog(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { position: 'relative' } }}>
        <DialogCloseButton onClose={() => setAddDialog(false)} />
        <DialogTitle sx={{ pr: 6 }}>Add Table</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} pt={1}>
            <TextField label="Label (e.g. T5)" fullWidth value={newTable.label} onChange={(e) => setNewTable((p) => ({ ...p, label: e.target.value }))} />
            <TextField label="Capacity" type="number" fullWidth value={newTable.capacity} onChange={(e) => setNewTable((p) => ({ ...p, capacity: Number(e.target.value) }))} inputProps={{ min: 1 }} />
            <FormControl fullWidth>
              <InputLabel>Zone</InputLabel>
              <Select label="Zone" value={newTable.zone} onChange={(e) => setNewTable((p) => ({ ...p, zone: e.target.value }))}>
                {['INDOOR', 'OUTDOOR', 'TERRACE'].map((z) => <MenuItem key={z} value={z}>{z}</MenuItem>)}
              </Select>
            </FormControl>
            <Divider />
            <CustomFieldsEditor fields={newTable.customFields} onChange={(cf) => setNewTable((p) => ({ ...p, customFields: cf }))} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={() => addTableMutation.mutate()} disabled={!newTable.label || addTableMutation.isPending}>Add</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
