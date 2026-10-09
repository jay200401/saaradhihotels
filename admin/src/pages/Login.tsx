import { Alert, Box, Button, TextField, Typography, IconButton, InputAdornment } from '@mui/material';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { authAdminApi } from '../api';
import { useAdminAuthStore } from '../store/auth';

const COVER = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=78';

export default function Login() {
  const navigate = useNavigate();
  const setUser = useAdminAuthStore((s) => s.setUser);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<{ email: string; password: string }>();

  async function onSubmit(data: { email: string; password: string }) {
    try {
      setError('');
      const user = await authAdminApi.login(data);
      if (!['ADMIN', 'MANAGER', 'KITCHEN_STAFF', 'FRONT_DESK', 'DELIVERY_STAFF'].some((r) => user.roles?.includes(r))) {
        throw new Error('Access denied: insufficient role');
      }
      setUser(user);
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.error?.message ?? err.message ?? 'Login failed');
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex' }}>
      {/* Cover */}
      <Box
        sx={{
          display: { xs: 'none', md: 'block' },
          width: '46%',
          position: 'relative',
          bgcolor: '#3D0608',
          overflow: 'hidden',
        }}
      >
        <Box component="img" src={COVER} alt="" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(42,5,8,0.82) 0%, rgba(107,19,21,0.78) 100%)' }} />
        <Box sx={{ position: 'relative', zIndex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', p: 6 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.4 }}>
            <Box sx={{ width: 38, height: 38, borderRadius: 2, bgcolor: 'rgba(244,200,17,0.15)', border: '1px solid rgba(244,200,17,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F4C811', fontWeight: 800 }}>
              S
            </Box>
            <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.15rem', letterSpacing: '-0.01em' }}>
              Saaradhi
            </Typography>
          </Box>
          <Box>
            <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '2rem', lineHeight: 1.2, mb: 1.5, letterSpacing: '-0.02em' }}>
              Run the restaurant<br />from one console.
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: 340 }}>
              Orders, kitchen, reservations, banquets and reports — all in real time.
            </Typography>
          </Box>
          <Typography sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem' }}>
            Staff access only · Authorised personnel
          </Typography>
        </Box>
      </Box>

      {/* Form */}
      <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#F7F6F3', px: { xs: 2.5, sm: 5 } }}>
        <Box sx={{ width: '100%', maxWidth: 380 }}>
          {/* Mobile brand */}
          <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1.3, mb: 4 }}>
            <Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: '#6B1315', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F4C811', fontWeight: 800 }}>
              S
            </Box>
            <Typography sx={{ fontWeight: 800, fontSize: '1.1rem' }}>Saaradhi Admin</Typography>
          </Box>

          <Typography sx={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#6B1315', mb: 1.2 }}>
            Admin Console
          </Typography>
          <Typography sx={{ fontWeight: 800, fontSize: '1.7rem', letterSpacing: '-0.02em', mb: 0.8 }}>
            Sign in
          </Typography>
          <Typography sx={{ color: '#8A8681', fontSize: '0.9rem', mb: 4 }}>
            Enter your staff credentials to continue.
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, mb: 0.8, color: '#5C5854' }}>Email</Typography>
            <TextField type="email" fullWidth placeholder="you@saaradhi.in" sx={{ mb: 2.5 }} {...register('email', { required: true })} />
            <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, mb: 0.8, color: '#5C5854' }}>Password</Typography>
            <TextField
              type={showPassword ? 'text' : 'password'}
              fullWidth
              placeholder="••••••••"
              sx={{ mb: 3.5 }}
              {...register('password', { required: true })}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword((v) => !v)} edge="end" size="small" tabIndex={-1}>
                      {showPassword ? <VisibilityOffRoundedIcon fontSize="small" /> : <VisibilityRoundedIcon fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button type="submit" variant="contained" color="primary" fullWidth size="large" disabled={isSubmitting} sx={{ py: 1.35, fontWeight: 700, fontSize: '0.95rem' }}>
              {isSubmitting ? 'Signing in…' : 'Sign In'}
            </Button>
          </Box>

          <Typography sx={{ fontSize: '0.78rem', color: '#B0ABA4', textAlign: 'center', mt: 4 }}>
            Trouble signing in? Contact your system administrator.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
