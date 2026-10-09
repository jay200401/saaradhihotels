import { Box, Button, Grid, TextField, Typography, Link as MuiLink, Alert, IconButton, InputAdornment } from '@mui/material';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { authApi } from '../../api/auth';
import { useAuthStore } from '../../store/auth';
import { IMAGES, FALLBACK_MAROON } from '../../app/images';

interface LoginForm {
  email: string;
  password: string;
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const setUser = useAuthStore((s) => s.setUser);
  const from = (location.state as any)?.from?.pathname ?? '/';
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { isSubmitting } } = useForm<LoginForm>();

  async function onSubmit(data: LoginForm) {
    try {
      setError('');
      const user = await authApi.login(data);
      setUser(user);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.error?.message ?? 'Login failed. Please try again.');
    }
  }

  return (
    <Box sx={{ minHeight: { xs: 'calc(100vh - 56px)', sm: 'calc(100vh - 64px)' }, display: 'flex' }}>
      <Grid container sx={{ flex: 1 }}>
        {/* Brand Panel */}
        <Grid
          item
          xs={false}
          md={5}
          sx={{
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            justifyContent: 'center',
            px: 6,
            bgcolor: FALLBACK_MAROON,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Photo backdrop */}
          <Box
            component="img"
            src={IMAGES.interiorMoody}
            alt=""
            sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(42,5,8,0.82) 0%, rgba(107,19,21,0.78) 100%)' }} />
          {/* Content */}
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Typography
              sx={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontWeight: 800,
                fontSize: '2.2rem',
                color: '#F4C811',
                letterSpacing: '0.04em',
                mb: 0.5,
              }}
            >
              Saaradhi
            </Typography>
            <Typography sx={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.22em', textTransform: 'uppercase', mb: 4 }}>
              Restaurant &amp; Banquets
            </Typography>
            <Box sx={{ width: 40, height: 3, bgcolor: '#F4C811', borderRadius: 2, mb: 4 }} />
            <Typography
              sx={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontWeight: 600,
                fontSize: '1.5rem',
                color: '#fff',
                lineHeight: 1.5,
                mb: 3,
                fontStyle: 'italic',
              }}
            >
              "Every meal at Saaradhi is a story worth telling."
            </Typography>
            <Typography sx={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.45)', lineHeight: 1.7 }}>
              Sign in to access your orders, reservations,
              loyalty points, and saved addresses.
            </Typography>

            {/* Decorative numbers */}
            <Box sx={{ mt: 6, display: 'flex', gap: 4 }}>
              {[{ v: '25+', l: 'Years' }, { v: '10K+', l: 'Guests/mo' }, { v: '4.9', l: 'Rating' }].map((item) => (
                <Box key={item.l}>
                  <Typography sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, fontSize: '1.4rem', color: '#F4C811', lineHeight: 1 }}>
                    {item.v}
                  </Typography>
                  <Typography sx={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', mt: 0.3 }}>
                    {item.l}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Grid>

        {/* Form Panel */}
        <Grid
          item
          xs={12}
          md={7}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: '#FDFBF7',
            px: { xs: 2, sm: 4 },
            py: { xs: 6, md: 8 },
          }}
        >
          <Box sx={{ width: '100%', maxWidth: 420 }}>
            {/* Mobile logo */}
            <Box sx={{ display: { xs: 'block', md: 'none' }, textAlign: 'center', mb: 4 }}>
              <Typography
                component={Link}
                to="/"
                sx={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  fontWeight: 800,
                  fontSize: '1.8rem',
                  color: '#6B1315',
                  letterSpacing: '0.04em',
                  textDecoration: 'none',
                }}
              >
                Saaradhi
              </Typography>
            </Box>

            <Typography
              sx={{
                fontSize: '0.65rem',
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: '#6B1315',
                mb: 1.5,
              }}
            >
              Welcome Back
            </Typography>
            <Typography
              sx={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontWeight: 700,
                fontSize: '2rem',
                color: '#1C1C1C',
                mb: 0.5,
              }}
            >
              Sign In
            </Typography>
            <Typography sx={{ color: '#888', fontSize: '0.9rem', mb: 4 }}>
              New here?{' '}
              <MuiLink
                component={Link}
                to="/auth/register"
                sx={{ color: '#6B1315', fontWeight: 700, '&:hover': { textDecoration: 'underline' } }}
              >
                Create an account
              </MuiLink>
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
              <TextField
                label="Email Address"
                type="email"
                fullWidth
                size="small"
                sx={{ mb: 2.5 }}
                {...register('email', { required: true })}
              />
              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                fullWidth
                size="small"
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
              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                disabled={isSubmitting}
                sx={{ py: 1.4, fontWeight: 700, fontSize: '0.95rem', borderRadius: 2, mb: 2 }}
              >
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </Box>

            <Typography sx={{ fontSize: '0.78rem', color: '#aaa', textAlign: 'center', mt: 3 }}>
              By signing in you agree to our Terms of Service and Privacy Policy.
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
