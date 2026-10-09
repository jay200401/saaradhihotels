import {
  Box, Button, Grid, TextField, Typography, Link as MuiLink, Alert, FormControlLabel, Checkbox,
  IconButton, InputAdornment,
} from '@mui/material';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { authApi } from '../../api/auth';
import { useAuthStore } from '../../store/auth';
import { IMAGES, FALLBACK_DARK } from '../../app/images';

interface RegisterForm {
  name: string;
  email: string;
  phone: string;
  password: string;
  marketingConsent: boolean;
}

const PERKS = [
  'Track orders in real-time',
  'Save multiple delivery addresses',
  'Earn loyalty points on every order',
  'Priority banquet booking',
];

export default function Register() {
  const navigate = useNavigate();
  const setUser = useAuthStore((s) => s.setUser);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { isSubmitting } } = useForm<RegisterForm>();

  async function onSubmit(data: RegisterForm) {
    try {
      setError('');
      const user = await authApi.register(data);
      setUser(user);
      navigate('/', { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.error?.message ?? 'Registration failed. Please try again.');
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
            bgcolor: FALLBACK_DARK,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Box
            component="img"
            src={IMAGES.chefPlating}
            alt=""
            sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(28,28,28,0.9) 0%, rgba(42,5,8,0.86) 55%, rgba(107,19,21,0.82) 100%)' }} />
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Typography
              component={Link}
              to="/"
              sx={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontWeight: 800,
                fontSize: '2.2rem',
                color: '#F4C811',
                letterSpacing: '0.04em',
                mb: 0.5,
                display: 'block',
                textDecoration: 'none',
              }}
            >
              Saaradhi
            </Typography>
            <Typography sx={{ fontSize: '0.62rem', color: 'rgba(255,255,255,0.35)', letterSpacing: '0.22em', textTransform: 'uppercase', mb: 4 }}>
              Restaurant &amp; Banquets
            </Typography>
            <Box sx={{ width: 40, height: 3, bgcolor: '#F4C811', borderRadius: 2, mb: 4 }} />
            <Typography
              sx={{
                fontFamily: '"Playfair Display", serif',
                fontSize: '1.3rem',
                color: '#fff',
                fontWeight: 600,
                lineHeight: 1.5,
                mb: 4,
              }}
            >
              Join Saaradhi and unlock a world of dining privileges.
            </Typography>

            <Box>
              {PERKS.map((perk) => (
                <Box key={perk} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.8 }}>
                  <Box
                    sx={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      bgcolor: 'rgba(244,200,17,0.15)',
                      border: '1px solid rgba(244,200,17,0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#F4C811' }} />
                  </Box>
                  <Typography sx={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.65)' }}>
                    {perk}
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
          <Box sx={{ width: '100%', maxWidth: 460 }}>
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
              Get Started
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
              Create Account
            </Typography>
            <Typography sx={{ color: '#888', fontSize: '0.9rem', mb: 4 }}>
              Already a member?{' '}
              <MuiLink
                component={Link}
                to="/auth/login"
                sx={{ color: '#6B1315', fontWeight: 700, '&:hover': { textDecoration: 'underline' } }}
              >
                Sign in here
              </MuiLink>
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    label="Full Name"
                    fullWidth
                    size="small"
                    {...register('name', { required: true })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Email Address"
                    type="email"
                    fullWidth
                    size="small"
                    {...register('email', { required: true })}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Phone Number"
                    fullWidth
                    size="small"
                    {...register('phone', { required: true })}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    fullWidth
                    size="small"
                    helperText="Minimum 6 characters"
                    {...register('password', { required: true, minLength: 6 })}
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
                </Grid>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        {...register('marketingConsent')}
                        size="small"
                        sx={{ color: '#6B1315', '&.Mui-checked': { color: '#6B1315' } }}
                      />
                    }
                    label={
                      <Typography variant="caption" sx={{ color: '#888', lineHeight: 1.5 }}>
                        I'd like to receive exclusive offers, new dish alerts, and event updates from Saaradhi.
                      </Typography>
                    }
                    sx={{ alignItems: 'flex-start', mt: 0.5 }}
                  />
                </Grid>
              </Grid>

              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                disabled={isSubmitting}
                sx={{ mt: 3, py: 1.4, fontWeight: 700, fontSize: '0.95rem', borderRadius: 2 }}
              >
                {isSubmitting ? 'Creating account...' : 'Create My Account'}
              </Button>
            </Box>

            <Typography sx={{ fontSize: '0.78rem', color: '#aaa', textAlign: 'center', mt: 3, lineHeight: 1.6 }}>
              By creating an account, you agree to our Terms of Service and Privacy Policy.
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
