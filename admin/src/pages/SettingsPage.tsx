import {
  Box, Button, CircularProgress, Grid, Paper, Switch, TextField, Typography, FormControlLabel,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { settingsAdminApiCalls } from '../api';
import { errorMessage } from '../api/errorMessage';
import { useToast } from '../components/feedback/ToastProvider';
import { useEffect } from 'react';

export default function SettingsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: settings, isLoading } = useQuery({ queryKey: ['admin-settings'], queryFn: settingsAdminApiCalls.get });
  const { register, handleSubmit, control, reset } = useForm<any>();

  useEffect(() => {
    if (settings) reset(settings);
  }, [settings, reset]);

  const saveMutation = useMutation({
    mutationFn: (data: any) => settingsAdminApiCalls.update(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
      toast.success('Settings saved and applied across the platform.');
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  if (isLoading) return <Box display="flex" justifyContent="center" pt={6}><CircularProgress /></Box>;

  return (
    <Box>
      <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', mb: 4 }}>Restaurant profile, tax &amp; charges, availability, reservations and loyalty.</Typography>
      <Box component="form" onSubmit={handleSubmit((d) => saveMutation.mutate(d))}>
        <Paper sx={{ p: 4, borderRadius: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={3}>Restaurant Info</Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}><TextField label="Restaurant Name" fullWidth {...register('restaurantName')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Contact Phone" fullWidth {...register('contactPhone')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Contact Email" type="email" fullWidth {...register('contactEmail')} /></Grid>
            <Grid item xs={12}><TextField label="Address" fullWidth multiline rows={2} {...register('address')} /></Grid>
          </Grid>
        </Paper>

        <Paper sx={{ p: 4, borderRadius: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={3}>Tax & Charges</Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}><TextField label="GST %" type="number" fullWidth {...register('gstPercent')} inputProps={{ step: 0.5, min: 0 }} /></Grid>
            <Grid item xs={12} sm={6} md={3}><TextField label="Service Charge %" type="number" fullWidth {...register('serviceChargePercent')} inputProps={{ step: 0.5, min: 0 }} /></Grid>
            <Grid item xs={12} sm={6} md={3}><TextField label="Packaging Fee (₹)" type="number" fullWidth {...register('packagingFee')} inputProps={{ min: 0 }} /></Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Box display="flex" alignItems="center" gap={1} mt={1}>
                <Controller name="isTaxInclusive" control={control} render={({ field }) => (
                  <FormControlLabel control={<Switch {...field} checked={field.value} />} label="Tax Inclusive Pricing" />
                )} />
              </Box>
            </Grid>
          </Grid>
        </Paper>

        <Paper sx={{ p: 4, borderRadius: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={3}>Online Availability</Typography>
          <Grid container spacing={2}>
            {[
              { name: 'acceptingOnlineOrders', label: 'Accepting Online Orders' },
              { name: 'acceptingReservations', label: 'Accepting Reservations' },
              { name: 'acceptingBanquetInquiries', label: 'Accepting Banquet Inquiries' },
            ].map((item) => (
              <Grid item xs={12} sm={6} md={4} key={item.name}>
                <Controller
                  name={item.name}
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={<Switch {...field} checked={field.value} />}
                      label={item.label}
                    />
                  )}
                />
              </Grid>
            ))}
          </Grid>
        </Paper>

        <Paper sx={{ p: 4, borderRadius: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={3}>Reservations</Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}><TextField label="Lead Time (minutes)" type="number" fullWidth {...register('reservationLeadTimeMinutes')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Cancel Cutoff (minutes)" type="number" fullWidth {...register('reservationCancelCutoffMinutes')} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Default Duration (minutes)" type="number" fullWidth {...register('reservationDefaultDurationMinutes')} /></Grid>
            <Grid item xs={12} sm={6}>
              <Controller name="reservationAutoConfirm" control={control} render={({ field }) => (
                <FormControlLabel control={<Switch {...field} checked={field.value} />} label="Auto-confirm Reservations" />
              )} />
            </Grid>
          </Grid>
        </Paper>

        <Paper sx={{ p: 4, borderRadius: 3, mb: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={3}>Loyalty</Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}><TextField label="Points per ₹ Spent" type="number" fullWidth {...register('loyaltyPointsPerCurrency')} inputProps={{ step: 0.01, min: 0 }} /></Grid>
            <Grid item xs={12} sm={6}><TextField label="Max Redemption % of Order" type="number" fullWidth {...register('loyaltyRedemptionCapPercent')} inputProps={{ min: 0, max: 100 }} /></Grid>
          </Grid>
        </Paper>

        <Button type="submit" variant="contained" color="primary" size="large" disabled={saveMutation.isPending} sx={{ fontWeight: 700, px: 6 }}>
          Save All Settings
        </Button>
      </Box>
    </Box>
  );
}
