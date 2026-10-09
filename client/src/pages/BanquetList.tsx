import {
  Box, Button, CircularProgress, Container, Grid, Typography, Stack, Chip,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { banquetApi } from '../api/banquet';
import { IMAGES, FALLBACK_MAROON } from '../app/images';

const HALL_FALLBACKS = [IMAGES.banquetGrand, IMAGES.banquetTable, IMAGES.celebration, IMAGES.interiorMoody];

const HALL_FEATURES = [
  'Dedicated banquet coordinator',
  'Customisable menu packages',
  'In-house décor team available',
  'Audio-visual equipment',
  'Ample valet parking',
];

export default function BanquetList() {
  const { data: halls = [], isLoading } = useQuery({ queryKey: ['banquet-halls'], queryFn: banquetApi.halls });

  return (
    <Box sx={{ minHeight: '80vh' }}>
      {/* Page Header */}
      <Box
        sx={{
          bgcolor: FALLBACK_MAROON,
          py: { xs: 9, md: 13 },
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <Box
          component="img"
          src={IMAGES.banquetGrand}
          alt=""
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(42,5,8,0.85) 0%, rgba(107,19,21,0.78) 100%)' }} />
        <Container maxWidth="lg" sx={{ position: 'relative', textAlign: 'center' }}>
          <Typography
            sx={{
              fontSize: '0.68rem',
              color: 'rgba(244,200,17,0.85)',
              fontWeight: 700,
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              mb: 2,
              display: 'block',
            }}
          >
            Celebrations &amp; Events
          </Typography>
          <Typography
            variant="h2"
            sx={{ color: '#fff', fontSize: { xs: '2.2rem', md: '3.2rem' }, mb: 2 }}
          >
            Banquet &amp; Event Halls
          </Typography>
          <Box sx={{ width: 56, height: 3, bgcolor: '#F4C811', borderRadius: 2, mx: 'auto', mb: 3 }} />
          <Typography sx={{ color: 'rgba(255,255,255,0.65)', fontSize: '1.05rem', maxWidth: 560, mx: 'auto', lineHeight: 1.8 }}>
            From intimate gatherings to grand receptions — Saaradhi's banquet halls have hosted
            over 400 events every year since 2005. Let us make your celebration unforgettable.
          </Typography>
        </Container>
      </Box>

      {/* Why Choose Us */}
      <Box sx={{ bgcolor: '#FFF8F0', py: { xs: 5, md: 6 }, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={{ xs: 2, sm: 0 }}
            divider={
              <Box sx={{ width: '1px', bgcolor: 'rgba(0,0,0,0.1)', display: { xs: 'none', sm: 'block' } }} />
            }
          >
            {[
              { value: '400+', label: 'Events/Year' },
              { value: '25+', label: 'Years Experience' },
              { value: '20–600', label: 'Guest Capacity' },
              { value: '98%', label: 'Satisfaction Rate' },
            ].map((item) => (
              <Box key={item.label} sx={{ flex: 1, textAlign: 'center', px: 2, py: { xs: 1, sm: 0 } }}>
                <Typography
                  sx={{
                    fontFamily: '"Playfair Display", Georgia, serif',
                    fontSize: '2rem',
                    fontWeight: 700,
                    color: '#6B1315',
                    lineHeight: 1,
                    mb: 0.5,
                  }}
                >
                  {item.value}
                </Typography>
                <Typography sx={{ fontSize: '0.82rem', color: '#888', fontWeight: 600 }}>
                  {item.label}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Container>
      </Box>

      {/* Hall Listings */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Box sx={{ mb: { xs: 4, md: 6 } }}>
          <Typography
            sx={{
              fontSize: '0.68rem',
              color: '#6B1315',
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              mb: 1.5,
            }}
          >
            Our Venues
          </Typography>
          <Typography variant="h3" sx={{ fontSize: { xs: '1.8rem', md: '2.4rem' } }}>
            Choose Your Perfect Space
          </Typography>
        </Box>

        {isLoading ? (
          <Box display="flex" justifyContent="center" py={8}>
            <CircularProgress sx={{ color: '#6B1315' }} />
          </Box>
        ) : !halls.length ? (
          <Typography textAlign="center" color="text.secondary" mt={4}>
            No banquet halls listed at the moment. Please call us directly.
          </Typography>
        ) : (
          <Stack spacing={4}>
            {halls.map((hall, idx) => (
              <Box
                key={hall._id}
                sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
                  border: '1px solid rgba(0,0,0,0.07)',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
                  transition: 'box-shadow 0.25s ease, border-color 0.25s ease',
                  '&:hover': {
                    boxShadow: '0 12px 40px rgba(107,19,21,0.1)',
                    borderColor: 'rgba(107,19,21,0.12)',
                  },
                }}
              >
                <Grid container>
                  {/* Image */}
                  <Grid
                    item
                    xs={12}
                    md={5}
                    sx={{ order: idx % 2 === 0 ? 0 : { xs: 0, md: 1 } }}
                  >
                    <Box
                      component="img"
                      src={hall.images[0] || HALL_FALLBACKS[idx % HALL_FALLBACKS.length]}
                      alt={hall.name}
                      loading="lazy"
                      sx={{ width: '100%', height: { xs: 220, md: '100%' }, minHeight: { md: 320 }, objectFit: 'cover', display: 'block', bgcolor: FALLBACK_MAROON }}
                    />
                  </Grid>

                  {/* Content */}
                  <Grid item xs={12} md={7} sx={{ order: idx % 2 === 0 ? 1 : { xs: 1, md: 0 } }}>
                    <Box sx={{ p: { xs: 3, md: 4.5 }, height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#fff' }}>
                      <Box sx={{ flex: 1 }}>
                        <Stack direction="row" spacing={1} mb={2.5} flexWrap="wrap" useFlexGap>
                          <Chip
                            icon={<PeopleIcon sx={{ fontSize: '0.85rem !important' }} />}
                            label={`${hall.capacityMin}–${hall.capacityMax} guests`}
                            size="small"
                            sx={{ fontWeight: 600, fontSize: '0.78rem' }}
                          />
                          <Chip
                            label={`From ₹${hall.basePrice.toLocaleString('en-IN')}`}
                            size="small"
                            sx={{ bgcolor: 'rgba(244,200,17,0.12)', color: '#c9a00a', fontWeight: 700, fontSize: '0.78rem' }}
                          />
                        </Stack>

                        <Typography
                          variant="h4"
                          sx={{ color: '#1C1C1C', mb: 1.5, fontSize: { xs: '1.5rem', md: '1.8rem' } }}
                        >
                          {hall.name}
                        </Typography>

                        {hall.description && (
                          <Typography variant="body2" sx={{ color: '#666', lineHeight: 1.85, mb: 3 }}>
                            {hall.description}
                          </Typography>
                        )}

                        {/* Features */}
                        <Grid container spacing={1} mb={3.5}>
                          {HALL_FEATURES.slice(0, 4).map((f) => (
                            <Grid item xs={12} sm={6} key={f}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                                <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: '#F4C811', flexShrink: 0 }} />
                                <Typography sx={{ fontSize: '0.83rem', color: '#555' }}>{f}</Typography>
                              </Box>
                            </Grid>
                          ))}
                        </Grid>
                      </Box>

                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                        <Button
                          component={Link}
                          to={`/banquet/${hall.slug}`}
                          variant="outlined"
                          color="primary"
                          sx={{ flex: 1, fontWeight: 600 }}
                        >
                          View Full Details
                        </Button>
                        <Button
                          component={Link}
                          to={`/banquet/book/${hall.slug}`}
                          variant="contained"
                          color="primary"
                          sx={{ flex: 1, fontWeight: 700 }}
                        >
                          Book This Hall
                        </Button>
                      </Stack>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            ))}
          </Stack>
        )}
      </Container>

      {/* Inquiry CTA */}
      <Box sx={{ bgcolor: '#1C1C1C', py: { xs: 7, md: 9 }, textAlign: 'center' }}>
        <Container maxWidth="md">
          <Typography
            sx={{
              fontSize: '0.68rem',
              color: 'rgba(244,200,17,0.75)',
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              mb: 2,
            }}
          >
            Custom Packages Available
          </Typography>
          <Typography
            variant="h3"
            sx={{ color: '#fff', fontSize: { xs: '1.8rem', md: '2.4rem' }, mb: 2 }}
          >
            Planning Something Special?
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.55)', fontSize: '1rem', mb: 4.5, lineHeight: 1.8, maxWidth: 480, mx: 'auto' }}>
            Our events team will work with you to create a bespoke experience.
            From floral arrangements to custom menus — we handle everything.
          </Typography>
          <Button
            component={Link}
            to="/contact"
            variant="contained"
            color="secondary"
            size="large"
            sx={{ fontWeight: 700, px: 5, py: 1.4, fontSize: '0.95rem' }}
          >
            Send an Enquiry
          </Button>
        </Container>
      </Box>
    </Box>
  );
}
