import {
  Avatar, Box, Button, Container, Grid, Paper, TextField, Typography, Alert, Chip,
  IconButton, Stack, Switch, FormControlLabel,
} from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { userApi } from '../../api/user';
import { useAuthStore } from '../../store/auth';

const MAROON = '#6B1315';
const TIER_COLORS: Record<string, string> = { BRONZE: '#cd7f32', SILVER: '#c0c0c0', GOLD: '#FFD700', PLATINUM: '#e5e4e2' };

const TABS = [
  { key: 'details', label: 'Personal Details', icon: <PersonOutlineRoundedIcon fontSize="small" /> },
  { key: 'password', label: 'Change Password', icon: <LockOutlinedIcon fontSize="small" /> },
  { key: 'addresses', label: 'Addresses', icon: <LocationOnOutlinedIcon fontSize="small" /> },
  { key: 'payments', label: 'Payment Methods', icon: <CreditCardOutlinedIcon fontSize="small" /> },
];

export default function ProfilePage() {
  const qc = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  const { data: user, isLoading } = useQuery({ queryKey: ['me'], queryFn: userApi.getMe });
  const { data: addresses = [] } = useQuery({ queryKey: ['addresses'], queryFn: userApi.getAddresses });
  const { data: paymentMethods = [] } = useQuery({ queryKey: ['payment-methods'], queryFn: userApi.getPaymentMethods });

  const [tab, setTab] = useState('details');

  const { register, handleSubmit, formState: { isSubmitting } } = useForm({ values: { name: user?.name ?? '', marketingConsent: user?.marketingConsent ?? false } });
  const profileMutation = useMutation({
    mutationFn: (data: { name: string; marketingConsent: boolean }) => userApi.updateMe(data),
    onSuccess: (updated) => { setUser(updated); qc.invalidateQueries({ queryKey: ['me'] }); },
  });

  const pwForm = useForm<{ currentPassword: string; newPassword: string; confirmPassword: string }>();
  const pwMutation = useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) => userApi.changePassword(data),
    onSuccess: () => pwForm.reset(),
  });

  const [pmForm, setPmForm] = useState({ label: '', brand: '', last4: '' });
  const [addingPm, setAddingPm] = useState(false);
  const addPmMutation = useMutation({
    mutationFn: () => userApi.addPaymentMethod({ ...pmForm, isDefault: paymentMethods.length === 0 }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['payment-methods'] }); setPmForm({ label: '', brand: '', last4: '' }); setAddingPm(false); },
  });
  const deletePmMutation = useMutation({
    mutationFn: (id: string) => userApi.deletePaymentMethod(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['payment-methods'] }),
  });

  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];

  if (isLoading || !user) return null;

  return (
    <Box sx={{ bgcolor: '#FBF8F3', minHeight: '80vh', py: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg">
        <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: MAROON, mb: 1 }}>
          My Account
        </Typography>
        <Typography sx={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700, fontSize: { xs: '1.8rem', md: '2.2rem' }, color: '#1C1C1C', mb: 3.5 }}>
          Profile & Settings
        </Typography>

        <Grid container spacing={3}>
          {/* LEFT: identity card + nav */}
          <Grid item xs={12} md={3.5}>
            <Paper sx={{ borderRadius: 3, overflow: 'hidden', position: { md: 'sticky' }, top: { md: 24 } }}>
              <Box sx={{ p: 3, textAlign: 'center', background: 'linear-gradient(160deg, #6B1315 0%, #450d0f 100%)' }}>
                <Avatar sx={{ bgcolor: '#F4C811', color: '#1a1a1a', width: 68, height: 68, fontSize: 26, fontWeight: 800, mx: 'auto', mb: 1.5, border: '3px solid rgba(255,255,255,0.2)' }}>
                  {user.name[0].toUpperCase()}
                </Avatar>
                <Typography fontWeight={800} sx={{ color: '#fff' }}>{user.name}</Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.65)' }}>{user.email}</Typography>
                <Box mt={1.5}>
                  <Chip size="small" icon={<EmojiEventsIcon sx={{ color: '#1a1a1a !important', fontSize: '15px !important' }} />}
                    label={`${user.loyaltyTier} · ${user.loyaltyPoints} pts`}
                    sx={{ bgcolor: TIER_COLORS[user.loyaltyTier] ?? '#cd7f32', color: '#1a1a1a', fontWeight: 700 }} />
                </Box>
                <Button component={Link} to="/account/loyalty" size="small" endIcon={<ChevronRightRoundedIcon sx={{ fontSize: 16 }} />}
                  sx={{ mt: 1.5, bgcolor: 'rgba(255,255,255,0.12)', color: '#fff', fontWeight: 600, borderRadius: 5, px: 1.5, '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }}>
                  View rewards
                </Button>
              </Box>
              <Stack sx={{ p: 1 }}>
                {TABS.map((t) => {
                  const active = tab === t.key;
                  return (
                    <Box key={t.key} onClick={() => setTab(t.key)}
                      sx={{
                        display: 'flex', alignItems: 'center', gap: 1.25, px: 2, py: 1.4, borderRadius: 2, cursor: 'pointer',
                        color: active ? MAROON : 'text.secondary', bgcolor: active ? 'rgba(107,19,21,0.07)' : 'transparent',
                        fontWeight: active ? 700 : 500, transition: 'all 0.15s',
                        '&:hover': { bgcolor: 'rgba(107,19,21,0.05)', color: MAROON },
                      }}>
                      {t.icon}
                      <Typography sx={{ fontSize: '0.88rem', fontWeight: 'inherit' }}>{t.label}</Typography>
                      {active && <ChevronRightRoundedIcon sx={{ fontSize: 16, ml: 'auto' }} />}
                    </Box>
                  );
                })}
              </Stack>
            </Paper>
          </Grid>

          {/* RIGHT: active panel */}
          <Grid item xs={12} md={8.5}>
            <Paper sx={{ p: { xs: 2.75, md: 4 }, borderRadius: 3, minHeight: 420 }}>
              {tab === 'details' && (
                <Box>
                  <Typography variant="h6" fontWeight={800} mb={2.5}>Personal Details</Typography>
                  {profileMutation.isSuccess && <Alert severity="success" sx={{ mb: 2 }}>Profile updated.</Alert>}
                  <Box component="form" onSubmit={handleSubmit((d) => profileMutation.mutate(d))}>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <TextField label="Full Name" fullWidth {...register('name', { required: true })} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField label="Email" fullWidth value={user.email} disabled helperText="Contact support to change your email" />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField label="Phone" fullWidth value={user.phone} disabled helperText="Contact support to change your phone" />
                      </Grid>
                    </Grid>
                    <FormControlLabel sx={{ mt: 1.5 }} control={<Switch {...register('marketingConsent')} defaultChecked={user.marketingConsent} />}
                      label={<Typography variant="body2">Send me offers and updates</Typography>} />
                    <Box mt={2}>
                      <Button type="submit" variant="contained" color="primary" disabled={isSubmitting || profileMutation.isPending}>Save Changes</Button>
                    </Box>
                  </Box>
                </Box>
              )}

              {tab === 'password' && (
                <Box>
                  <Typography variant="h6" fontWeight={800} mb={2.5}>Change Password</Typography>
                  {pwMutation.isSuccess && <Alert severity="success" sx={{ mb: 2 }}>Password updated.</Alert>}
                  {pwMutation.isError && <Alert severity="error" sx={{ mb: 2 }}>{(pwMutation.error as any)?.response?.data?.error?.message ?? 'Could not update password.'}</Alert>}
                  <Box component="form" onSubmit={pwForm.handleSubmit((d) => {
                    if (d.newPassword !== d.confirmPassword) { pwForm.setError('confirmPassword', { message: 'Passwords do not match' }); return; }
                    pwMutation.mutate({ currentPassword: d.currentPassword, newPassword: d.newPassword });
                  })}>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <TextField label="Current Password" type="password" fullWidth {...pwForm.register('currentPassword', { required: true })} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField label="New Password" type="password" fullWidth {...pwForm.register('newPassword', { required: true, minLength: 8 })} />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField label="Confirm New Password" type="password" fullWidth
                          {...pwForm.register('confirmPassword', { required: true })}
                          error={!!pwForm.formState.errors.confirmPassword}
                          helperText={pwForm.formState.errors.confirmPassword?.message}
                        />
                      </Grid>
                    </Grid>
                    <Box mt={2}>
                      <Button type="submit" variant="contained" color="primary" disabled={pwMutation.isPending}>Update Password</Button>
                    </Box>
                  </Box>
                </Box>
              )}

              {tab === 'addresses' && (
                <Box>
                  <Typography variant="h6" fontWeight={800} mb={2.5}>Addresses</Typography>
                  {defaultAddress ? (
                    <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'rgba(107,19,21,0.04)', mb: 2 }}>
                      <Box display="flex" alignItems="center" gap={0.75} mb={0.5}>
                        <StarRoundedIcon sx={{ fontSize: 16, color: '#F4C811' }} />
                        <Typography fontWeight={700} fontSize="0.9rem">{defaultAddress.label}</Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {defaultAddress.line1}, {defaultAddress.city}, {defaultAddress.state} – {defaultAddress.pincode}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography color="text.secondary" mb={2}>No saved addresses yet.</Typography>
                  )}
                  <Button component={Link} to="/account/addresses" variant="outlined" endIcon={<ChevronRightRoundedIcon />}>
                    {addresses.length > 1 ? `Manage all ${addresses.length} addresses` : 'Manage addresses'}
                  </Button>
                </Box>
              )}

              {tab === 'payments' && (
                <Box>
                  <Typography variant="h6" fontWeight={800} mb={2.5}>Saved Payment Methods</Typography>
                  {!paymentMethods.length && !addingPm && <Typography color="text.secondary" mb={2}>No saved payment methods yet.</Typography>}
                  <Stack spacing={1.25} mb={2}>
                    {paymentMethods.map((pm) => (
                      <Box key={pm._id} display="flex" alignItems="center" justifyContent="space-between" sx={{ p: 1.75, borderRadius: 2, border: '1px solid rgba(0,0,0,0.08)' }}>
                        <Box display="flex" alignItems="center" gap={1.5}>
                          <CreditCardOutlinedIcon sx={{ color: MAROON }} />
                          <Box>
                            <Typography fontWeight={700} fontSize="0.9rem">{pm.label} · {pm.brand} •••• {pm.last4}</Typography>
                            {pm.isDefault && <Typography variant="caption" color="text.secondary">Default</Typography>}
                          </Box>
                        </Box>
                        <IconButton size="small" color="error" onClick={() => deletePmMutation.mutate(pm._id)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton>
                      </Box>
                    ))}
                  </Stack>

                  {addingPm ? (
                    <Box component="form" onSubmit={(e) => { e.preventDefault(); addPmMutation.mutate(); }}>
                      <Grid container spacing={1.5}>
                        <Grid item xs={12} sm={4}><TextField label="Label" fullWidth size="small" value={pmForm.label} onChange={(e) => setPmForm((f) => ({ ...f, label: e.target.value }))} required /></Grid>
                        <Grid item xs={12} sm={4}><TextField label="Brand (e.g. Visa)" fullWidth size="small" value={pmForm.brand} onChange={(e) => setPmForm((f) => ({ ...f, brand: e.target.value }))} required /></Grid>
                        <Grid item xs={12} sm={4}><TextField label="Last 4 digits" fullWidth size="small" value={pmForm.last4} onChange={(e) => setPmForm((f) => ({ ...f, last4: e.target.value.replace(/\D/g, '').slice(0, 4) }))} required inputProps={{ maxLength: 4 }} /></Grid>
                      </Grid>
                      <Box display="flex" gap={1.5} mt={2}>
                        <Button type="submit" variant="contained" disabled={addPmMutation.isPending || pmForm.last4.length !== 4}>Save Card</Button>
                        <Button variant="outlined" onClick={() => setAddingPm(false)}>Cancel</Button>
                      </Box>
                      <Typography variant="caption" color="text.secondary" display="block" mt={1.5}>
                        For your safety we only store a label and the last 4 digits — never your full card number.
                      </Typography>
                    </Box>
                  ) : (
                    <Button startIcon={<AddRoundedIcon />} variant="outlined" onClick={() => setAddingPm(true)}>Add Payment Method</Button>
                  )}
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
