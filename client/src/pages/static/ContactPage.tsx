import { Box, Button, Container, Grid, TextField, Typography, Alert, Stack } from '@mui/material';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { banquetApi } from '../../api/banquet';
import { IMAGES, FALLBACK_MAROON } from '../../app/images';

interface InquiryForm {
  name: string;
  email: string;
  phone: string;
  guestEstimate: number;
  message: string;
}

const CONTACT_INFO = [
  {
    label: 'Phone',
    value: '+91 90000 00000',
    sub: 'Mon–Sun, 9 AM – 11 PM',
  },
  {
    label: 'Email',
    value: 'hello@saaradhi.in',
    sub: 'We reply within 24 hours',
  },
  {
    label: 'Address',
    value: '123 Restaurant Road, Jubilee Hills',
    sub: 'Hyderabad, Telangana — 500033',
  },
];

const OPENING_HOURS = [
  { days: 'Monday – Thursday', time: '11:00 AM – 3:00 PM & 6:00 PM – 11:00 PM' },
  { days: 'Friday – Sunday', time: '11:00 AM – 11:00 PM (Non-stop)' },
  { days: 'Public Holidays', time: '12:00 PM – 10:00 PM' },
];

export default function ContactPage() {
  const { register, handleSubmit, reset, formState: { isSubmitting, errors } } = useForm<InquiryForm>();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(data: InquiryForm) {
    try {
      await banquetApi.createInquiry(data);
      setSent(true);
      reset();
    } catch {
      setError('Could not submit enquiry. Please call us directly at +91 90000 00000.');
    }
  }

  return (
    <Box sx={{ minHeight: '80vh' }}>
      {/* Header */}
      <Box
        sx={{
          bgcolor: FALLBACK_MAROON,
          py: { xs: 9, md: 12 },
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          component="img"
          src={IMAGES.interior}
          alt=""
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(42,5,8,0.86) 0%, rgba(107,19,21,0.8) 100%)' }} />
        <Container maxWidth="lg" sx={{ position: 'relative', textAlign: 'center' }}>
          <Typography
            sx={{
              fontSize: '0.68rem',
              color: 'rgba(244,200,17,0.8)',
              fontWeight: 700,
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              mb: 2,
              display: 'block',
            }}
          >
            We'd Love to Hear from You
          </Typography>
          <Typography variant="h2" sx={{ color: '#fff', fontSize: { xs: '2.2rem', md: '3rem' }, mb: 2 }}>
            Get in Touch
          </Typography>
          <Box sx={{ width: 56, height: 3, bgcolor: '#F4C811', borderRadius: 2, mx: 'auto', mb: 2.5 }} />
          <Typography sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '1rem', maxWidth: 500, mx: 'auto', lineHeight: 1.8 }}>
            Questions, reservations, banquet enquiries — our team is ready to help you plan the perfect experience.
          </Typography>
        </Container>
      </Box>

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 } }}>
        <Grid container spacing={{ xs: 5, md: 8 }}>
          {/* Left: Contact Info */}
          <Grid item xs={12} md={5}>
            <Typography
              sx={{
                fontSize: '0.65rem',
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: '#6B1315',
                mb: 2,
                display: 'block',
              }}
            >
              Contact Details
            </Typography>
            <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', md: '1.8rem' }, mb: 3 }}>
              Find Us or Reach Out
            </Typography>

            <Stack spacing={3} mb={5}>
              {CONTACT_INFO.map((item) => (
                <Box
                  key={item.label}
                  sx={{
                    display: 'flex',
                    gap: 2.5,
                    alignItems: 'flex-start',
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 2,
                      bgcolor: 'rgba(107,19,21,0.07)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      border: '1px solid rgba(107,19,21,0.1)',
                    }}
                  >
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#6B1315' }} />
                  </Box>
                  <Box>
                    <Typography
                      sx={{
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        letterSpacing: '0.14em',
                        textTransform: 'uppercase',
                        color: '#999',
                        mb: 0.3,
                      }}
                    >
                      {item.label}
                    </Typography>
                    <Typography sx={{ fontWeight: 700, color: '#1C1C1C', fontSize: '0.95rem' }}>
                      {item.value}
                    </Typography>
                    <Typography sx={{ fontSize: '0.82rem', color: '#888', mt: 0.3 }}>
                      {item.sub}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Stack>

            {/* Opening Hours */}
            <Box
              sx={{
                bgcolor: '#FFF8F0',
                borderRadius: 3,
                p: 3,
                border: '1px solid rgba(107,19,21,0.08)',
              }}
            >
              <Typography
                sx={{
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: '#6B1315',
                  mb: 2.5,
                }}
              >
                Opening Hours
              </Typography>
              <Stack spacing={2}>
                {OPENING_HOURS.map(({ days, time }) => (
                  <Box key={days} sx={{ pb: 2, borderBottom: '1px solid rgba(0,0,0,0.06)', '&:last-child': { pb: 0, border: 'none' } }}>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: '#1C1C1C', mb: 0.3 }}>
                      {days}
                    </Typography>
                    <Typography sx={{ fontSize: '0.83rem', color: '#777' }}>
                      {time}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Box>

            {/* Map placeholder */}
            <Box
              sx={{
                mt: 3,
                height: 160,
                background: 'linear-gradient(145deg, #e8e8e8 0%, #d8d8d8 100%)',
                borderRadius: 3,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(0,0,0,0.07)',
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              <Box sx={{
                position: 'absolute', inset: 0,
                backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(0,0,0,0.06) 2px, transparent 0)',
                backgroundSize: '20px 20px',
              }} />
              <Box sx={{ textAlign: 'center', position: 'relative' }}>
                <Box sx={{ width: 24, height: 24, borderRadius: '50% 50% 50% 0', bgcolor: '#6B1315', transform: 'rotate(-45deg)', mx: 'auto', mb: 1 }} />
                <Typography sx={{ fontSize: '0.82rem', color: '#888', fontWeight: 600 }}>
                  Jubilee Hills, Hyderabad
                </Typography>
              </Box>
            </Box>
          </Grid>

          {/* Right: Enquiry Form */}
          <Grid item xs={12} md={7}>
            <Box
              sx={{
                bgcolor: '#fff',
                borderRadius: 3,
                p: { xs: 3, md: 5 },
                boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
                border: '1px solid rgba(0,0,0,0.06)',
              }}
            >
              <Typography
                sx={{
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: '#6B1315',
                  mb: 1.5,
                }}
              >
                Enquiry Form
              </Typography>
              <Typography variant="h4" sx={{ fontSize: { xs: '1.4rem', md: '1.7rem' }, mb: 0.5 }}>
                Tell Us How We Can Help
              </Typography>
              <Typography sx={{ color: '#888', fontSize: '0.9rem', mb: 4, lineHeight: 1.7 }}>
                Fill in your details and we'll get back to you within a few hours.
              </Typography>

              {sent && (
                <Alert
                  severity="success"
                  sx={{ mb: 3, borderRadius: 2, border: '1px solid rgba(46,125,50,0.2)' }}
                >
                  Enquiry submitted! We'll be in touch very soon.
                </Alert>
              )}
              {error && (
                <Alert
                  severity="error"
                  sx={{ mb: 3, borderRadius: 2 }}
                >
                  {error}
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={2.5}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Full Name"
                      required
                      fullWidth
                      size="small"
                      {...register('name', { required: true })}
                      error={!!errors.name}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Email Address"
                      type="email"
                      required
                      fullWidth
                      size="small"
                      {...register('email', { required: true })}
                      error={!!errors.email}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Phone Number"
                      required
                      fullWidth
                      size="small"
                      {...register('phone', { required: true })}
                      error={!!errors.phone}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Expected Guest Count"
                      type="number"
                      fullWidth
                      size="small"
                      placeholder="e.g. 150"
                      {...register('guestEstimate')}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      label="Your Message"
                      multiline
                      rows={4}
                      fullWidth
                      size="small"
                      placeholder="Tell us about the event, date, preferences, or any questions..."
                      {...register('message')}
                    />
                  </Grid>
                </Grid>

                <Box sx={{ mt: 3.5, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="large"
                    disabled={isSubmitting}
                    sx={{ fontWeight: 700, px: 5, py: 1.3 }}
                  >
                    {isSubmitting ? 'Sending...' : 'Send Enquiry'}
                  </Button>
                  <Typography sx={{ fontSize: '0.8rem', color: '#aaa' }}>
                    Or call us at +91 90000 00000
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
