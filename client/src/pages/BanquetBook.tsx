import {
  Alert, Box, Button, CircularProgress, Container, FormControl, Grid, InputLabel, MenuItem,
  Paper, Select, Slider, Step, StepLabel, Stepper, TextField, Typography, Divider,
} from '@mui/material';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { banquetApi } from '../api/banquet';

interface BookingForm {
  date: string;
  timeSlotLabel: string;
  guestCount: number;
  packageName: string;
  notes: string;
}

const STEPS = ['Choose Date & Time', 'Select Package', 'Confirm & Pay'];

export default function BanquetBook() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [quote, setQuote] = useState<any>(null);
  const [error, setError] = useState('');

  const { data: hall, isLoading } = useQuery({
    queryKey: ['banquet-hall', slug],
    queryFn: () => banquetApi.hall(slug!),
    enabled: !!slug,
  });

  const { data: packages = [] } = useQuery({
    queryKey: ['banquet-packages'],
    queryFn: () => banquetApi.packages(slug),
  });

  const { register, handleSubmit, control, watch, setValue } = useForm<BookingForm>({
    defaultValues: { date: '', timeSlotLabel: '', guestCount: hall?.capacityMin ?? 50, packageName: '', notes: '' },
  });

  const guestCount = watch('guestCount');
  const timeSlotLabel = watch('timeSlotLabel');
  const packageName = watch('packageName');
  const date = watch('date');

  const quoteMutation = useMutation({
    mutationFn: () =>
      banquetApi.quote({ hallSlug: slug!, date, timeSlotLabel, guestCount: Number(guestCount), packageName }),
    onSuccess: (data) => { setQuote(data); setStep(2); },
    onError: (err: any) => setError(err?.response?.data?.error?.message ?? 'Could not compute quote.'),
  });

  const bookMutation = useMutation({
    mutationFn: () =>
      banquetApi.createBooking({ hallSlug: slug!, date, timeSlotLabel, guestCount: Number(guestCount), packageName, notes: watch('notes') }),
    onSuccess: (data: any) => navigate('/banquet/bookings'),
    onError: (err: any) => setError(err?.response?.data?.error?.message ?? 'Booking failed.'),
  });

  if (isLoading || !hall) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Typography variant="h4" fontWeight={800} color="primary" mb={1}>Book {hall.name}</Typography>
      <Stepper activeStep={step} sx={{ mb: 5 }}>
        {STEPS.map((l) => <Step key={l}><StepLabel>{l}</StepLabel></Step>)}
      </Stepper>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {step === 0 && (
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField label="Date" type="date" fullWidth InputLabelProps={{ shrink: true }} required {...register('date', { required: true })} />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Time Slot</InputLabel>
                <Controller
                  name="timeSlotLabel"
                  control={control}
                  render={({ field }) => (
                    <Select label="Time Slot" {...field}>
                      {hall.availableTimeSlots.map((s) => (
                        <MenuItem key={s.label} value={s.label}>{s.label}</MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Guest Count: <strong>{guestCount}</strong>
              </Typography>
              <Slider
                value={Number(guestCount)}
                min={hall.capacityMin}
                max={hall.capacityMax}
                step={5}
                marks
                valueLabelDisplay="auto"
                onChange={(_e, v) => setValue('guestCount', v as number)}
                color="primary"
              />
              <Box display="flex" justifyContent="space-between">
                <Typography variant="caption">{hall.capacityMin} min</Typography>
                <Typography variant="caption">{hall.capacityMax} max</Typography>
              </Box>
            </Grid>
          </Grid>
          <Button variant="contained" color="primary" fullWidth sx={{ mt: 4 }} onClick={() => setStep(1)} disabled={!date || !timeSlotLabel}>
            Continue
          </Button>
        </Paper>
      )}

      {step === 1 && (
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={3}>Select Package</Typography>
          <Grid container spacing={2}>
            {packages.map((pkg: any) => (
              <Grid item xs={12} key={pkg._id}>
                <Paper
                  variant="outlined"
                  sx={{ p: 2.5, cursor: 'pointer', borderColor: packageName === pkg.name ? 'primary.main' : 'divider', borderWidth: packageName === pkg.name ? 2 : 1 }}
                  onClick={() => setValue('packageName', pkg.name)}
                >
                  <Box display="flex" justifyContent="space-between">
                    <Typography fontWeight={700}>{pkg.name}</Typography>
                    <Typography fontWeight={700} color="primary">₹{pkg.perHeadPrice}/person</Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">{pkg.includedItems?.join(' · ')}</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
          <TextField label="Special notes (optional)" fullWidth multiline rows={2} sx={{ mt: 3 }} {...register('notes')} />
          <Box display="flex" gap={2} mt={4}>
            <Button variant="outlined" onClick={() => setStep(0)}>Back</Button>
            <Button variant="contained" color="primary" sx={{ flex: 1 }} onClick={() => quoteMutation.mutate()} disabled={!packageName || quoteMutation.isPending}>
              {quoteMutation.isPending ? <CircularProgress size={20} color="inherit" /> : 'Get Quote'}
            </Button>
          </Box>
        </Paper>
      )}

      {step === 2 && quote && (
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={3}>Your Booking Summary</Typography>
          <Divider sx={{ mb: 2 }} />
          {[
            ['Hall', quote.hall.name],
            ['Date', date],
            ['Time Slot', timeSlotLabel],
            ['Guests', String(quote.guestCount)],
            ['Package', quote.packageName ?? '—'],
            ['Base Hall Charge', `₹${quote.basePrice?.toLocaleString('en-IN')}`],
            ['Per Head Charge', `₹${(quote.perHeadPrice + (quote.packagePerHeadPrice ?? 0))}/person`],
            ['Total Amount', `₹${quote.totalAmount?.toLocaleString('en-IN')}`],
            ['Advance Required', `₹${quote.advanceAmount?.toLocaleString('en-IN')} (${quote.advancePercentageRequired}%)`],
          ].map(([label, val]) => (
            <Box key={label} display="flex" justifyContent="space-between" mb={0.8}>
              <Typography variant="body2" color="text.secondary">{label}</Typography>
              <Typography variant="body2" fontWeight={600}>{val}</Typography>
            </Box>
          ))}
          <Divider sx={{ my: 2 }} />
          <Alert severity="info" sx={{ mb: 3 }}>Advance deposit of ₹{quote.advanceAmount?.toLocaleString('en-IN')} required to confirm your booking.</Alert>
          <Box display="flex" gap={2}>
            <Button variant="outlined" onClick={() => setStep(1)}>Back</Button>
            <Button
              variant="contained"
              color="primary"
              sx={{ flex: 1 }}
              onClick={() => bookMutation.mutate()}
              disabled={bookMutation.isPending}
            >
              {bookMutation.isPending ? <CircularProgress size={20} color="inherit" /> : 'Confirm Booking'}
            </Button>
          </Box>
        </Paper>
      )}
    </Container>
  );
}
