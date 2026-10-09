import { useState } from 'react';
import { Box, Button, Checkbox, CircularProgress, FormControlLabel, Grid, TextField, Typography, Alert } from '@mui/material';
import MyLocationRoundedIcon from '@mui/icons-material/MyLocationRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import { getCurrentLocationAddress } from '../../utils/geolocation';
import MapEmbed from '../common/MapEmbed';

export interface AddressFormData {
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
  coordinates?: { lat: number; lng: number };
}

interface Props {
  initial?: Partial<AddressFormData>;
  onSave: (data: AddressFormData) => void;
  onCancel?: () => void;
  saving?: boolean;
  showDefaultToggle?: boolean;
}

const empty: AddressFormData = { label: '', line1: '', line2: '', city: '', state: '', pincode: '', isDefault: false };

export default function AddressForm({ initial, onSave, onCancel, saving, showDefaultToggle = true }: Props) {
  const [form, setForm] = useState<AddressFormData>({ ...empty, ...initial });
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState('');

  const set = <K extends keyof AddressFormData>(key: K, val: AddressFormData[K]) => setForm((f) => ({ ...f, [key]: val }));

  async function useCurrentLocation() {
    setLocating(true);
    setLocateError('');
    try {
      const detected = await getCurrentLocationAddress();
      setForm((f) => ({
        ...f,
        line1: detected.line1 || f.line1,
        city: detected.city || f.city,
        state: detected.state || f.state,
        pincode: detected.pincode || f.pincode,
        coordinates: { lat: detected.lat, lng: detected.lng },
      }));
    } catch (err) {
      setLocateError(err instanceof Error ? err.message : 'Could not detect your location.');
    } finally {
      setLocating(false);
    }
  }

  return (
    <Box component="form" onSubmit={(e) => { e.preventDefault(); onSave(form); }}>
      <Button
        type="button" variant="outlined" size="small" onClick={useCurrentLocation} disabled={locating}
        startIcon={locating ? <CircularProgress size={14} /> : <MyLocationRoundedIcon sx={{ fontSize: 16 }} />}
        sx={{ mb: 2 }}
      >
        {locating ? 'Detecting your location…' : 'Use my current location'}
      </Button>
      {locateError && <Alert severity="warning" sx={{ mb: 2 }} onClose={() => setLocateError('')}>{locateError}</Alert>}

      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField label="Label (e.g. Home, Work)" required fullWidth value={form.label} onChange={(e) => set('label', e.target.value)} />
        </Grid>
        <Grid item xs={12}>
          <TextField label="Address Line 1" required fullWidth value={form.line1} onChange={(e) => set('line1', e.target.value)} />
        </Grid>
        <Grid item xs={12}>
          <TextField label="Address Line 2 (optional)" fullWidth value={form.line2} onChange={(e) => set('line2', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField label="City" required fullWidth value={form.city} onChange={(e) => set('city', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField label="State" required fullWidth value={form.state} onChange={(e) => set('state', e.target.value)} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField label="Pincode" required fullWidth value={form.pincode} onChange={(e) => set('pincode', e.target.value)} />
        </Grid>
      </Grid>

      {form.coordinates && (
        <Box sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75, color: '#2e7d32' }}>
            <PlaceRoundedIcon sx={{ fontSize: 17 }} />
            <Typography variant="caption" fontWeight={700}>Location pinned — saved with this address</Typography>
          </Box>
          <MapEmbed lat={form.coordinates.lat} lng={form.coordinates.lng} height={180} />
        </Box>
      )}

      {showDefaultToggle && (
        <FormControlLabel
          sx={{ mt: 1 }}
          control={<Checkbox checked={!!form.isDefault} onChange={(e) => set('isDefault', e.target.checked)} />}
          label={<Typography variant="body2">Set as my primary address</Typography>}
        />
      )}

      <Box display="flex" gap={2} mt={2}>
        <Button type="submit" variant="contained" color="primary" disabled={saving || !form.label || !form.line1 || !form.city || !form.state || !form.pincode}>
          {saving ? 'Saving…' : 'Save Address'}
        </Button>
        {onCancel && <Button variant="outlined" onClick={onCancel} type="button">Cancel</Button>}
      </Box>
    </Box>
  );
}
