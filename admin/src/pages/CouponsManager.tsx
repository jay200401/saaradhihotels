import {
  Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControl, Grid, IconButton, InputLabel, MenuItem, Paper, Select, Stack, TextField, Typography,
  Table, TableBody, TableCell, TableHead, TableRow, Divider,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { couponsAdminApiCalls } from '../api';
import { errorMessage } from '../api/errorMessage';
import { useToast } from '../components/feedback/ToastProvider';
import { useConfirm } from '../components/feedback/ConfirmProvider';
import DialogCloseButton from '../components/form/DialogCloseButton';
import CustomFieldsEditor, { CustomField } from '../components/form/CustomFieldsEditor';
import ViewToggle, { useViewMode } from '../components/common/ViewToggle';
import dayjs from 'dayjs';

export default function CouponsManager() {
  const qc = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();
  const [view, setView] = useViewMode('coupons', 'grid');
  const [dialog, setDialog] = useState<{ open: boolean; editing?: any }>({ open: false });
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const { register, handleSubmit, reset, control, setValue } = useForm<any>();
  const { data: coupons = [], isLoading } = useQuery({ queryKey: ['admin-coupons'], queryFn: couponsAdminApiCalls.list });

  function openEdit(c?: any) {
    setDialog({ open: true, editing: c });
    if (c) {
      ['code', 'type', 'value', 'description', 'minOrderAmount', 'maxDiscountAmount', 'validFrom', 'validTo', 'usageLimitGlobal', 'usageLimitPerUser']
        .forEach((key) => setValue(key, (key === 'validFrom' || key === 'validTo') && c[key] ? dayjs(c[key]).format('YYYY-MM-DD') : c[key]));
      setCustomFields(c.customFields ?? []);
    } else { reset(); setCustomFields([]); }
  }

  const saveMutation = useMutation({
    mutationFn: (data: any) => {
      const payload = {
        ...data, value: Number(data.value), validFrom: new Date(data.validFrom), validTo: new Date(data.validTo),
        customFields: customFields.filter((f) => f.label.trim()),
      };
      return dialog.editing ? couponsAdminApiCalls.update(dialog.editing._id, payload) : couponsAdminApiCalls.create(payload);
    },
    onSuccess: (_res, data: any) => {
      qc.invalidateQueries({ queryKey: ['admin-coupons'] });
      toast.success(`Coupon "${String(data.code).toUpperCase()}" ${dialog.editing ? 'updated' : 'created'}.`);
      setDialog({ open: false }); reset();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id }: { id: string; code: string }) => couponsAdminApiCalls.delete(id),
    onSuccess: (_res, vars) => { qc.invalidateQueries({ queryKey: ['admin-coupons'] }); toast.success(`Coupon "${vars.code}" deleted.`); },
    onError: (err) => toast.error(errorMessage(err)),
  });

  async function handleDelete(c: any) {
    const ok = await confirm({
      title: 'Delete coupon?',
      message: <>Code <strong>{c.code}</strong> will stop working immediately for all customers.</>,
      confirmText: 'Delete coupon', tone: 'danger',
    });
    if (ok) deleteMutation.mutate({ id: c._id, code: c.code });
  }

  const list = coupons as any[];

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} gap={1} flexWrap="wrap">
        <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>Promotional codes with validity windows and usage limits.</Typography>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <ViewToggle value={view} onChange={setView} />
          <Button startIcon={<AddIcon />} variant="contained" onClick={() => openEdit()}>New Coupon</Button>
        </Stack>
      </Box>

      {isLoading ? <CircularProgress /> : view === 'grid' ? (
        <Grid container spacing={2}>
          {list.map((c: any) => (
            <Grid item xs={12} sm={6} md={4} key={c._id}>
              <Paper sx={{ p: 2.5, borderRadius: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                  <Box>
                    <Typography fontWeight={800} sx={{ fontFamily: 'monospace', fontSize: '1.1rem', color: 'primary.main' }}>{c.code}</Typography>
                    <Stack direction="row" spacing={1} mt={0.5}>
                      <Chip label={c.type === 'PERCENT' ? `${c.value}%` : `₹${c.value}`} color="secondary" size="small" />
                      <Chip label={c.isActive ? 'Active' : 'Inactive'} color={c.isActive ? 'success' : 'default'} size="small" />
                    </Stack>
                    <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                      Valid: {dayjs(c.validFrom).format('DD/MM')}–{dayjs(c.validTo).format('DD/MM/YY')} · Used: {c.usageCount}
                    </Typography>
                  </Box>
                  <Box>
                    <IconButton size="small" onClick={() => openEdit(c)}><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDelete(c)}><DeleteIcon fontSize="small" /></IconButton>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          ))}
          {!list.length && <Grid item xs={12}><Typography color="text.secondary">No coupons yet.</Typography></Grid>}
        </Grid>
      ) : (
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          <Table size="small">
            <TableHead><TableRow>
              <TableCell>Code</TableCell><TableCell>Value</TableCell><TableCell>Validity</TableCell><TableCell>Used</TableCell><TableCell>Status</TableCell><TableCell align="right">Actions</TableCell>
            </TableRow></TableHead>
            <TableBody>
              {!list.length ? (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>No coupons yet.</TableCell></TableRow>
              ) : list.map((c: any) => (
                <TableRow key={c._id} hover>
                  <TableCell sx={{ fontFamily: 'monospace', fontWeight: 800, color: 'primary.main' }}>{c.code}</TableCell>
                  <TableCell>{c.type === 'PERCENT' ? `${c.value}%` : `₹${c.value}`}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{dayjs(c.validFrom).format('DD/MM')}–{dayjs(c.validTo).format('DD/MM/YY')}</TableCell>
                  <TableCell>{c.usageCount}</TableCell>
                  <TableCell><Chip label={c.isActive ? 'Active' : 'Inactive'} color={c.isActive ? 'success' : 'default'} size="small" /></TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => openEdit(c)}><EditIcon fontSize="small" /></IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDelete(c)}><DeleteIcon fontSize="small" /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}

      <Dialog open={dialog.open} onClose={() => setDialog({ open: false })} maxWidth="sm" fullWidth PaperProps={{ sx: { position: 'relative' } }}>
        <DialogCloseButton onClose={() => setDialog({ open: false })} />
        <DialogTitle sx={{ pr: 6 }}>{dialog.editing ? 'Edit Coupon' : 'New Coupon'}</DialogTitle>
        <DialogContent dividers>
          <Box component="form" id="coupon-form" onSubmit={handleSubmit((d) => saveMutation.mutate(d))} pt={1}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}><TextField label="Code" fullWidth required {...register('code', { required: true })} /></Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Type</InputLabel>
                  <Controller name="type" control={control} render={({ field }) => <Select label="Type" {...field}><MenuItem value="PERCENT">Percentage</MenuItem><MenuItem value="FLAT">Flat Amount</MenuItem></Select>} />
                </FormControl>
              </Grid>
              <Grid item xs={12}><TextField label="Description (shown to staff)" fullWidth {...register('description')} /></Grid>
              <Grid item xs={12} sm={6}><TextField label="Value" type="number" fullWidth required {...register('value', { required: true })} /></Grid>
              <Grid item xs={12} sm={6}><TextField label="Min Order Amount" type="number" fullWidth {...register('minOrderAmount')} /></Grid>
              <Grid item xs={12} sm={6}><TextField label="Valid From" type="date" fullWidth InputLabelProps={{ shrink: true }} required {...register('validFrom', { required: true })} /></Grid>
              <Grid item xs={12} sm={6}><TextField label="Valid To" type="date" fullWidth InputLabelProps={{ shrink: true }} required {...register('validTo', { required: true })} /></Grid>
              <Grid item xs={12} sm={6}><TextField label="Global Usage Limit" type="number" fullWidth {...register('usageLimitGlobal')} /></Grid>
              <Grid item xs={12} sm={6}><TextField label="Per User Limit" type="number" fullWidth {...register('usageLimitPerUser')} /></Grid>
            </Grid>
            <Divider sx={{ my: 2 }} />
            <CustomFieldsEditor fields={customFields} onChange={setCustomFields} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialog({ open: false })}>Cancel</Button>
          <Button type="submit" form="coupon-form" variant="contained" disabled={saveMutation.isPending}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
